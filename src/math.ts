import {
  parse,
  derivative,
  det,
  inv,
  multiply,
  add,
  subtract,
  transpose,
} from "mathjs";
const funcs = new Set(["sin", "cos", "tan", "sqrt", "log", "exp", "abs"]);
export function expression(s: string) {
  if (!s.trim() || s.length > 160) throw Error("expression");
  const node = parse(s);
  let count = 0;
  node.traverse((n: any) => {
    if (++count > 64) throw Error("expression");
    if (n.isConstantNode) {
      if (
        typeof n.value !== "number" ||
        !Number.isFinite(n.value) ||
        Math.abs(n.value) > 1e6
      )
        throw Error("expression");
    } else if (n.isSymbolNode) {
      if (!["x", "pi", "e", ...funcs].includes(n.name))
        throw Error("expression");
    } else if (n.isOperatorNode) {
      if (!["+", "-", "*", "/", "^"].includes(n.op)) throw Error("expression");
      if (
        n.op === "^" &&
        (!n.args[1].isConstantNode || Math.abs(n.args[1].value) > 12)
      )
        throw Error("expression");
    } else if (n.isFunctionNode) {
      if (!n.fn.isSymbolNode || !funcs.has(n.fn.name) || n.args.length !== 1)
        throw Error("expression");
    } else if (!n.isParenthesisNode) throw Error("expression");
  });
  const compiled = node.compile();
  let d;
  try {
    d = derivative(node, "x");
  } catch {}
  const dc = d?.compile();
  const safe = (fn: any, x: number) => {
    try {
      const v = fn?.evaluate({ x });
      return typeof v === "number" && Number.isFinite(v) && Math.abs(v) < 1e12
        ? v
        : NaN;
    } catch {
      return NaN;
    }
  };
  return {
    f: (x: number) => safe(compiled, x),
    df: (x: number) => safe(dc, x),
    symbol: d?.toString(),
    tex: node.toTex(),
    derivativeTex: d?.toTex(),
  };
}
export function matrix(
  a: number[][],
  b: number[][],
  op: string,
): number | number[][] {
  if (
    [a, b].some(
      (m) =>
        ![2, 3].includes(m.length) ||
        m.some(
          (r) =>
            r.length !== m.length ||
            r.some((v) => !Number.isFinite(v) || Math.abs(v) > 1e6),
        ),
    )
  )
    throw Error("number");
  if (["+", "-", "×"].includes(op) && a.length !== b.length)
    throw Error("size");
  let r: any;
  if (op === "+") r = add(a, b);
  else if (op === "-") r = subtract(a, b);
  else if (op === "×") r = multiply(a, b);
  else if (op === "T") r = transpose(a);
  else if (op === "det") r = det(a);
  else {
    if (
      Math.abs(det(a)) <
      Number.EPSILON *
        100 *
        Math.pow(Math.max(1, ...a.flat().map(Math.abs)), a.length)
    )
      throw Error("singular");
    r = inv(a);
  }
  if (!(typeof r === "number" ? [r] : r.flat()).every(Number.isFinite))
    throw Error("number");
  return r;
}
export const wave = (
  x: number,
  t: number,
  a: number,
  f: number,
  l: number,
  p: number,
) => a * Math.sin(2 * Math.PI * (x / l - f * t) + p);
export function curvePath(fn: (x: number) => number, range: number) {
  let path = "",
    prev = NaN;
  for (let i = 0; i <= 600; i++) {
    const x = -range + (2 * range * i) / 600,
      y = fn(x),
      mid = fn(x - range / 600);
    const good = Number.isFinite(y) && Math.abs(y) <= range * 1.2;
    const jump =
      !Number.isFinite(prev) ||
      !Number.isFinite(mid) ||
      Math.abs(y - prev) > range / 3 ||
      Math.abs(mid - (y + prev) / 2) > range / 5;
    if (good) path += `${jump ? "M" : "L"}${i},${200 - (y / range) * 200} `;
    prev = good ? y : NaN;
  }
  return path;
}
export const surface = (
  x: number,
  y: number,
  A: number,
  a: number,
  b: number,
) => ({
  z: A * Math.sin(a * x) * Math.cos(b * y),
  dx: A * a * Math.cos(a * x) * Math.cos(b * y),
  dy: -A * b * Math.sin(a * x) * Math.sin(b * y),
});
export const interference = (
  x: number,
  y: number,
  t: number,
  A: number,
  f: number,
  l: number,
  d: number,
) =>
  A *
  (Math.sin(2 * Math.PI * (Math.hypot(x + d / 2, y) / l - f * t)) +
    Math.sin(2 * Math.PI * (Math.hypot(x - d / 2, y) / l - f * t)));
