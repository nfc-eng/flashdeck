import { InputError } from "./input";

const maxBody = 1_000_000;

export async function readJson(request: Request): Promise<unknown> {
  const text = await request.text();
  if (text.length > maxBody) throw new InputError("Body is too large.");
  try {
    return JSON.parse(text) as unknown;
  } catch {
    throw new InputError("Body is not JSON.");
  }
}
