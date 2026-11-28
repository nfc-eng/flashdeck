export async function shareLink(input: {
  url: string;
  title: string;
  share?: (data: { title: string; url: string }) => Promise<void>;
  write: (value: string) => Promise<void>;
}): Promise<string> {
  if (input.share) {
    try {
      await input.share({ title: input.title, url: input.url });
      return "Shared";
    } catch (error) {
      if (isAbort(error)) return "Share";
    }
  }
  await input.write(input.url);
  return "Link copied";
}

function isAbort(error: unknown): boolean {
  return error instanceof DOMException && error.name === "AbortError";
}
