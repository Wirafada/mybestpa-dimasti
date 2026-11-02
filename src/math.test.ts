import { test } from "node:test";
import assert from "node:assert/strict";
import { expression, matrix, wave, curvePath } from "./math";
test("derivative and tangent at x=3", () => {
  const f = expression("x^2");
  assert.equal(f.df(3), 6);
  assert.equal(f.f(3) - f.df(3) * 3, -9);
});
test("determinant, inverse, identity", () => {
  const a = [
    [1, 2],
    [3, 4],
  ];
  assert.equal(matrix(a, a, "det"), -2);
  assert.deepEqual(matrix(a, a, "inv"), [
    [-2, 1],
    [1.5, -0.5],
  ]);
  assert.deepEqual(
    matrix(
      a,
      [
        [1, 0],
        [0, 1],
      ],
      "×",
    ),
    a,
  );
});
test("singular, incompatible, and nonfinite matrices rejected", () => {
  assert.throws(() =>
    matrix(
      [
        [1, 2],
        [2, 4],
      ],
      [
        [1, 0],
        [0, 1],
      ],
      "inv",
    ),
  );
  assert.throws(() =>
    matrix(
      [
        [1, 2],
        [3, 4],
      ],
      [
        [1, 0, 0],
        [0, 1, 0],
        [0, 0, 1],
      ],
      "+",
    ),
  );
  assert.throws(() =>
    matrix(
      [
        [NaN, 0],
        [0, 1],
      ],
      [
        [1, 0],
        [0, 1],
      ],
      "+",
    ),
  );
});
test("wave reference point and propagation speed", () => {
  assert.equal(wave(0.5, 0, 1, 1, 2, 0), 1);
  assert.ok(
    Math.abs(
      wave(0.5 + 2 * 0.25, 0.25, 1, 1, 2, 0) - wave(0.5, 0, 1, 1, 2, 0),
    ) < 1e-12,
  );
});
test("AST rejects dangerous and unsupported inputs", () => {
  for (const s of [
    "a=2",
    "x.constructor",
    'import("x")',
    "[1,2]",
    "factorial(100)",
    "x^x",
    "x^100",
    "random()",
    "sin(x,x)",
    "foo(x)",
    "1;2",
    "1e999",
    "x".repeat(161),
  ])
    assert.throws(() => expression(s), s);
});
test("domain and discontinuity handling", () => {
  assert.ok(Number.isNaN(expression("sqrt(x)").f(-1)));
  const path = curvePath(expression("1/x").f, 5);
  assert.ok((path.match(/M/g) || []).length >= 2);
  assert.ok(!path.includes("NaN"));
});
