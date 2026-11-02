import { useMemo } from "react";
import {
  expression,
  curvePath,
  surface,
  wave,
  interference,
  matrix,
} from "./math";
import { Equation, matrixTex } from "./equation";
import type { Context } from "./copilot-provider";
import { useApp } from "./state";
export default function CopilotVisual({ ctx }: { ctx: Context }) {
  const { t } = useApp();
  const result = useMemo(() => {
    const p = ctx.params;
    if (!p) return null;
    try {
      if (ctx.id === "matrix")
        return {
          tex:
            "A=" +
            matrixTex(p.a.map((r: string[]) => r.map(Number))) +
            "\\quad B=" +
            matrixTex(p.b.map((r: string[]) => r.map(Number))),
          path: "",
        };
      if (ctx.id === "graph") {
        const fn = expression(p.s);
        return {
          tex:
            "f(x)=" +
            fn.tex +
            String.raw`\quad f'(x)=` +
            (fn.derivativeTex || "?"),
          path: curvePath(fn.f, p.r),
          range: p.r,
        };
      }
      if (ctx.id === "surface")
        return {
          tex: String.raw`f(x,y)=A\sin(ax)\cos(by)`,
          path: curvePath((x) => surface(x, p.y, p.A, p.a, p.b).z, 5),
          range: 5,
        };
      if (ctx.id === "wave")
        return {
          tex: String.raw`y(x,0)=A\sin\left(\frac{2\pi x}{\lambda}+\varphi\right)`,
          path: curvePath((x) => wave(x, 0, p.a, p.f, p.l, p.p), 5),
          range: 5,
        };
      if (ctx.id === "interference")
        return {
          tex: String.raw`u(x,0,0)=A\sin(kr_1)+A\sin(kr_2)`,
          path: curvePath((x) => interference(x, 0, 0, p.A, p.f, p.l, p.d), 5),
          range: 5,
        };
      return null;
    } catch {
      return null;
    }
  }, [ctx]);
  if (!result) return null;
  return (
    <figure className="local-graph">
      <Equation block tex={result.tex} />
      {result.path && (
        <>
          <svg viewBox="0 0 600 400" role="img" aria-label={t("localGraph")}>
            <path d="M0 200H600M300 0V400" stroke="currentColor" opacity=".4" />
            <path
              d={result.path}
              fill="none"
              stroke="#06b6d4"
              strokeWidth="3"
            />
            <text x="10" y="225" fill="currentColor">
              −{result.range}
            </text>
            <text x="550" y="225" fill="currentColor">
              {result.range}
            </text>
          </svg>
          {ctx.id === "surface" && <p>y = {ctx.params?.y}</p>}
        </>
      )}
      <figcaption>{t("localGraph")}</figcaption>
    </figure>
  );
}
