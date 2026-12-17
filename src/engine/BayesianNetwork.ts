/**
 * BayesianNetwork.ts — Core network class for the BayesMind AI engine.
 *
 * Responsibilities:
 *  - Store nodes, their states, parents, and CPTs.
 *  - Validate network structure (no cycles, no missing parents).
 *  - Validate all CPT probability values and distributions.
 *  - Provide helpers used by inference algorithms.
 */

import type {
  BayesianNode,
  CPTRow,
  Evidence,
  State,
  VariableId,
} from './types.ts';

// ── Constants ─────────────────────────────────────────────────────────────────

/**
 * Floating-point tolerance for CPT row sum validation.
 * Any row whose probabilities sum to within ±TOLERANCE of 1.0 is accepted.
 */
const CPT_SUM_TOLERANCE = 1e-9;

// ── Validation helpers ────────────────────────────────────────────────────────

/**
 * Validate a single CPT row for the given node.
 * Throws a descriptive error if:
 *  - Any probability is outside [0, 1].
 *  - The row's probabilities do not sum to 1.0 within tolerance.
 *  - Any expected state is missing from the distribution.
 *  - Any expected parent state assignment is missing.
 */
function validateCPTRow(
  node: Pick<BayesianNode, 'id' | 'states' | 'parents'>,
  row: CPTRow,
  rowIndex: number,
  network: Map<VariableId, BayesianNode>,
): void {
  // Validate that parent state keys match declared parents
  const declaredParents = new Set(node.parents);
  const rowParentKeys = new Set(Object.keys(row.parentStates));

  for (const parentId of declaredParents) {
    if (!rowParentKeys.has(parentId)) {
      throw new Error(
        `CPT validation error — Node "${node.id}", row ${rowIndex}: ` +
        `Missing parent state for parent "${parentId}".`,
      );
    }
  }

  for (const key of rowParentKeys) {
    if (!declaredParents.has(key)) {
      throw new Error(
        `CPT validation error — Node "${node.id}", row ${rowIndex}: ` +
        `Unexpected parent key "${key}" not declared as a parent of this node.`,
      );
    }
    // Validate that the parent state value is valid for that parent node
    const parentNode = network.get(key);
    if (parentNode !== undefined) {
      const assignedState = row.parentStates[key];
      if (!parentNode.states.includes(assignedState!)) {
        throw new Error(
          `CPT validation error — Node "${node.id}", row ${rowIndex}: ` +
          `Parent "${key}" assigned state "${assignedState}" which is not ` +
          `in its declared states [${parentNode.states.join(', ')}].`,
        );
      }
    }
  }

  // Validate that all declared states are present in probabilities
  for (const state of node.states) {
    if (!Object.prototype.hasOwnProperty.call(row.probabilities, state)) {
      throw new Error(
        `CPT validation error — Node "${node.id}", row ${rowIndex}: ` +
        `Missing probability for state "${state}".`,
      );
    }
  }

  // Reject probability keys that are not declared node states
  for (const state of Object.keys(row.probabilities)) {
    if (!node.states.includes(state)) {
      throw new Error(
        `CPT validation error — Node "${node.id}", row ${rowIndex}: ` +
        `Unexpected probability state "${state}" not declared in node states.`,
      );
    }
  }

  // Validate each probability is in [0, 1]
  let sum = 0;
  for (const [state, prob] of Object.entries(row.probabilities)) {
    if (typeof prob !== 'number' || !isFinite(prob)) {
      throw new Error(
        `CPT validation error — Node "${node.id}", row ${rowIndex}: ` +
        `State "${state}" has non-finite probability "${String(prob)}".`,
      );
    }
    if (prob < 0 || prob > 1) {
      throw new Error(
        `CPT validation error — Node "${node.id}", row ${rowIndex}: ` +
        `State "${state}" has probability ${prob} outside [0, 1].`,
      );
    }
    sum += prob;
  }

  // Validate row sums to 1.0 within floating-point tolerance
  if (Math.abs(sum - 1.0) > CPT_SUM_TOLERANCE) {
    throw new Error(
      `CPT validation error — Node "${node.id}", row ${rowIndex}: ` +
      `Probabilities sum to ${sum.toFixed(12)}, expected 1.0 ` +
      `(tolerance ±${CPT_SUM_TOLERANCE}).`,
    );
  }
}

