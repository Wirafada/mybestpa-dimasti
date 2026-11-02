import { test } from "node:test";
import assert from "node:assert/strict";
import { readPdfData } from "./pdf-core";
function fixture(texts: string[]) {
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
  ];
  const kids: string[] = [];
  for (const text of texts) {
    const page = objects.length + 1,
      content = page + 1;
    kids.push(page + " 0 R");
    objects.push(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 3 0 R >> >> /Contents ${content} 0 R >>`,
    );
    const stream = text ? `BT /F1 12 Tf 50 700 Td (${text}) Tj ET` : "";
    objects.push(
      `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`,
    );
  }
  objects[1] = `<< /Type /Pages /Kids [${kids.join(" ")}] /Count ${texts.length} >>`;
  let pdf = "%PDF-1.4\n";
  const offsets = [0];
  objects.forEach((obj, i) => {
    offsets.push(pdf.length);
    pdf += `${i + 1} 0 obj\n${obj}\nendobj\n`;
  });
  const xref = pdf.length;
  pdf +=
    `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n` +
    offsets
      .slice(1)
      .map((n) => String(n).padStart(10, "0") + " 00000 n \n")
      .join("") +
    `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return new TextEncoder().encode(pdf);
}
test("PDF.js extracts actual PDF pages and source numbers", async () => {
  const pages = await readPdfData(
    fixture([
      "Energy travels in waves.",
      "Sources support historical arguments.",
    ]),
    new AbortController().signal,
  );
  assert.equal(pages.length, 2);
  assert.equal(pages[0].page, 1);
  assert.match(pages[0].text, /Energy travels in waves/);
  assert.equal(pages[1].page, 2);
  assert.match(pages[1].text, /historical/);
});
test("PDF.js rejects missing text, corruption, page limits and cancellation", async () => {
  await assert.rejects(
    () => readPdfData(fixture([""]), new AbortController().signal),
    /ocrRequired/,
  );
  await assert.rejects(
    () =>
      readPdfData(
        fixture(Array(21).fill("Page content")),
        new AbortController().signal,
      ),
    /pdfPages/,
  );
  await assert.rejects(() =>
    readPdfData(
      new TextEncoder().encode("%PDF-invalid"),
      new AbortController().signal,
    ),
  );
  const abort = new AbortController();
  abort.abort();
  await assert.rejects(
    () => readPdfData(fixture(["Stopped"]), abort.signal),
    /fileError/,
  );
});
