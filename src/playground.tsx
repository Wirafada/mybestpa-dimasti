import { Equation, matrixTex } from "./equation";
import { Link, useSearchParams } from "react-router-dom";
import { Surface, Interference } from "./advanced-labs";
import { useEffect, useMemo, useRef, useState } from "react";
import { RotateCcw, Play, Pause } from "lucide-react";
import { useApp, useSnapshot } from "./state";
import { expression, matrix, wave, curvePath } from "./math";
import type { Key } from "./i18n";
function Range({
  label,
  value,
  onChange,
  min,
  max,
  step = 0.1,
}: {
  label: string;
  value: number;
  onChange: (n: number) => void;
  min: number;
  max: number;
  step?: number;
}) {
  const { num } = useApp();
  return (
    <label className="range-label">
      <span>
        {label}
        <b>{num(value)}</b>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(+e.target.value)}
      />
    </label>
  );
}
function Graph() {
  const { t, num } = useApp();
  const [s, setS] = useState("x^2"),
    [deb, setDeb] = useState(s),
    [x, setX] = useState(3),
    [r, setR] = useState(10),
    [show, setShow] = useState(true);
  useEffect(() => {
    const id = setTimeout(() => setDeb(s), 180);
    return () => clearTimeout(id);
  }, [s]);
  const result = useMemo(() => {
    try {
      return { fn: expression(deb), error: false };
    } catch {
      return { fn: undefined, error: true };
    }
  }, [deb]);
  useSnapshot("graph", { s: deb, x, r });
  const fn = result.fn,
    y = fn?.f(x) ?? NaN,
    m = fn?.df(x) ?? NaN;
  const reset = () => {
    setS("x^2");
    setX(3);
    setR(10);
    setShow(true);
  };
  return (
    <>
      <div className="workspace">
        <aside className="controls">
          <label>
            {t("function")}
            <input
              value={s}
              maxLength={160}
              onChange={(e) => setS(e.target.value)}
              spellCheck={false}
            />
          </label>
          <div className="presets">
            {["x^2", "sin(x)", "x^3-3*x"].map((p) => (
              <button key={p} onClick={() => setS(p)}>
                {p}
              </button>
            ))}
          </div>
          <small>{t("syntax")}</small>
          <Range label="x₀" value={x} min={-r} max={r} onChange={setX} />
          <Range
            label={t("range")}
            value={r}
            min={2}
            max={15}
            step={1}
            onChange={(v) => {
              setR(v);
              setX((a) => Math.max(-v, Math.min(v, a)));
            }}
          />
          <label className="check">
            <input
              type="checkbox"
              checked={show}
              onChange={(e) => setShow(e.target.checked)}
            />
            {t("derivative")}
          </label>
          <button onClick={reset}>
            <RotateCcw size={16} />
            {t("reset")}
          </button>
        </aside>
        <div className="visual">
          {fn && <Equation block tex={"f(x)=" + fn.tex} />}
          <div className="plot-label">
            <span>— f(x)</span>
            <span>-- {t("tangent")}</span>
            {show && <span>— f′(x)</span>}
          </div>
          <svg
            className="plot"
            viewBox="0 0 600 400"
            role="img"
            aria-label={`${t("graph")}: ${deb}; x₀=${num(x)}, f(x₀)=${num(y)}, ${t("slope")}=${num(m)}`}
          >
            <defs>
              <pattern
                id="grid"
                width="30"
                height="20"
                patternUnits="userSpaceOnUse"
              >
                <path
                  d="M 30 0 L 0 0 0 20"
                  fill="none"
                  stroke="currentColor"
                  opacity=".09"
                />
              </pattern>
              <clipPath id="plot-clip">
                <rect width="600" height="400" />
              </clipPath>
            </defs>
            <rect width="600" height="400" fill="url(#grid)" />
            <path
              d="M0 200H600 M300 0V400"
              stroke="currentColor"
              opacity=".35"
            />
            <g clipPath="url(#plot-clip)">
              {fn && (
                <>
                  <path
                    d={curvePath(fn.f, r)}
                    stroke="#0891b2"
                    strokeWidth="3"
                    fill="none"
                  />
                  {show && (
                    <path
                      d={curvePath(fn.df, r)}
                      stroke="#b478db"
                      strokeWidth="2"
                      fill="none"
                    />
                  )}
                  {Number.isFinite(y) && Number.isFinite(m) && (
                    <path
                      d={curvePath((a) => y + m * (a - x), r)}
                      stroke="#da8052"
                      strokeDasharray="7 5"
                      strokeWidth="2"
                      fill="none"
                    />
                  )}
                  {Number.isFinite(y) && (
                    <circle
                      cx={300 + (x / r) * 300}
                      cy={200 - (y / r) * 200}
                      r="6"
                      fill="#0891b2"
                      stroke="white"
                      strokeWidth="2"
                    />
                  )}
                </>
              )}
            </g>
            <text x="575" y="220" fill="currentColor">
              {r}
            </text>
            <text x="5" y="220" fill="currentColor">
              −{r}
            </text>
            <text x="310" y="18" fill="currentColor">
              {r}
            </text>
            <text x="310" y="390" fill="currentColor">
              −{r}
            </text>
          </svg>
          <div className="readouts">
            <div>
              <small>f′(x)</small>
              <b>
                {fn?.derivativeTex ? <Equation tex={fn.derivativeTex} /> : "—"}
              </b>
            </div>
            <div>
              <small>{t("slope")}</small>
              <b>{num(m)}</b>
            </div>
            <div>
              <small>f(x₀)</small>
              <b>{num(y)}</b>
            </div>
          </div>
          <p className="equation">
            {t("tangent")}:{" "}
            {Number.isFinite(m) && Number.isFinite(y) ? (
              <Equation
                tex={`y=${m}x ${y - m * x < 0 ? "-" : "+"} ${Math.abs(y - m * x)}`}
              />
            ) : (
              t("undefined")
            )}
          </p>
        </div>
      </div>
      {result.error && (
        <p role="alert" className="error">
          {t("expression")}
        </p>
      )}
      {fn && !fn.symbol && <p role="status">{t("unsupported")}</p>}
      <p className="hint">↗ {t("graphTry")}</p>
    </>
  );
}
const example = (n: number) =>
  n === 2
    ? [
        [1, 2],
        [3, 4],
      ]
    : [
        [1, 2, 0],
        [0, 1, 3],
        [2, 0, 1],
      ];