/**
 * Validate the entire CPT for a node.
 * Checks that the number of rows matches the expected number of parent combinations.
 */
function validateNodeCPT(
  node: BayesianNode,
  network: Map<VariableId, BayesianNode>,
): void {
  // Reject duplicate parent-state combinations
  const combinations = new Set<string>();

  for (const row of node.cpt) {
    const combination = JSON.stringify(
      node.parents.map(parentId => [parentId, row.parentStates[parentId]])
    );

    if (combinations.has(combination)) {
      throw new Error(
        `CPT validation error — Node "${node.id}": ` +
        `Duplicate parent-state combination ${combination}.`,
      );
    }

    combinations.add(combination);
  }

  // Compute expected number of CPT rows = product of parent state counts
  let expectedRows = 1;
  for (const parentId of node.parents) {
    const parent = network.get(parentId);
    if (parent === undefined) {
      throw new Error(
        `Structure error — Node "${node.id}" declares parent "${parentId}" ` +
        `which is not registered in the network.`,
      );
    }
    expectedRows *= parent.states.length;
  }

  if (node.cpt.length !== expectedRows) {
    throw new Error(
      `CPT validation error — Node "${node.id}": ` +
      `Expected ${expectedRows} CPT row(s) for ${node.parents.length} parent(s), ` +
      `but got ${node.cpt.length}.`,
    );
  }

  // Validate each row
  node.cpt.forEach((row, index) => validateCPTRow(node, row, index, network));
}

/**
 * Topologically sort node IDs so that parents always appear before children.
 * Uses Kahn's algorithm. Throws if the graph contains a cycle.
 */
function topologicalSort(nodes: Map<VariableId, BayesianNode>): VariableId[] {
  // Build in-degree map and adjacency list (parent → children)
  const inDegree = new Map<VariableId, number>();
  const children = new Map<VariableId, VariableId[]>();

  for (const id of nodes.keys()) {
    inDegree.set(id, 0);
    children.set(id, []);
  }

  for (const node of nodes.values()) {
    for (const parentId of node.parents) {
      children.get(parentId)?.push(node.id);
      inDegree.set(node.id, (inDegree.get(node.id) ?? 0) + 1);
    }
  }

  // Start with nodes that have no parents (in-degree 0)
  const queue: VariableId[] = [];
  for (const [id, degree] of inDegree) {
    if (degree === 0) queue.push(id);
  }

  const sorted: VariableId[] = [];
  while (queue.length > 0) {
    const current = queue.shift()!;
    sorted.push(current);
    for (const child of children.get(current) ?? []) {
      const newDegree = (inDegree.get(child) ?? 0) - 1;
      inDegree.set(child, newDegree);
      if (newDegree === 0) queue.push(child);
    }
  }

  if (sorted.length !== nodes.size) {
    throw new Error(
      `Structure error — The Bayesian Network contains a cycle. ` +
      `Bayesian Networks must be Directed Acyclic Graphs (DAGs).`,
    );
  }

  return sorted;
}

// ── BayesianNetwork class ─────────────────────────────────────────────────────

/**
 * Represents a Bayesian Network as a Directed Acyclic Graph (DAG).
 *
 * Usage:
 *   const bn = new BayesianNetwork([nodeA, nodeB, nodeC]);
 *   // throws if any structural or CPT validation fails
 */
export class BayesianNetwork {
  /** All nodes, indexed by their VariableId */
  private readonly nodes: Map<VariableId, BayesianNode>;
  /** Topological order — parents before children */
  readonly topologicalOrder: VariableId[];

