import React from "react";
import { test } from "node:test";
import assert from "node:assert/strict";
import { renderToString } from "react-dom/server";
import { renderEquation, matrixTex, RichText } from "./equation";
import { Provider } from "./state";
import { calculate, insertAt } from "./scientific";
import { decodeText, excerpts, extractDocument } from "./documents-local";
import { imageType, cropRect } from "./image-utils";
import { academicIdentity } from "./photo-store";
test("KaTeX renders fractions, roots, partial derivatives and matrices with MathML", () => {
  for (const tex of [
    String.raw`\frac{2}{2}`,
    String.raw`\sqrt{x}`,
    String.raw`\frac{\partial f}{\partial x}`,
    String.raw`\int_0^1 x^2 dx`,
    String.raw`\lim_{x\to0}\frac{\sin x}{x}`,
    matrixTex([
      [1, 2],
      [3, 4],
    ]),
  ]) {
    const html = renderEquation(tex, true);
    assert.ok(html.includes("<math"));
    assert.ok(html.includes("katex-html"));
  }
  assert.ok(renderEquation(String.raw`\frac{2}{2}`).includes("mfrac"));
  assert.ok(
    renderEquation(
      matrixTex([
        [1, 2],
        [3, 4],
      ]),
    ).includes("mtable"),
  );
});
test("unsafe or invalid LaTeX never enables HTML, URLs, or runaway expansion", () => {
  for (const tex of [
    String.raw`\href{javascript:alert(1)}{x}`,
    String.raw`\htmlStyle{color:red}{x}`,
    String.raw`\includegraphics{https://example.com/x}`,
    String.raw`\def\a{\a}\a`,
    String.raw`\frac{`,
    "x".repeat(2001),
  ])
    assert.throws(() => renderEquation(tex));
});
test("ordinary URLs and slash text remain literal while delimited math renders", () => {
  const html = renderToString(
    <Provider>
      <RichText
        text={String.raw`https://example.com/a/b plain 2/2 $$\frac{2}{2}$$`}
      />
    </Provider>,
  );
  assert.ok(html.includes("https://example.com/a/b plain 2/2"));
  assert.ok(html.includes("mfrac"));
  const unsafe = renderToString(
    <Provider>
      <RichText text={"<img src=x onerror=alert(1)>"} />
    </Provider>,
  );
  assert.ok(!unsafe.includes("<img"));
  assert.ok(unsafe.includes("&lt;img"));
});
test("calculator separates DEG and RAD and rejects unsupported nodes/domains", () => {
  assert.ok(Math.abs(calculate("sin(30)", "DEG").result - 0.5) < 1e-12);
  assert.ok(Math.abs(calculate("sin(pi/2)", "RAD").result - 1) < 1e-12);
  assert.equal(calculate("2/2", "RAD").result, 1);
  assert.equal(calculate("log(100)+ln(e)", "RAD").result, 3);
  assert.equal(calculate("2^-2", "RAD").result, 0.25);
  for (const expr of [
    "1/0",
    "sqrt(-1)",
    "log(0)",
    "tan(90)",
    "x=1",
    "x.constructor",
    'import("x")',
    "[1,2]",
    "x+1",
    "2^100",
    "random()",
  ])
    assert.throws(() => calculate(expr, "DEG"), expr);
});
test("templates insert at the caret without losing surrounding text", () => {
  const r = insertAt("abCDxy", 2, 4, String.raw`\frac{a}{b}`);
  assert.equal(r.value, String.raw`ab\frac{a}{b}xy`);
  assert.equal(r.cursor, 13);
});
test("text extraction rejects binary, invalid UTF8, oversized or empty text", async () => {
  const bytes = new TextEncoder().encode(
    "A local study document. It discusses waves.",
  );
  assert.ok(decodeText(bytes).includes("waves"));
  for (const b of [
    new Uint8Array(),
    new Uint8Array([255, 254, 0]),
    new TextEncoder().encode("a\0b"),
    new TextEncoder().encode("x".repeat(60001)),
  ])
    assert.throws(() => decodeText(b));
  const f = new File([bytes], "notes.txt", { type: "text/plain" });
  const doc = await extractDocument(f, new AbortController().signal);
  assert.equal(doc.pages[0].page, 1);
  await assert.rejects(() =>
    extractDocument(
      new File(["<script/>"], "bad.html", { type: "text/html" }),
      new AbortController().signal,
    ),
  );
  await assert.rejects(() =>
    extractDocument(
      new File(["not pdf"], "bad.pdf", { type: "application/pdf" }),
      new AbortController().signal,
    ),
  );
});
test("extractive results only contain source excerpts with source pages", () => {
  const pages = [
    { page: 2, text: "Waves carry energy. This is a source statement." },
    { page: 4, text: "A second chapter about sound." },
  ];
  const lines = excerpts(pages);
  assert.ok(lines.length >= 2);
  for (const line of lines)
    assert.ok(
      pages.find((p) => p.page === line.page)?.text.includes(line.text),
    );
  assert.ok(excerpts([{ page: 1, text: "" }]).length === 0);
});
test("image signatures, crop bounds and independent official identity", () => {
  assert.equal(
    imageType(new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10])),
    "image/png",
  );
  assert.equal(imageType(new Uint8Array([255, 216, 255])), "image/jpeg");
  assert.equal(imageType(new TextEncoder().encode("<svg onload=x>")), "");
  for (const [w, h, x, y, z] of [
    [1000, 500, 0, 100, 1],
    [1000, 500, 100, 0, 3],
    [500, 1000, 50, 50, 2],
  ]) {
    const r = cropRect(w, h, x, y, z);
    assert.ok(
      r.sx >= 0 &&
        r.sy >= 0 &&
        r.sx + r.side <= w + 1e-9 &&
        r.sy + r.side <= h + 1e-9,
    );
  }
  assert.equal(academicIdentity.officialPhoto, null);
});
test("language select tokens meet 4.5:1 contrast in both themes", () => {
  const lum = (hex: string) => {
    const rgb = hex
      .match(/\w\w/g)!
      .map((v) => parseInt(v, 16) / 255)
      .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    return rgb[0] * 0.2126 + rgb[1] * 0.7152 + rgb[2] * 0.0722;
  };
  for (const [fg, bg] of [
    ["172033", "ffffff"],
    ["f1f5f9", "1b2740"],
  ]) {
    const a = lum(fg),
      b = lum(bg),
      contrast = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    assert.ok(contrast >= 4.5);
  }
});

test("captured experiment equations render safely for all five labs", async () => {
  const { experimentEquation } = await import("./experiment-format");
  for (const [kind, params] of [
    ["graph", { s: "1/x", x: 2, r: 10 }],
    ["surface", { A: 2, a: 3, b: 1, x: 0, y: 0 }],
    ["wave", { a: 1, f: 1, l: 2, p: 0 }],
    ["interference", { A: 1, f: 1, l: 2, d: 4 }],
    [
      "matrix",
      {
        a: [
          ["1", "2"],
          ["3", "4"],
        ],
        b: [
          ["1", "0"],
          ["0", "1"],
        ],
        op: "inv",
      },
    ],
  ] as const) {
    for (const tex of experimentEquation(kind, params))
      assert.ok(renderEquation(tex, true).includes("<math"));
  }
});
