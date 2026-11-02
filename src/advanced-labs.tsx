import { Equation } from "./equation";
import { useEffect, useRef, useState } from "react";
import { useApp, useSnapshot } from "./state";
import { surface, interference } from "./math";
export function Slider({
  label,
  value,
  min,
  max,
  step = 0.1,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (n: number) => void;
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
export function Surface() {
  const { t, num } = useApp();
  const [A, setA] = useState(1),
    [a, setA1] = useState(1),
    [b, setB] = useState(1),
    [x, setX] = useState(0),
    [y, setY] = useState(0),
    [rot, setRot] = useState(0.6),
    [tilt, setTilt] = useState(0.8),
    [zoom, setZoom] = useState(1),
    [grid, setGrid] = useState(true);
  const c = useRef<HTMLCanvasElement>(null),
    drag = useRef<number | null>(null);
  useSnapshot("surface", { A, a, b, x, y });
  const val = surface(x, y, A, a, b);
  useEffect(() => {
    const cv = c.current!,
      ctx = cv.getContext("2d")!;
    const draw = () => {
      const w = cv.clientWidth,
        h = cv.clientHeight,
        d = Math.min(devicePixelRatio || 1, 2);
      cv.width = w * d;
      cv.height = h * d;
      ctx.scale(d, d);
      ctx.fillStyle = "#0f1b3d";
      ctx.fillRect(0, 0, w, h);
      const project = (xx: number, yy: number, zz: number) => {
        const u = xx * Math.cos(rot) - yy * Math.sin(rot),
          v = xx * Math.sin(rot) + yy * Math.cos(rot);
        const scale = (Math.min(w, h) / 10) * zoom;
        return [
          w / 2 + u * scale,
          h * 0.52 + (v * Math.sin(tilt) - zz * Math.cos(tilt)) * scale,
        ];
      };
      const n = 32,
        limit = Math.PI;
      for (let i = 0; i < n; i++) {
        ctx.beginPath();
        for (let j = 0; j <= n; j++) {
          const xx = -limit + (2 * limit * i) / n,
            yy = -limit + (2 * limit * j) / n;
          const p = project(xx, yy, surface(xx, yy, A, a, b).z);
          j ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]);
        }
        ctx.strokeStyle = "#22d3ee";
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      if (grid)
        for (let j = 0; j < n; j++) {
          ctx.beginPath();
          for (let i = 0; i <= n; i++) {
            const xx = -limit + (2 * limit * i) / n,
              yy = -limit + (2 * limit * j) / n,
              p = project(xx, yy, surface(xx, yy, A, a, b).z);
            i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]);
          }
          ctx.strokeStyle = "#527ca2";
          ctx.stroke();
        }
      for (const [xx, yy, label] of [
        [3.6, 0, "x"],
        [0, 3.6, "y"],
      ] as const) {
        const p = project(xx, yy, 0),
          origin = project(0, 0, 0);
        ctx.strokeStyle = "#94a3b8";
        ctx.beginPath();
        ctx.moveTo(...(origin as [number, number]));
        ctx.lineTo(...(p as [number, number]));
        ctx.stroke();
        ctx.fillStyle = "#fff";
        ctx.fillText(label, p[0], p[1]);
      }
      const p = project(x, y, val.z);
      ctx.fillStyle = "#fbbf24";
      ctx.beginPath();
      ctx.arc(p[0], p[1], 5, 0, Math.PI * 2);
      ctx.fill();
    };
    const obs = new ResizeObserver(draw);
    obs.observe(cv);
    draw();
    return () => obs.disconnect();
  }, [A, a, b, x, y, rot, tilt, zoom, grid]);
  return (
    <>
      <div className="workspace">
        <aside className="controls">
          {[
            { label: "A", value: A, min: 0, max: 2, onChange: setA },
            { label: "a", value: a, min: 0.2, max: 3, onChange: setA1 },
            { label: "b", value: b, min: 0.2, max: 3, onChange: setB },
            { label: "x (rad)", value: x, min: -3.1, max: 3.1, onChange: setX },
            { label: "y (rad)", value: y, min: -3.1, max: 3.1, onChange: setY },
            {
              label: t("rotation"),
              value: rot,
              min: -3.14,
              max: 3.14,
              onChange: setRot,
            },
            {
              label: t("tilt"),
              value: tilt,
              min: 0.2,
              max: 1.4,
              onChange: setTilt,
            },
            {
              label: t("zoom"),
              value: zoom,
              min: 0.5,
              max: 1.5,
              onChange: setZoom,
            },
          ].map((p) => (
            <Slider key={p.label} {...p} />
          ))}
          <label className="check">
            <input
              type="checkbox"
              checked={grid}
              onChange={(e) => setGrid(e.target.checked)}
            />
            {t("grid")}
          </label>
          <button
            onClick={() => {
              setA(1);
              setA1(1);
              setB(1);
              setX(0);
              setY(0);
              setRot(0.6);
              setTilt(0.8);
              setZoom(1);
              setGrid(true);
            }}
          >
            {t("reset")}
          </button>
        </aside>
        <div className="visual">
          <Equation block tex={String.raw`f(x,y)=A\sin(ax)\cos(by)`} />
          <canvas
            ref={c}
            className="surface-canvas"
            role="img"
            aria-label={t("surfaceDesc")}
            onPointerDown={(e) => {
              drag.current = e.clientX;
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e) => {
              if (drag.current !== null) {
                const delta = (e.clientX - drag.current) * 0.01;
                setRot((r) => Math.max(-3.14, Math.min(3.14, r + delta)));
                drag.current = e.clientX;
              }
            }}
            onPointerUp={() => (drag.current = null)}
            onPointerCancel={() => (drag.current = null)}
          />
          <p>
            {t("point")}: ({num(x)}, {num(y)})
          </p>
          <div className="readouts">
            <div>
              <small>f(x,y)</small>
              <b>{num(val.z)}</b>
            </div>
            <div>
              <small>
                <Equation tex={String.raw`\frac{\partial f}{\partial x}`} />
              </small>
              <b>{num(val.dx)}</b>
            </div>
            <div>
              <small>
                <Equation tex={String.raw`\frac{\partial f}{\partial y}`} />
              </small>
              <b>{num(val.dy)}</b>
            </div>
          </div>
          <Equation
            block
            tex={String.raw`\frac{\partial f}{\partial x}=Aa\cos(ax)\cos(by)`}
          />
          <Equation
            block
            tex={String.raw`\frac{\partial f}{\partial y}=-Ab\sin(ax)\sin(by)`}
          />
        </div>
      </div>
    </>
  );
}
export function Interference() {
  const { t, num } = useApp();
  const [A, setA] = useState(1),
    [f, setF] = useState(1),
    [l, setL] = useState(2),
    [d, setD] = useState(4),
    [running, setRun] = useState(false),
    [revision, setRevision] = useState(0);
  const c = useRef<HTMLCanvasElement>(null),
    time = useRef(0);
  useSnapshot("interference", { A, f, l, d });
  useEffect(() => {
    const mq = matchMedia("(prefers-reduced-motion: reduce)"),
      fn = () => {
        if (mq.matches) setRun(false);
      };
    mq.addEventListener("change", fn);
    return () => mq.removeEventListener("change", fn);
  }, []);
  useEffect(() => {
    const cv = c.current!,
      ctx = cv.getContext("2d")!;
    let raf = 0,
      last = 0;
    const w = cv.clientWidth < 500 ? 120 : 180,
      h = Math.round(w * 0.65);
    cv.width = w;
    cv.height = h;
    const frame = ctx.createImageData(w, h);
    const draw = () => {
      for (let j = 0; j < h; j++)
        for (let i = 0; i < w; i++) {
          const u =
              interference(
                (i / w - 0.5) * 16,
                (j / h - 0.5) * 10,
                time.current,
                A,
                f,
                l,
                d,
              ) / 4,
            k = (j * w + i) * 4;
          frame.data[k] = 15 + Math.max(0, -u) * 200;
          frame.data[k + 1] = 27 + Math.max(0, u) * 200;
          frame.data[k + 2] = 61 + Math.abs(u) * 170;
          frame.data[k + 3] = 255;
        }
      ctx.putImageData(frame, 0, 0);
      ctx.fillStyle = "#fff";
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.arc((0.5 + (s * d) / 32) * w, h / 2, 2, 0, 2 * Math.PI);
        ctx.fill();
      }
      ctx.font = "8px sans-serif";
      ctx.fillText("t = " + time.current.toFixed(2) + " s", 5, 11);
    };
    const tick = (now: number) => {
      if (last) time.current += Math.min(0.05, (now - last) / 1000);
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
    document.addEventListener("visibilitychange", visibility);
    visibility();
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, [A, f, l, d, running, revision]);
  return (
    <>
      <div className="workspace">
        <aside className="controls">
          <Slider
            label={t("amplitude") + " A (m)"}
            value={A}
            min={0}
            max={2}
            onChange={setA}
          />
          <Slider
            label={t("frequency") + " f (Hz)"}
            value={f}
            min={0.2}
            max={3}
            onChange={setF}
          />
          <Slider
            label={t("wavelength") + " λ (m)"}
            value={l}
            min={0.5}
            max={5}
            onChange={setL}
          />
          <Slider
            label={t("distance")}
            value={d}
            min={0}
            max={8}
            onChange={setD}
          />
          <button className="primary" onClick={() => setRun((v) => !v)}>
            {t(running ? "pause" : "run")}
          </button>
          <button
            onClick={() => {
              time.current = 0;
              setRevision((v) => v + 1);
              setRun(false);
              setA(1);
              setF(1);
              setL(2);
              setD(4);
            }}
          >
            {t("reset")}
          </button>
        </aside>
        <div className="visual">
          <Equation
            block
            tex={String.raw`u=A\sin(kr_1-\omega t)+A\sin(kr_2-\omega t)`}
          />
          <canvas
            ref={c}
            className="ripple-canvas"
            role="img"
            aria-label={t("interferenceDesc")}
          />
          <div className="colour-key">
            −4 m <span /> 0 <span /> +4 m
          </div>
          <p>x ∈ [−8,8] m; y ∈ [−5,5] m</p>
          <div className="readouts">
            <div>
              <small>v = fλ</small>
              <b>{num(f * l)} m/s</b>
            </div>
            <div>
              <small>u(0,0,0)</small>
              <b>{num(interference(0, 0, 0, A, f, l, d))} m</b>
            </div>
          </div>
          <p>{t("medium")}</p>
        </div>
      </div>
      <p className="hint">{t("interferenceHint")}</p>
    </>
  );
}