  constructor(nodes: BayesianNode[]) {
    if (nodes.length === 0) {
      throw new Error('BayesianNetwork requires at least one node.');
    }

    // Check for duplicate IDs
    const ids = nodes.map(n => n.id);
    const uniqueIds = new Set(ids);
    if (uniqueIds.size !== ids.length) {
      const duplicates = ids.filter((id, i) => ids.indexOf(id) !== i);
      throw new Error(
        `Structure error — Duplicate node IDs found: ${duplicates.join(', ')}.`,
      );
    }

    // Check each node has at least one state
    for (const node of nodes) {
      if (new Set(node.states).size !== node.states.length) {
        throw new Error(
          `Structure error — Node "${node.id}" contains a duplicate state.`,
        );
      }

      if (node.states.length < 2) {
        throw new Error(
          `Structure error — Node "${node.id}" must have at least 2 states, ` +
          `got ${node.states.length}.`,
        );
      }
    }

    // Build the internal map
    this.nodes = new Map(nodes.map(n => [n.id, n]));

    // Compute topological order (also detects cycles)
    this.topologicalOrder = topologicalSort(this.nodes);

    // Validate all CPTs now that the structure is confirmed acyclic
    for (const node of this.nodes.values()) {
      validateNodeCPT(node, this.nodes);
    }
  }

  // ── Public accessors ────────────────────────────────────────────────────────

  /** Returns all nodes in topological order */
  getNodes(): BayesianNode[] {
    return this.topologicalOrder.map(id => this.nodes.get(id)!);
  }

  /** Returns a node by ID, or throws if not found */
  getNode(id: VariableId): BayesianNode {
    const node = this.nodes.get(id);
    if (node === undefined) {
      throw new Error(`Node "${id}" does not exist in this network.`);
    }
    return node;
  }

  /** Returns true if a node with this ID exists */
  hasNode(id: VariableId): boolean {
    return this.nodes.has(id);
  }

  /** Returns all variable IDs in topological order */
  getVariableIds(): VariableId[] {
    return [...this.topologicalOrder];
  }

  /** Returns all states for a given variable */
  getStates(id: VariableId): State[] {
    return [...this.getNode(id).states];
  }

  // ── CPT lookup ─────────────────────────────────────────────────────────────

  /**
   * Look up a CPT row for a node given the current parent assignments.
   *
   * Returns the matching CPTRow, or undefined if no row matches the
   * provided parent states. This can happen if evidence contains an
   * unrecognised state value.
   */
  getCPTRow(nodeId: VariableId, parentAssignment: Evidence): CPTRow | undefined {
    const node = this.getNode(nodeId);

    return node.cpt.find(row => {
      // Every parent declared for this node must match the assignment
      for (const parentId of node.parents) {
        if (row.parentStates[parentId] !== parentAssignment[parentId]) {
          return false;
        }
      }
      return true;
    });
  }

  /**
   * Get the conditional probability P(nodeId = state | parentAssignment).
   *
   * Returns undefined if:
   *  - The state is not declared for this node.
   *  - No CPT row matches the parent assignment.
   */
  getConditionalProbability(
    nodeId: VariableId,
    state: State,
    parentAssignment: Evidence,
  ): number | undefined {
    const node = this.getNode(nodeId);

    if (!node.states.includes(state)) return undefined;

    const row = this.getCPTRow(nodeId, parentAssignment);
    if (row === undefined) return undefined;

    return row.probabilities[state];
  }

  /**
   * Validate that all evidence variable IDs and state values exist in the network.
   * Returns an array of error messages (empty array = valid evidence).
   */
  validateEvidence(evidence: Evidence): string[] {
    const errors: string[] = [];

    for (const [varId, state] of Object.entries(evidence)) {
      if (!this.hasNode(varId)) {
        errors.push(`Evidence references unknown variable "${varId}".`);
        continue;
      }
      const node = this.getNode(varId);
      if (!node.states.includes(state)) {
        errors.push(
          `Evidence variable "${varId}" has unknown state "${state}". ` +
          `Valid states: [${node.states.join(', ')}].`,
        );
      }
    }

    return errors;
  }
}
