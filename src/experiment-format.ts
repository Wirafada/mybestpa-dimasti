import { expression, matrix, surface, wave, interference } from "./math";
export const texNumber = (n: number) => {
  if (!Number.isFinite(n)) return String.raw`\mathrm{NaN}`;
  const [m, e] = Number(n.toPrecision(8)).toString().split("e");
  return e ? `${m}\\times10^{${Number(e)}}` : m;
};
export const texMatrix = (a: number[][]) =>
  String.raw`\begin{bmatrix}` +
  a.map((row) => row.map(texNumber).join("&")).join(String.raw`\\`) +
  String.raw`\end{bmatrix}`;
export function experimentEquation(
  kind: string,
  p: Record<string, any>,
): string[] {
  const n = texNumber;
  switch (kind) {
    case "graph": {
      const f = expression(p.s),
        y = f.f(p.x),
        m = f.df(p.x);
      return [
        "f(x)=" + f.tex,
        String.raw`f'(x)=` + (f.derivativeTex || String.raw`\mathrm{NaN}`),
        `x_0=${n(p.x)},\\quad f(x_0)=${n(y)},\\quad f'(x_0)=${n(m)}`,
        ...(Number.isFinite(y) && Number.isFinite(m)
          ? [
              `y=${n(m)}x${y - m * p.x < 0 ? "-" : "+"}${n(Math.abs(y - m * p.x))}`,
            ]
          : []),
      ];
    }
    case "surface": {
      const v = surface(p.x, p.y, p.A, p.a, p.b);
      return [
        String.raw`f(x,y)=A\sin(ax)\cos(by)`,
        `A=${n(p.A)},\\ a=${n(p.a)},\\ b=${n(p.b)},\\ (x,y)=(${n(p.x)},${n(p.y)})`,
        `f(x,y)=${n(v.z)}`,
        String.raw`\frac{\partial f}{\partial x}=Aa\cos(ax)\cos(by)=` + n(v.dx),
        String.raw`\frac{\partial f}{\partial y}=-Ab\sin(ax)\sin(by)=` +
          n(v.dy),
      ];
    }
    case "wave":
      return [
        String.raw`y(x,t)=A\sin\left(2\pi\left(\frac{x}{\lambda}-ft\right)+\varphi\right)`,
        `A=${n(p.a)},\\ f=${n(p.f)},\\lambda=${n(p.l)},\\varphi=${n(p.p)}`,
        `v=f\\lambda=${n(p.f * p.l)}\\,\\mathrm{m/s}`,
        `y(0.5,0)=${n(wave(0.5, 0, p.a, p.f, p.l, p.p))}\\,\\mathrm m`,
      ];
    case "interference":
      return [
        String.raw`u=A\sin(kr_1-\omega t)+A\sin(kr_2-\omega t)`,
        `A=${n(p.A)},\\ f=${n(p.f)},\\lambda=${n(p.l)},\\ d=${n(p.d)}`,
        `v=f\\lambda=${n(p.f * p.l)}\\,\\mathrm{m/s}`,
        `u(0,0,0)=${n(interference(0, 0, 0, p.A, p.f, p.l, p.d))}\\,\\mathrm m`,
      ];
    case "matrix": {
      if ([...p.a.flat(), ...p.b.flat()].some((s: string) => !s.trim()))
        throw Error("number");
      const a = p.a.map((r: string[]) => r.map(Number)),
        b = p.b.map((r: string[]) => r.map(Number)),
        result = matrix(a, b, p.op);
      return [
        "A=" + texMatrix(a),
        "B=" + texMatrix(b),
        (p.op === "T"
          ? "A^T"
          : p.op === "det"
            ? "\\det(A)"
            : p.op === "inv"
              ? "A^{-1}"
              : `A${p.op === "×" ? "\\times" : p.op}B`) +
          "=" +
          (typeof result === "number" ? n(result) : texMatrix(result)),
      ];
    }
    default:
      return [];
  }
}
