import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";
import type { DocumentPage } from "./documents-local";
export async function readPdfData(
  data: Uint8Array,
  signal: AbortSignal,
): Promise<DocumentPage[]> {
  const task = getDocument({
    data,
    useSystemFonts: true,
    disableFontFace: true,
  });
  const abort = () => {
    void task.destroy();
  };
  const timeout = setTimeout(abort, 20000);
  signal.addEventListener("abort", abort, { once: true });
  try {
    if (signal.aborted) throw Error("fileError");
    const pdf = await task.promise;
    if (pdf.numPages > 20) throw Error("pdfPages");
    const pages: DocumentPage[] = [];
    let total = 0;
    for (let i = 1; i <= pdf.numPages; i++) {
      if (signal.aborted) throw Error("fileError");
      const page = await pdf.getPage(i),
        content = await page.getTextContent();
      const text = content.items
        .map((item) =>
          "str" in item
            ? item.str + ("hasEOL" in item && item.hasEOL ? "\n" : " ")
            : "",
        )
        .join("")
        .trim();
      total += text.length;
      if (total > 60000) throw Error("textLimit");
      pages.push({ page: i, text });
      page.cleanup();
    }
    if (!pages.some((p) => p.text.trim())) throw Error("ocrRequired");
    return pages;
  } finally {
    clearTimeout(timeout);
    signal.removeEventListener("abort", abort);
    await task.destroy();
  }
}
