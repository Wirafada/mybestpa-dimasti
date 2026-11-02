import { FILE_LIMIT } from "./image-utils";
export type DocumentPage = { page: number; text: string };
export type Extracted = { name: string; pages: DocumentPage[] };
export function decodeText(bytes: Uint8Array) {
  let text: string;
  try {
    text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    throw Error("fileError");
  }
  if (!text.trim() || text.includes("\0")) throw Error("fileError");
  if (text.length > 60000) throw Error("textLimit");
  return text;
}
export async function extractDocument(
  file: File,
  signal: AbortSignal,
): Promise<Extracted> {
  if (!file.size || file.size > FILE_LIMIT) throw Error("fileError");
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (signal.aborted) throw Error("fileError");
  if (
    file.name.toLowerCase().endsWith(".txt") &&
    ["", "text/plain"].includes(file.type)
  )
    return { name: file.name, pages: [{ page: 1, text: decodeText(bytes) }] };
  if (
    file.name.toLowerCase().endsWith(".pdf") &&
    ["", "application/pdf"].includes(file.type) &&
    new TextDecoder().decode(bytes.slice(0, 5)) === "%PDF-"
  ) {
    const { readPdf } = await import("./pdf-reader");
    return { name: file.name, pages: await readPdf(bytes, signal) };
  }
  throw Error("fileError");
}
export function excerpts(pages: DocumentPage[], max = 4) {
  return pages
    .flatMap((p) =>
      p.text
        .split(/(?<=[.!?。！？])\s*|\n+/u)
        .filter((s) => s.trim().length > 12)
        .map((s) => ({ page: p.page, text: s.trim().slice(0, 600) })),
    )
    .slice(0, max);
}
