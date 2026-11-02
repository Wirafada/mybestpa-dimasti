import { useEffect, useRef, useState } from "react";
import { useApp } from "./state";
export function Recorder({ onReady }: { onReady: (blob: Blob) => void }) {
  const { t } = useApp();
  const [active, setActive] = useState(false),
    [pending, setPending] = useState(false),
    [error, setError] = useState(false),
    [seconds, setSeconds] = useState(0);
  const recorder = useRef<MediaRecorder | null>(null),
    stream = useRef<MediaStream | null>(null),
    timer = useRef<ReturnType<typeof setInterval> | null>(null),
    live = useRef(true),
    generation = useRef(0),
    callback = useRef(onReady);
  callback.current = onReady;
  const stop = () => {
    if (recorder.current?.state === "recording") recorder.current.stop();
    stream.current?.getTracks().forEach((t) => t.stop());
    if (timer.current) clearInterval(timer.current);
    timer.current = null;
  };
  useEffect(() => {
    live.current = true;
    return () => {
      live.current = false;
      generation.current++;
      stop();
    };
  }, []);
  const start = async () => {
    if (pending || active) return;
    setError(false);
    setPending(true);
    const id = ++generation.current;
    try {
      if (
        !navigator.mediaDevices?.getUserMedia ||
        !globalThis.MediaRecorder ||
        !window.isSecureContext
      )
        throw Error();
      const s = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!live.current || id !== generation.current) {
        s.getTracks().forEach((t) => t.stop());
        return;
      }
      stream.current = s;
      const mime = ["audio/webm;codecs=opus", "audio/mp4", "audio/webm"].find(
        (v) => MediaRecorder.isTypeSupported(v),
      );
      const rec = new MediaRecorder(s, mime ? { mimeType: mime } : {});
      recorder.current = rec;
      const chunks: Blob[] = [];
      let size = 0;
      rec.ondataavailable = (e) => {
        if (e.data.size) {
          chunks.push(e.data);
          size += e.data.size;
          if (size > 5 * 1024 * 1024) stop();
        }
      };
      rec.onerror = () => {
        stop();
        if (live.current) {
          setError(true);
          setActive(false);
        }
      };
      rec.onstop = () => {
        s.getTracks().forEach((t) => t.stop());
        if (timer.current) clearInterval(timer.current);
        timer.current = null;
        if (live.current && id === generation.current) {
          setActive(false);
          if (size > 5 * 1024 * 1024) setError(true);
          else if (chunks.length)
            callback.current(new Blob(chunks, { type: rec.mimeType }));
        }
      };
      rec.start(500);
      setSeconds(0);
      setActive(true);
      const began = Date.now();
      timer.current = setInterval(() => {
        const elapsed = Math.floor((Date.now() - began) / 1000);
        if (live.current) setSeconds(elapsed);
        if (elapsed >= 60) stop();
      }, 250);
    } catch {
      stream.current?.getTracks().forEach((t) => t.stop());
      if (live.current) setError(true);
    } finally {
      if (live.current) setPending(false);
    }
  };
  return (
    <div className="recorder">
      <button
        type="button"
        disabled={pending}
        aria-pressed={active}
        onClick={active ? stop : start}
      >
        {t(active ? "stop" : "record")}
      </button>
      {pending && <span role="status">{t("waitingMic")}</span>}
      {active && (
        <span role="status">
          ● {t("recording")} · {seconds}s
        </span>
      )}
      {error && <p role="alert">{t("micError")}</p>}
    </div>
  );
}
export function Speak({ text }: { text: string }) {
  const { t, data } = useApp();
  const [active, setActive] = useState(false),
    [error, setError] = useState<"voiceMissing" | "speechUnavailable" | "">("");
  const live = useRef(true);
  useEffect(() => {
    live.current = true;
    globalThis.speechSynthesis?.getVoices();
    return () => {
      live.current = false;
      globalThis.speechSynthesis?.cancel();
    };
  }, []);
  const speak = () => {
    setError("");
    if (!globalThis.speechSynthesis || !globalThis.SpeechSynthesisUtterance) {
      setError("speechUnavailable");
      return;
    }
    if (active) {
      speechSynthesis.cancel();
      setActive(false);
      return;
    }
    const voice = speechSynthesis
      .getVoices()
      .find((v) => v.lang.toLowerCase().startsWith(data.lang));
    if (!voice) {
      setError("voiceMissing");
      return;
    }
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text.slice(0, 6000));
    u.voice = voice;
    u.lang = voice.lang;
    u.onend = () => {
      if (live.current) setActive(false);
    };
    u.onerror = () => {
      if (live.current) {
        setActive(false);
        setError("speechUnavailable");
      }
    };
    setActive(true);
    speechSynthesis.speak(u);
  };
  return (
    <div>
      <button type="button" onClick={speak}>
        {t(active ? "stop" : "speak")}
      </button>
      {error && <small role="status">{t(error)}</small>}
    </div>
  );
}
