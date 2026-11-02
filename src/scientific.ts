import { parse } from "mathjs";
export function calculate(source: string, mode: "DEG" | "RAD") {
  if (!source.trim() || source.length > 160) throw Error("calcError");
  const node = parse(source);
  let count = 0;
  const names = ["sin", "cos", "tan", "sqrt", "log", "ln", "abs", "exp"];
  node.traverse((n: any) => {
    if (++count > 64) throw Error("calcError");
    if (n.isConstantNode) {
      if (
        typeof n.value !== "number" ||
        !Number.isFinite(n.value) ||
        Math.abs(n.value) > 1e6
      )
        throw Error("calcError");
    } else if (n.isSymbolNode) {
      if (!["pi", "e", ...names].includes(n.name)) throw Error("calcError");
    } else if (n.isFunctionNode) {
      if (
        !n.fn.isSymbolNode ||
        !names.includes(n.fn.name) ||
        n.args.length !== 1
      )
        throw Error("calcError");
    } else if (n.isOperatorNode) {
      if (!["+", "-", "*", "/", "^"].includes(n.op)) throw Error("calcError");
      if (n.op === "^") {
        const exponent = n.args[1];
        const value = exponent.isConstantNode
          ? exponent.value
          : exponent.isOperatorNode &&
              exponent.op === "-" &&
              exponent.args.length === 1 &&
              exponent.args[0].isConstantNode
            ? -exponent.args[0].value
            : NaN;
        if (!Number.isFinite(value) || Math.abs(value) > 12)
          throw Error("calcError");
      }
    } else if (!n.isParenthesisNode) throw Error("calcError");
  });
  const angle = (n: number) => (mode === "DEG" ? (n * Math.PI) / 180 : n);
  const scope = {
    pi: Math.PI,
    e: Math.E,
    sin: (n: number) => Math.sin(angle(n)),
    cos: (n: number) => Math.cos(angle(n)),
    tan: (n: number) =>
      Math.abs(Math.cos(angle(n))) < 1e-12 ? NaN : Math.tan(angle(n)),
    sqrt: Math.sqrt,
    log: Math.log10,
    ln: Math.log,
    abs: Math.abs,
    exp: Math.exp,
  };
  const result = node.compile().evaluate(scope);
  if (
    typeof result !== "number" ||
    !Number.isFinite(result) ||
    Math.abs(result) > 1e12
  )
    throw Error("calcError");
  return { result, tex: node.toTex() };
}
export function insertAt(
  source: string,
  start: number,
  end: number,
  value: string,
) {
  return {
    value: source.slice(0, start) + value + source.slice(end),
    cursor: start + value.length,
  };
}
