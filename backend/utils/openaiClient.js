/**
 * Call OpenAI Chat Completions with JSON output.
 * Uses fetch so we do not need the openai npm package (it conflicts with Zod v4).
 */
export const OPENAI_MODEL = () => process.env.OPENAI_MODEL || "gpt-4o";

export const chatCompletions = async ({ messages, temperature = 0.2 }) => {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    const error = new Error(
      "OpenAI is not configured. Add OPENAI_API_KEY to backend/.env."
    );
    error.statusCode = 503;
    throw error;
  }

  let response;
  try {
    response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      signal: AbortSignal.timeout(30_000),
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: OPENAI_MODEL(),
        response_format: { type: "json_object" },
        temperature,
        messages,
      }),
    });
  } catch {
    const error = new Error("Could not reach OpenAI. Check the network and try again.");
    error.statusCode = 502;
    throw error;
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(
      data?.error?.message || `OpenAI request failed (${response.status}).`
    );
    error.status = response.status;
    error.statusCode = response.status === 401 || response.status === 429 ? response.status : 502;
    throw error;
  }

  return data;
};
