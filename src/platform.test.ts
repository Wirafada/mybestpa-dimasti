import { test } from "node:test";
import assert from "node:assert/strict";
import { surface, interference } from "./math";
import {
  captureExperiment,
  localReply,
  detectAction,
} from "./copilot-provider";
import { restore, initial } from "./state";
import { courses } from "./content";
import { books, copy } from "./books";
import { extra, japanese } from "./locale-extra";
import { tr } from "./i18n";
test("surface derivatives match finite differences under changed parameters", () => {
  for (const [A, a, b, x, y] of [
    [2, 3, 1, 0, 0],
    [1.7, 0.4, 2.1, 0.7, -0.3],
    [0, 2, 2, 1, 1],
  ]) {
    const h = 1e-6,
      v = surface(x, y, A, a, b),
      dx =
        (surface(x + h, y, A, a, b).z - surface(x - h, y, A, a, b).z) / (2 * h),
      dy =
        (surface(x, y + h, A, a, b).z - surface(x, y - h, A, a, b).z) / (2 * h);
    assert.ok(Math.abs(v.dx - dx) < 1e-7);
    assert.ok(Math.abs(v.dy - dy) < 1e-7);
  }
  assert.equal(surface(0, 0, 2, 3, 1).dx, 6);
});
test("two coherent sources obey superposition and zero amplitude", () => {
  assert.ok(Math.abs(interference(0, 0, 0, 0, 1, 2, 4)) < 1e-12);
  assert.ok(Math.abs(interference(0, 0, 0, 1, 1, 2, 1) - 2) < 1e-10);
  assert.ok(Math.abs(interference(0.5, 0, 0, 1, 1, 2, 4)) < 1e-10);
  assert.ok(
    Math.abs(
      interference(0.2, 0.3, 0.7, 2, 1, 2, 4) -
        2 * interference(0.2, 0.3, 0.7, 1, 1, 2, 4),
    ) < 1e-10,
  );
});
test("Copilot snapshots preserve exact current values and do not retain mutable aliases", () => {
  const p = { A: 1.7, a: 2, b: 0.5, x: 0.3, y: 0.2 };
  const ctx = captureExperiment("surface", p);
  assert.deepEqual(ctx.params, p);
  p.A = 0;
  assert.equal(ctx.params?.A, 1.7);
  const reply = localReply("results", ctx, "en");
  assert.ok(reply.includes("A=1.7"));
  assert.ok(reply.includes("a=2"));
  assert.ok(reply.includes("\\frac{\\partial f}{\\partial x}"));
  const graph = localReply(
    "results",
    captureExperiment("graph", { s: "x^2", x: 3, r: 10 }),
    "en",
  );
  assert.ok(graph.includes("y=6x-9"));
});
test("Copilot handles invalid experiments and out-of-scope input", () => {
  assert.equal(detectAction("please write javascript"), undefined);
  assert.equal(detectAction("Jelaskan konsep"), "concept");
  const singular = localReply(
    "results",
    captureExperiment("matrix", {
      a: [
        ["1", "2"],
        ["2", "4"],
      ],
      b: [
        ["1", "0"],
        ["0", "1"],
      ],
      op: "inv",
    }),
    "id",
  );
  assert.match(singular, /singular/);
  assert.equal(
    localReply("results", { type: "course", id: "critical/reason" }, "en"),
    tr("en", "noSimulation"),
  );
});
test("Humanities and book contexts produce their own material in all languages", () => {
  for (const lang of ["id", "en", "ja"] as const) {
    const human = localReply(
        "concept",
        { type: "course", id: "critical/reason" },
        lang,
      ),
      science = localReply(
        "concept",
        { type: "course", id: "calculus/derivative" },
        lang,
      );
    assert.notEqual(human, science);
    assert.ok(human.length > 100);
    assert.ok(
      localReply("exercises", { type: "book", id: "cerita" }, lang).includes(
        copy(
          books.find((b) => b.id === "cerita")!,
          lang,
        ).title,
      ),
    );
  }
});
test("old progress migrates and current preferences survive serialization", () => {
  const old = restore(
    '{"lang":"en","dark":true,"progress":{"fungsi":80},"last":"fungsi"}',
  );
  assert.equal(old.progress.fungsi, 80);
  assert.deepEqual(old.completed, []);
  const updated = {
    ...old,
    lang: "ja" as const,
    completed: ["calculus/derivative"],
    saved: ["calculus"],
    bookmarks: ["cerita"],
  };
  const result = restore(JSON.stringify(updated));
  assert.equal(result.lang, "ja");
  assert.equal(result.dark, true);
  assert.deepEqual(result.completed, updated.completed);
  assert.equal(result.progress.fungsi, 80);
});
test("damaged local data is tolerated and unbounded values constrained", () => {
  assert.deepEqual(restore("{broken"), initial);
  const d = restore(
    '{"profile":{"name":3},"history":[{},null],"chat":[{}],"progress":{"x":500,"y":"bad"},"saved":[3,"calculus"]}',
  );
  assert.equal(d.profile.name, "Bestie");
  assert.equal(d.progress.x, 100);
  assert.equal(d.progress.y, undefined);
  assert.deepEqual(d.history, []);
  assert.deepEqual(d.chat, []);
  assert.deepEqual(d.saved, ["calculus"]);
});
test("all extra UI text, core courses, and original books exist in three languages", () => {
  for (const triple of Object.values(extra))
    assert.equal(triple.filter(Boolean).length, 3);
  for (const c of courses) {
    assert.equal(c.title.length, 3);
    for (const m of c.modules) {
      assert.equal(m.body.length, 3);
      assert.ok(m.body.every((s) => s.length > 50));
    }
  }
  for (const b of books)
    for (const lang of ["id", "en", "ja"] as const) {
      const c = copy(b, lang);
      assert.ok(c.title);
      assert.ok(c.sections.length >= 3);
      assert.ok(c.sections.every((s) => s.text.length > 20));
    }
  assert.equal(japanese.graph, "グラフと微分");
});
