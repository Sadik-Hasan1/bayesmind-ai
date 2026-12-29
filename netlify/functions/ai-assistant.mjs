export default async (req) => {
  if (req.method !== "POST") {
    return Response.json(
      { error: "Method not allowed" },
      { status: 405 }
    );
  }

  try {
    const { message, context } = await req.json();

    if (typeof message !== "string" || !message.trim()) {
      return Response.json(
        { error: "Message is required" },
        { status: 400 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return Response.json(
        { error: "Gemini API key is not configured" },
        { status: 500 }
      );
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

    const url =
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent";

    let lastError = null;

    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const response = await fetch(url, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": apiKey
          },
          signal: AbortSignal.timeout(6000),
          body: JSON.stringify({
            contents: [
              {
                parts: [{ text: prompt }]
              }
            ],
            generationConfig: {
              maxOutputTokens: 1024
            }
          })
        });

        const data = await response.json();

        if (response.ok) {
          const answer = data.candidates?.[0]?.content?.parts
            ?.map((part) => part.text || "")
            .join("");

          return Response.json({
            answer: answer || "No response generated."
          });
        }

        const retryable = [408, 429, 500, 502, 503, 504]
          .includes(response.status);

        console.error("Gemini API error:", {
          status: response.status,
          attempt: attempt + 1,
          message: data?.error?.message
        });

        if (!retryable || attempt === 2) {
          return Response.json(
            {
              error: "Gemini API request failed",
              providerStatus: response.status,
              providerMessage:
                data?.error?.message || "No provider message"
            },
            { status: 502 }
          );
        }

        lastError = new Error(data?.error?.message || "Gemini API error");

      } catch (error) {
        lastError = error;

        console.error("Gemini request attempt failed:", {
          attempt: attempt + 1,
          error: error.message
        });

        if (attempt === 2) break;
      }

      await new Promise((resolve) =>
        setTimeout(resolve, 1000 * (attempt + 1))
      );
    }

    return Response.json(
      {
        error: "Gemini API is temporarily unavailable. Please try again.",
        details: lastError?.name === "TimeoutError"
          ? "Gemini request timed out."
          : lastError?.message
      },
      { status: 503 }
    );

  } catch (error) {
    console.error("AI Assistant error:", error);

    return Response.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
};
