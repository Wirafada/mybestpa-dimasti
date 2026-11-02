import { useRef, useState } from "react";
import { Equation } from "./equation";
import { calculate, insertAt } from "./scientific";
import { useApp } from "./state";
export default function EquationEditor({
  onInsert,
  onClose,
}: {
  onInsert: (tex: string) => void;
  onClose: () => void;
}) {
  const { t, num } = useApp();
  const [tex, setTex] = useState(String.raw`\frac{2}{2}`),
    [expr, setExpr] = useState("sin(30)"),
    [mode, setMode] = useState<"DEG" | "RAD">("DEG"),
    [result, setResult] = useState<{ result: number; tex: string } | null>(
      null,
    ),
    [error, setError] = useState(false);
  const input = useRef<HTMLTextAreaElement>(null),
    caret = useRef({ start: 0, end: 0 });
  const templates: [string, string][] = [
    [t("fraction"), String.raw`\frac{a}{b}`],
    [t("power"), "x^{2}"],
    [t("subscript"), "x_{n}"],
    [t("root"), String.raw`\sqrt{x}`],
    ...["pi", "theta", "alpha", "beta", "lambda", "infty"].map(
      (v) => [v, "\\" + v + " "] as [string, string],
    ),
    ...["sin", "cos", "tan", "log", "ln"].map(
      (v) => [v, "\\" + v + "(x)"] as [string, string],
    ),
    [t("integral"), String.raw`\int_{0}^{1} f(x)\,dx`],
    [t("partial"), String.raw`\frac{\partial f}{\partial x}`],
    [t("limit"), String.raw`\lim_{x\to 0} f(x)`],
    [t("sum"), String.raw`\sum_{n=1}^{N} n`],
    [t("matrix"), String.raw`\begin{bmatrix}a&b\\c&d\end{bmatrix}`],
    ["≤", String.raw`\le `],
    ["≥", String.raw`\ge `],
    ["≠", String.raw`\ne `],
  ];
  const insert = (value: string) => {
    const el = input.current;
    if (!el) return;
    const start = caret.current.start,
      end = caret.current.end,
      r = insertAt(tex, start, end, value);
    setTex(r.value);
    requestAnimationFrame(() => {
      el.focus();
      const slot = value.match(/\{([a-z0-9])\}/);
      const offset = slot
        ? value.indexOf(slot[0]) + 1
        : value.indexOf("(x)") >= 0
          ? value.indexOf("(x)") + 1
          : -1;
      const a = offset >= 0 ? start + offset : r.cursor;
      el.setSelectionRange(a, offset >= 0 ? a + 1 : a);
      caret.current = { start: a, end: offset >= 0 ? a + 1 : a };
    });
  };
  return (
    <section className="equation-editor panel">
      <div className="panel-heading">
        <h3>{t("equationEditor")}</h3>
        <button type="button" onClick={onClose}>
          {t("dismissPanel")}
        </button>
      </div>
      <p>{t("notationOnly")}</p>
      <p className="subtle">{t("symbolHint")}</p>
      <div className="symbols">
        {templates.map(([label, value]) => (
          <button
            type="button"
            key={label}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => insert(value)}
          >
            {label}
          </button>
        ))}
      </div>
      <label>
        {t("mathSource")}
        <textarea
          ref={input}
          value={tex}
          maxLength={2000}
          onSelect={(e) => {
            caret.current = {
              start: e.currentTarget.selectionStart,
              end: e.currentTarget.selectionEnd,
            };
          }}
          onChange={(e) => setTex(e.target.value)}
        />
      </label>
      <Equation block tex={tex} />
      <button
        type="button"
        className="primary"
        onClick={() => onInsert(tex)}
        disabled={!tex.trim()}
      >
        {t("insertEquation")}
      </button>
      <hr />
      <h3>{t("calculator")}</h3>
      <label>
        {t("mode")}
        <select
          value={mode}
          onChange={(e) => {
            setMode(e.target.value as typeof mode);
            setResult(null);
            setError(false);
          }}
        >
          <option>RAD</option>
          <option>DEG</option>
        </select>
      </label>
      <label>
        {t("calcSyntax")}
        <input
          value={expr}
          maxLength={160}
          onChange={(e) => {
            setExpr(e.target.value);
            setResult(null);
            setError(false);
          }}
        />
      </label>
      <button
        type="button"
        onClick={() => {
          try {
            setResult(calculate(expr, mode));
            setError(false);
          } catch {
            setResult(null);
            setError(true);
          }
        }}
      >
        {t("calculate")}
      </button>
      {result && (
        <div role="status">
          <Equation block tex={result.tex + "=" + String(result.result)} />
          <span>
            {num(result.result)} · {mode}
          </span>
        </div>
      )}
      {error && <p role="alert">{t("calcError")}</p>}
    </section>
  );
}
