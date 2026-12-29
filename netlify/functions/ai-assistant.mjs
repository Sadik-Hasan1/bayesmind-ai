export default async (req) => {
  if (req.method !== "POST") {
    return Response.json({ error: "Method not allowed" }, { status: 405 });
  }

  try {
    const { message, context } = await req.json();

    if (!message?.trim()) {
      return Response.json({ error: "Message is required" }, { status: 400 });
    }

    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return Response.json({ error: "Gemini API key is not configured" }, { status: 500 });
    }

    const prompt = `
You are BayesMind AI Assistant, an educational assistant for a Bayesian
Decision Support System.

Explain Bayesian Networks, CPT, Enumeration, Likelihood Weighting,
probability predictions, and student performance results accurately.

Use the supplied project context as the source of prediction results.
Never invent probabilities or claim that correlation proves causation.
If context is missing, say so.

Project context:
${JSON.stringify(context ?? {})}

User question:
${message}
`;

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey
        },
        signal: AbortSignal.timeout(15000),
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }]
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error("Gemini API error:", data);
      return Response.json({ error: "Gemini API request failed", providerStatus: response.status, providerMessage: data?.error?.message || "No provider message" }, { status: 502 });
    }

    const answer = data.candidates?.[0]?.content?.parts
      ?.map(part => part.text || "")
      .join("");

    return Response.json({ answer: answer || "No response generated." });
  } catch (error) {
    console.error(error);
    return Response.json({ error: error.name === "TimeoutError" ? "Gemini API timed out after 15 seconds" : error.message }, { status: 500 });
  }
};
