import { memo, useMemo } from "react";
import katex from "katex";
import { useApp } from "./state";
export function renderEquation(tex: string, block = false) {
  if (
    tex.length > 2000 ||
    /\\(?:href|url|includegraphics|html\w*|def|gdef|newcommand|renewcommand|require)\b/.test(
      tex,
    )
  )
    throw Error("mathInvalid");
  return katex.renderToString(tex, {
    displayMode: block,
    throwOnError: true,
    trust: false,
    strict: "error",
    output: "htmlAndMathml",
    maxExpand: 200,
    maxSize: 8,
    macros: {},
  });
}
export const Equation = memo(function Equation({
  tex,
  block = false,
}: {
  tex: string;
  block?: boolean;
}) {
  const { t } = useApp();
  const result = useMemo(() => {
    try {
      return { html: renderEquation(tex, block) };
    } catch {
      return { error: true };
    }
  }, [tex, block]);
  return result.html ? (
    <span
      className={block ? "math-block" : "math-inline"}
      dangerouslySetInnerHTML={{ __html: result.html }}
    />
  ) : (
    <span className="math-fallback" role="note">
      {t("mathInvalid")} <code>{tex}</code>
    </span>
  );
});
export const matrixTex = (rows: number[][]) =>
  String.raw`\begin{bmatrix}` +
  rows
    .map((r) =>
      r
        .map((n) =>
          Number.isFinite(n)
            ? String(Math.round(n * 1e8) / 1e8)
            : String.raw`\text{—}`,
        )
        .join(" & "),
    )
    .join(String.raw` \\ `) +
  String.raw`\end{bmatrix}`;
// Only curated mathematical phrases are converted. URLs and arbitrary slashes stay untouched.
const known: Record<string, string> = {
  "f(x,y)=A sin(ax)cos(by)": String.raw`f(x,y)=A\sin(ax)\cos(by)`,
  "∂f/∂x=Aa cos(ax)cos(by)": String.raw`\frac{\partial f}{\partial x}=Aa\cos(ax)\cos(by)`,
  "∂f/∂y=−Ab sin(ax)sin(by)": String.raw`\frac{\partial f}{\partial y}=-Ab\sin(ax)\sin(by)`,
  "y(x,t)=A sin(2π(x/λ−ft)+φ)": String.raw`y(x,t)=A\sin\left(2\pi\left(\frac{x}{\lambda}-ft\right)+\varphi\right)`,
  "y=A sin(2π(x/λ−ft)+φ)": String.raw`y=A\sin\left(2\pi\left(\frac{x}{\lambda}-ft\right)+\varphi\right)`,
  "u=A sin(kr₁−ωt)+A sin(kr₂−ωt)": String.raw`u=A\sin(kr_1-\omega t)+A\sin(kr_2-\omega t)`,
  "f′(x)=2x": String.raw`f'(x)=2x`,
  "f(x)=x²": String.raw`f(x)=x^2`,
  "y=6x−9": String.raw`y=6x-9`,
  "y=9+6(x−3)": String.raw`y=9+6(x-3)`,
  "∂f/∂x": String.raw`\frac{\partial f}{\partial x}`,
  "∂f/∂y": String.raw`\frac{\partial f}{\partial y}`,
  "Δr=(n+½)λ": String.raw`\Delta r=(n+\frac12)\lambda`,
  "Δr=nλ": String.raw`\Delta r=n\lambda`,
  "k=2π/λ": String.raw`k=\frac{2\pi}{\lambda}`,
  "ω=2πf": String.raw`\omega=2\pi f`,
  "v=fλ": String.raw`v=f\lambda`,
  "A×A⁻¹=I": String.raw`A A^{-1}=I`,
  "sqrt(x)": String.raw`\sqrt{x}`,
  "x²": "x^2",
};
const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const knownPattern = new RegExp(
  "(" +
    Object.keys(known)
      .sort((a, b) => b.length - a.length)
      .map(escape)
      .join("|") +
    ")",
  "g",
);
export const RichText = memo(function RichText({
  text,
  curated = false,
}: {
  text: string;
  curated?: boolean;
}) {
  const parts = text.split(
    /(\$\$[\s\S]*?\$\$|\\\([\s\S]*?\\\)|\\\[[\s\S]*?\\\])/g,
  );
  return (
    <>
      {parts.map((part, i) => {
        if (part.startsWith("$$"))
          return <Equation key={i} block tex={part.slice(2, -2)} />;
        if (part.startsWith("\\["))
          return <Equation key={i} block tex={part.slice(2, -2)} />;
        if (part.startsWith("\\("))
          return <Equation key={i} tex={part.slice(2, -2)} />;
        return curated ? (
          <span key={i}>
            {part
              .split(knownPattern)
              .map((piece, j) =>
                known[piece] ? <Equation key={j} tex={known[piece]} /> : piece,
              )}
          </span>
        ) : (
          <span key={i}>{part}</span>
        );
      })}
    </>
  );
});