const identity = (n: number) =>
  Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)),
  );
function Matrices() {
  const { t, num } = useApp();
  const [a, setA] = useState<string[][]>(example(2).map((r) => r.map(String))),
    [b, setB] = useState<string[][]>(identity(2).map((r) => r.map(String))),
    [op, setOp] = useState("+");
  useSnapshot("matrix", { a, b, op });
  let res: number | number[][] | undefined, err: Key | undefined;
  try {
    if ([...a.flat(), ...b.flat()].some((s) => !s.trim()))
      throw Error("number");
    res = matrix(
      a.map((r) => r.map(Number)),
      b.map((r) => r.map(Number)),
      op,
    );
  } catch (e) {
    err = (e as Error).message as Key;
  }
  const reset = () => {
    setA([
      ["0", "0"],
      ["0", "0"],
    ]);
    setB([
      ["0", "0"],
      ["0", "0"],
    ]);
    setOp("+");
  };
  return (
    <>
      <div className="matrix-editors">
        {(
          [
            ["A", a, setA],
            ["B", b, setB],
          ] as const
        ).map(([name, v, set]) => (
          <section key={name}>
            <div className="matrix-title">
              <h3>{name}</h3>
              <select
                aria-label={name + " 2×2 / 3×3"}
                value={v.length}
                onChange={(e) =>
                  set(
                    (name === "A"
                      ? example(+e.target.value)
                      : identity(+e.target.value)
                    ).map((r) => r.map(String)),
                  )
                }
              >
                <option value={2}>2 × 2</option>
                <option value={3}>3 × 3</option>
              </select>
            </div>
            <div
              className="matrix-input"
              style={{
                gridTemplateColumns: `repeat(${v.length},minmax(0,1fr))`,
              }}
            >
              {v.map((row, i) =>
                row.map((cell, j) => (
                  <input
                    key={`${i}-${j}`}
                    type="number"
                    min={-1e6}
                    max={1e6}
                    step="any"
                    aria-label={`${name} ${i + 1}, ${j + 1}`}
                    value={cell}
                    onChange={(e) =>
                      set((old) =>
                        old.map((r, ri) =>
                          r.map((c, cj) =>
                            ri === i && cj === j ? e.target.value : c,
                          ),
                        ),
                      )
                    }
                  />
                )),
              )}
            </div>
          </section>
        ))}
      </div>
      <div className="operation-row">
        <label>
          {t("operation")}
          <select value={op} onChange={(e) => setOp(e.target.value)}>
            {["+", "-", "×", "T", "det", "inv"].map((o) => (
              <option key={o} value={o}>
                {o === "T"
                  ? "Aᵀ"
                  : o === "det"
                    ? "det(A)"
                    : o === "inv"
                      ? "A⁻¹"
                      : `A ${o} B`}
              </option>
            ))}
          </select>
        </label>
        <button
          onClick={() => {
            setA(example(a.length).map((r) => r.map(String)));
            setB(identity(b.length).map((r) => r.map(String)));
          }}
        >
          {t("example")}
        </button>
        <button onClick={reset}>
          <RotateCcw size={16} />
          {t("reset")}
        </button>
      </div>
      <div className="matrix-result" aria-live="polite">
        <small>{t("result")}</small>
        {err ? (
          <p className="error">{t(err)}</p>
        ) : typeof res === "number" ? (
          <h2>{num(res)}</h2>
        ) : (
          <Equation block tex={matrixTex(res || [])} />
        )}
      </div>
      <p className="hint">↗ {t("matrixTry")}</p>
    </>
  );
}
function Waves() {
  const { t, num, data } = useApp();
  const [a, setA] = useState(1),
    [f, setF] = useState(1),
    [l, setL] = useState(2),
    [p, setP] = useState(0),
    [speed, setSpeed] = useState(1),
    [running, setRunning] = useState(
      () => !matchMedia("(prefers-reduced-motion: reduce)").matches,
    );
  useSnapshot("wave", { a, f, l, p, speed });
  const [revision, setRevision] = useState(0);
  const canvas = useRef<HTMLCanvasElement>(null),
    time = useRef(0);
  useEffect(() => {
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    const listener = () => {
      if (mq.matches) setRunning(false);
    };
    mq.addEventListener("change", listener);
    return () => mq.removeEventListener("change", listener);
  }, []);
  useEffect(() => {
    const c = canvas.current!,
      ctx = c.getContext("2d")!;
    let raf = 0,
      last = 0;
    const draw = () => {
      const w = c.clientWidth,
        h = c.clientHeight,
        dpr = Math.min(devicePixelRatio || 1, 2);
      if (c.width !== w * dpr || c.height !== h * dpr) {
        c.width = w * dpr;
        c.height = h * dpr;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = data.dark ? "#2a3c4b" : "#dfebed";
      ctx.lineWidth = 1;
      for (let i = 0; i <= 10; i++) {
        ctx.beginPath();
        ctx.moveTo((i * w) / 10, 0);
        ctx.lineTo((i * w) / 10, h);
        ctx.stroke();
      }
      for (let i = 0; i <= 6; i++) {
        ctx.beginPath();
        ctx.moveTo(0, (i * h) / 6);
        ctx.lineTo(w, (i * h) / 6);
        ctx.stroke();
      }
      ctx.strokeStyle = "#06b6d4";
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (let i = 0; i <= 600; i++) {
        const yy =
          h / 2 - (wave((i / 600) * 10, time.current, a, f, l, p) * h) / 7;
        i === 0 ? ctx.moveTo(0, yy) : ctx.lineTo((i / 600) * w, yy);
      }
      ctx.stroke();
      ctx.fillStyle = data.dark ? "#dbe7ee" : "#415969";
      ctx.font = "12px sans-serif";
      ctx.fillText("y (m)", 8, 18);
      ctx.fillText("x: 0 — 10 m", w - 100, h - 12);
      ctx.fillText("t = " + num(time.current) + " s", 8, h - 12);
    };
    const tick = (now: number) => {
      if (last) time.current += Math.min((now - last) / 1000, 0.1) * speed;
      last = now;
      draw();
      raf = requestAnimationFrame(tick);
    };
    const visibility = () => {
      cancelAnimationFrame(raf);
      last = 0;
      draw();
      if (running && !document.hidden) raf = requestAnimationFrame(tick);
    };
    const resize = new ResizeObserver(draw);
    resize.observe(c);
    document.addEventListener("visibilitychange", visibility);
    visibility();
    return () => {
      cancelAnimationFrame(raf);
      resize.disconnect();
      document.removeEventListener("visibilitychange", visibility);
    };
  }, [a, f, l, p, speed, running, data.dark, data.lang, revision]);
  const reset = () => {
    time.current = 0;
    setRevision((v) => v + 1);
    setA(1);
    setF(1);
    setL(2);
    setP(0);
    setSpeed(1);
    setRunning(false);
  };
  return (
    <>
      <div className="workspace">
        <aside className="controls">
          <Range
            label={`${t("amplitude")} A (m)`}
            value={a}
            min={0}
            max={3}
            onChange={setA}
          />
          <Range
            label={`${t("frequency")} f (Hz)`}
            value={f}
            min={0}
            max={3}
            onChange={setF}
          />
          <Range
            label={`${t("wavelength")} λ (m)`}
            value={l}
            min={0.5}
            max={5}
            onChange={setL}
          />
          <Range
            label={`${t("phase")} φ (rad)`}
            value={p}
            min={0}
            max={6.28}
            onChange={setP}
          />
          <Range
            label={t("playback") + " ×"}
            value={speed}
            min={0.25}
            max={2}
            step={0.25}
            onChange={setSpeed}
          />
          <div className="actions">
            <button className="primary" onClick={() => setRunning((v) => !v)}>
              {running ? <Pause size={16} /> : <Play size={16} />}
              {t(running ? "pause" : "run")}
            </button>
            <button onClick={reset} aria-label={t("reset")}>
              <RotateCcw size={16} />
            </button>
          </div>
        </aside>
        <div className="visual wave-visual">
          <Equation
            block
            tex={String.raw`y(x,t)=A\sin\left(2\pi\left(\frac{x}{\lambda}-ft\right)+\varphi\right)`}
          />
          <canvas
            ref={canvas}
            role="img"
            aria-label={`${t("wave")}; A=${num(a)} m; f=${num(f)} Hz; λ=${num(l)} m; φ=${num(p)} rad`}
          />
          <div className="readouts">
            <div>
              <small>{t("speed")} · v = fλ</small>
              <b>{num(f * l)} m/s</b>
            </div>
            <div>
              <small>y(0.5, 0)</small>
              <b>{num(wave(0.5, 0, a, f, l, p))} m</b>
            </div>
          </div>
          <small>{t("playbackNote")}</small>
        </div>
      </div>
      <p className="hint">↗ {t("waveTry")}</p>
    </>
  );
}
export default function Playground() {
  const { t } = useApp();
  const [params, setParams] = useSearchParams();
  const kinds = ["graph", "matrix", "wave", "surface", "interference"] as const;
  const requested = params.get("tab");
  const tab = kinds.find((k) => k === requested) || "graph";
  return (
    <div className="page">
      <p className="eyebrow">{t("lab")} / 02</p>
      <h1>{t("play")}</h1>
      <p className="lead">{t("playIntro")}</p>
      <div className="tabs" aria-label={t("play")}>
        {kinds.map((v, i) => (
          <button
            aria-pressed={tab === v}
            key={v}
            onClick={() => setParams({ tab: v })}
          >
            {["ƒ", "▦", "∿", "∂", "◎"][i]} {t(v)}
          </button>
        ))}
      </div>
      <section className="lab-panel">
        <h2>{t(tab)}</h2>
        <p>{t((tab + "Desc") as Key)}</p>
        {tab === "graph" ? (
          <Graph />
        ) : tab === "matrix" ? (
          <Matrices />
        ) : tab === "wave" ? (
          <Waves />
        ) : tab === "surface" ? (
          <Surface />
        ) : (
          <Interference />
        )}
      </section>
      <Link className="primary" to="/copilot?simulation=1">
        {t("ask")} →
      </Link>
    </div>
  );
}
