type JsonRecord = Record<string, unknown>;

function isRecord(value: unknown): value is JsonRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function getOutputText(payload: unknown): string | null {
  if (!isRecord(payload) || !Array.isArray(payload.output)) return null;

  for (const item of payload.output) {
    if (!isRecord(item) || item.type !== 'message' || !Array.isArray(item.content)) continue;
    for (const part of item.content) {
      if (!isRecord(part)) continue;
      if (part.type === 'refusal') return null;
      if (part.type === 'output_text' && typeof part.text === 'string') return part.text;
    }
  }

  return null;
}

export type OpenAIJsonResult =
  | { ok: true; data: unknown }
  | { ok: false; reason: 'configuration' | 'quota' | 'unavailable' | 'refused' | 'incomplete' | 'invalid_output' };

export async function generateOpenAIJson(
  systemPrompt: string,
  userPrompt: string,
  schema: Record<string, unknown>,
): Promise<OpenAIJsonResult> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return { ok: false, reason: 'configuration' };

  const model = process.env.OPENAI_MODEL || 'gpt-6.2-sol';
  let response: Response | undefined;

  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      response = await fetch('https://api.openai.com/v1/responses', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        signal: AbortSignal.timeout(25_000),
        body: JSON.stringify({
          model,
          store: false,
          max_output_tokens: 5000,
          input: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt },
          ],
          text: {
            format: {
              type: 'json_schema',
              name: 'tactfully_analysis',
              strict: true,
              schema,
            },
          },
        }),
      });
    } catch {
      if (attempt === 2) return { ok: false, reason: 'unavailable' };
      await new Promise((resolve) => setTimeout(resolve, 400 * 2 ** attempt));
      continue;
    }

    if (response.ok) break;

    const errorPayload: unknown = await response.clone().json().catch(() => null);
    const error = isRecord(errorPayload) && isRecord(errorPayload.error) ? errorPayload.error : null;
    const errorCode = error && typeof error.code === 'string' ? error.code : '';
    if (errorCode === 'insufficient_quota' || errorCode === 'billing_hard_limit_reached') {
      return { ok: false, reason: 'quota' };
    }

    const retryable = [429, 500, 502, 503, 504].includes(response.status);
    if (!retryable || attempt === 2) {
      if (response.status === 401 || response.status === 403) {
        return { ok: false, reason: 'configuration' };
      }
      return { ok: false, reason: retryable ? 'unavailable' : 'configuration' };
    }

    await new Promise((resolve) => setTimeout(resolve, 400 * 2 ** attempt));
  }

  if (!response?.ok) return { ok: false, reason: 'unavailable' };

  const payload: unknown = await response.json().catch(() => null);
  if (!isRecord(payload)) return { ok: false, reason: 'invalid_output' };
  if (payload.status === 'incomplete') return { ok: false, reason: 'incomplete' };

  const output = Array.isArray(payload.output) ? payload.output : [];
  const refused = output.some((item) =>
    isRecord(item) &&
    item.type === 'message' &&
    Array.isArray(item.content) &&
    item.content.some((part) => isRecord(part) && part.type === 'refusal'),
  );
  if (refused) return { ok: false, reason: 'refused' };

  const text = getOutputText(payload);
  if (!text) return { ok: false, reason: 'invalid_output' };

  try {
    return { ok: true, data: JSON.parse(text) as unknown };
  } catch {
    return { ok: false, reason: 'invalid_output' };
  }
}
