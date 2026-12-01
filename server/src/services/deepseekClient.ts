export interface DeepSeekToolDef {
  type: "function";
  function: {
    name: string;
    description: string;
    parameters: Record<string, unknown>;
  };
}

export interface DeepSeekToolCall {
  id: string;
  type: "function";
  function: {
    name: string;
    arguments: string;
  };
}

export interface DeepSeekMessage {
  role: "system" | "user" | "assistant" | "tool";
  content: string | null;
  tool_calls?: DeepSeekToolCall[];
  tool_call_id?: string;
}

export class AiError extends Error {
  status: number;
  constructor(message: string, status = 502) {
    super(message);
    this.status = status;
  }
}

export function aiConfigured(): boolean {
  return Boolean(process.env.DEEPSEEK_API_KEY);
}

export function aiModel(): string {
  return process.env.DEEPSEEK_MODEL || "deepseek-flash";
}

function baseUrl(): string {
  return (process.env.DEEPSEEK_BASE_URL || "https://api.deepseek.com").replace(/\/+$/, "");
}

export async function aiChat({
  messages,
  tools,
  temperature = 0.3,
  maxTokens = 2048
}: {
  messages: DeepSeekMessage[];
  tools?: DeepSeekToolDef[];
  temperature?: number;
  maxTokens?: number;
}): Promise<{ content: string; tool_calls: DeepSeekToolCall[] | null }> {
  const apiKey = process.env.DEEPSEEK_API_KEY;
  if (!apiKey) {
    throw new AiError("AI is not configured (DEEPSEEK_API_KEY missing).", 503);
  }

  let response: Response;
  try {
    response = await fetch(`${baseUrl()}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: aiModel(),
        messages,
        temperature,
        max_tokens: maxTokens,
        ...(tools && tools.length > 0 ? { tools, tool_choice: "auto" } : {})
      }),
      signal: AbortSignal.timeout(60000)
    });
  } catch (err) {
    const isTimeout = err instanceof Error && err.name === "TimeoutError";
    throw new AiError(
      isTimeout ? "The AI took too long to respond." : "Could not reach DeepSeek API."
    );
  }

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    if (response.status === 401 || response.status === 403) {
      throw new AiError("DeepSeek rejected the API key.", 503);
    }
    if (response.status === 402) {
      throw new AiError("DeepSeek account credit is exhausted.", 503);
    }
    throw new AiError(
      `DeepSeek request failed (${response.status})${detail ? `: ${detail.slice(0, 200)}` : ""}`
    );
  }

  const data = (await response.json().catch(() => null)) as {
    choices?: { message?: { content?: string; tool_calls?: DeepSeekToolCall[] } }[];
  } | null;
  const msg = data?.choices?.[0]?.message;
  if (!msg) {
    throw new AiError("DeepSeek returned an empty response.");
  }
  return {
    content: msg.content || "",
    tool_calls: msg.tool_calls || null
  };
}

export function parseJsonAnswer(text: string): unknown {
  const raw = String(text || "").trim();
  if (!raw) return null;
  const unfenced = raw.replace(/^\s*```(?:json)?\s*/i, "").replace(/\s*```\s*$/, "");
  for (const candidate of [unfenced, raw]) {
    const match = /\{[\s\S]*\}|\[[\s\S]*\]/.exec(candidate);
    if (!match) continue;
    try {
      return JSON.parse(match[0]);
    } catch {
      // Try next candidate
    }
  }
  return null;
}

export async function aiJson<T = Record<string, unknown>>({
  system,
  user,
  maxTokens = 1600,
  temperature = 0
}: {
  system: string;
  user: string;
  maxTokens?: number;
  temperature?: number;
}): Promise<T> {
  const ask: DeepSeekMessage[] = [
    { role: "system", content: `${system}\n\nRespond with valid JSON only. No prose or code fences.` },
    { role: "user", content: user }
  ];
  try {
    const msg = await aiChat({ messages: ask, temperature, maxTokens });
    const parsed = parseJsonAnswer(msg.content);
    if (parsed !== null) return parsed as T;
    throw new AiError("DeepSeek did not return valid JSON.");
  } catch (err) {
    if (!(err instanceof AiError) || err.status === 503) throw err;
    const retry = await aiChat({
      messages: ask,
      temperature,
      maxTokens: Math.max(maxTokens * 2, 2400)
    });
    const parsed = parseJsonAnswer(retry.content);
    if (parsed === null) throw new AiError("DeepSeek did not return valid JSON.");
    return parsed as T;
  }
}
