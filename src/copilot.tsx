import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useApp } from "./state";
import { courses, local } from "./content";
import { books, copy } from "./books";
import {
  localReply,
  captureExperiment,
  detectAction,
  getContextMaterial,
  type Context,
  type Action,
} from "./copilot-provider";
import { RichText } from "./equation";
import { Avatar } from "./profile-photo";
import { extractDocument, excerpts, type Extracted } from "./documents-local";
import { compressImage } from "./image-utils";
import { Recorder, Speak } from "./audio-tools";
import { insertAt } from "./scientific";
const EquationEditor = lazy(() => import("./equation-editor"));
const CopilotVisual = lazy(() => import("./copilot-visual"));
type Attachment = {
  name: string;
  size: number;
  kind: "document" | "image" | "audio";
  url?: string;
  document?: Extracted;
  mime: string;
};
export default function Copilot() {
  const { data, setData, t } = useApp();
  const [params] = useSearchParams();
  const [ctx, setCtx] = useState<Context>(() =>
    params.has("simulation") &&
    data.activeExperiment &&
    data.experiments[data.activeExperiment]
      ? captureExperiment(
          data.activeExperiment,
          data.experiments[data.activeExperiment],
        )
      : data.context,
  );
  const [q, setQ] = useState(""),
    [editor, setEditor] = useState(false),
    [attachment, setAttachment] = useState<Attachment | null>(null),
    [status, setStatus] = useState<"readingFile" | "ready" | "failed" | "">(""),
    [fileError, setFileError] = useState(""),
    [visual, setVisual] = useState<Context | null>(null);
  const input = useRef<HTMLTextAreaElement>(null),
    picker = useRef<HTMLInputElement>(null),
    end = useRef<HTMLDivElement>(null),
    controller = useRef<AbortController | null>(null),
    generation = useRef(0),
    caret = useRef({ start: 0, end: 0 });
  useEffect(
    () => () => {
      generation.current++;
      controller.current?.abort();
    },
    [],
  );
  useEffect(
    () => () => {
      if (attachment?.url) URL.revokeObjectURL(attachment.url);
    },
    [attachment],
  );
  useEffect(() => {
    const el = input.current;
    if (el) {
      el.style.height = "auto";
      el.style.height = Math.min(180, Math.max(60, el.scrollHeight)) + "px";
    }
  }, [q]);
  useEffect(() => {
    end.current?.scrollIntoView({ block: "nearest" });
  }, [data.chat.length, visual]);
  const clearAttachment = () => {
    generation.current++;
    controller.current?.abort();
    setAttachment(null);
    setStatus("");
    setFileError("");
  };
  const choose = async (file?: File) => {
    if (!file) return;
    clearAttachment();
    const id = ++generation.current;
    const abort = new AbortController();
    controller.current = abort;
    setStatus("readingFile");
    try {
      let next: Attachment;
      if (["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
        const blob = await compressImage(file);
        if (id !== generation.current) return;
        next = {
          name: file.name,
          size: blob.size,
          kind: "image",
          url: URL.createObjectURL(blob),
          mime: blob.type,
        };
      } else {
        const document = await extractDocument(file, abort.signal);
        if (id !== generation.current) return;
        next = {
          name: file.name,
          size: file.size,
          kind: "document",
          document,
          mime: file.type || "text/plain",
        };
      }
      setAttachment(next);
      setStatus("ready");
    } catch (e) {
      if (id !== generation.current) return;
      setStatus("failed");
      const key = (e as Error).message;
      setFileError(
        ["photoError", "ocrRequired", "pdfPages", "textLimit"].includes(key)
          ? key
          : "fileError",
      );
    }
  };
  const capture = () => {
    if (data.activeExperiment && data.experiments[data.activeExperiment])
      setCtx(
        captureExperiment(
          data.activeExperiment,
          data.experiments[data.activeExperiment],
        ),
      );
  };
  const append = (question: string, reply: string) => {
    setData((d) => ({
      ...d,
      chat: [
        ...d.chat,
        { role: "user" as const, text: question.slice(0, 6000) },
        { role: "assistant" as const, text: reply.slice(0, 6000) },
      ].slice(-20),
    }));
  };
  const respond = (text: string, action?: Action) => {
    if (!text.trim() && !attachment) return;
    let result = action
      ? localReply(action, ctx, data.lang)
      : q.includes("$$")
        ? t("equationSent")
        : attachment
          ? t(
              attachment.kind === "image"
                ? "imageOnly"
                : attachment.kind === "audio"
                  ? "audioOnly"
                  : "docReceived",
            )
          : t("scope");
    append(text + (attachment ? "\n[" + attachment.name + "]" : ""), result);
    setVisual(
      action === "results" && ctx.type === "simulation"
        ? JSON.parse(JSON.stringify(ctx))
        : null,
    );
    setQ("");
  };
  const documentAction = (
    kind: "summaryAction" | "mainConcepts" | "studyQuestions",
  ) => {
    if (!attachment?.document) return;
    const lines = excerpts(
      attachment.document.pages,
      kind === "studyQuestions" ? 3 : 4,
    );
    const lead = t(kind === "summaryAction" ? "extractive" : kind);
    const body = lines
      .map(
        (line, i) =>
          `${i + 1}. ${kind === "studyQuestions" ? t("studyPrompt") + "\n" : ""}“${line.text}”\n${t("sourcePage")} ${line.page}`,
      )
      .join("\n\n");
    append(
      t(kind) + " · " + attachment.name,
      lead + "\n\n" + (body || t("ocrRequired")),
    );
    setVisual(null);
  };
  const insertEquation = (tex: string) => {
    const r = insertAt(
      q,
      caret.current.start,
      caret.current.end,
      "\n$$" + tex + "$$\n",
    );
    if (r.value.length > 4000) {
      setFileError("messageLimit");
      setStatus("failed");
      return;
    }
    setQ(r.value);
    setEditor(false);
    requestAnimationFrame(() => {
      input.current?.focus();
      input.current?.setSelectionRange(r.cursor, r.cursor);
    });
  };
  return (
    <div className="page">
      <p className="eyebrow">{t("demo")}</p>
      <h1>{t("copilot")}</h1>
      <p className="lead">{t("localCopilot")}</p>
      <div className="copilot-layout">
        <section className="panel chat">
          <div className="quick-actions">
            {(["concept", "summary", "exercises", "results"] as Action[]).map(
              (k) => (
                <button key={k} onClick={() => respond(t(k), k)}>
                  {t(k)}
                </button>
              ),
            )}
          </div>
          <div className="messages" role="log" aria-live="polite">
            {data.chat.length ? (
              data.chat.map((m, i) => (
                <div className={"message " + m.role} key={i}>
                  <small>
                    {m.role === "user" ? (
                      <>
                        <Avatar /> {data.profile.name}
                      </>
                    ) : (
                      t("copilot")
                    )}
                  </small>
                  <div className="message-body">
                    <RichText text={m.text} curated={m.role === "assistant"} />
                  </div>
                  {m.role === "assistant" && <Speak text={m.text} />}
                </div>
              ))
            ) : (
              <p className="subtle">{t("localCopilot")}</p>
            )}
            {visual && (
              <Suspense fallback={<p>{t("loading")}</p>}>
                <CopilotVisual ctx={visual} />
              </Suspense>
            )}
            <div ref={end} />
          </div>
          <div className="composer">
            <p className="subtle">{t("localFiles")}</p>
            <input
              ref={picker}
              type="file"
              accept=".txt,.pdf,image/png,image/jpeg,image/webp"
              hidden
              onChange={(e) => {
                void choose(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
            {status && (
              <p role="status">
                {t(status)}
                {fileError ? " · " + t(fileError as "fileError") : ""}
              </p>
            )}
            {attachment && (
              <section className="attachment">
                <div className="panel-heading">
                  <b>{attachment.name}</b>
                  <button type="button" onClick={clearAttachment}>
                    {t("remove")}
                  </button>
                </div>
                <small>
                  {new Intl.NumberFormat(data.lang, {
                    maximumFractionDigits: 1,
                  }).format(attachment.size / 1024)}{" "}
                  KB · {attachment.mime} · {t("ready")}
                </small>
                {attachment.kind === "image" && (
                  <>
                    <img src={attachment.url} alt={t("preview")} />
                    <p>{t("imageOnly")}</p>
                  </>
                )}
                {attachment.kind === "audio" && (
                  <>
                    <audio controls src={attachment.url} />
                    <p>{t("audioOnly")}</p>
                  </>
                )}
                {attachment.document && (
                  <>
                    <pre className="document-preview">
                      {attachment.document.pages
                        .map((p) => `[${t("sourcePage")} ${p.page}]\n${p.text}`)
                        .join("\n\n")
                        .slice(0, 2500)}
                    </pre>
                    <div className="quick-actions">
                      {(
                        [
                          "summaryAction",
                          "mainConcepts",
                          "studyQuestions",
                        ] as const
                      ).map((k) => (
                        <button
                          key={k}
                          type="button"
                          onClick={() => documentAction(k)}
                        >
                          {t(k)}
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </section>
            )}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                respond(q, detectAction(q));
              }}
            >
              <label className="sr-only" htmlFor="copilot-input">
                {t("question")}
              </label>
              <textarea
                id="copilot-input"
                ref={input}
                placeholder={t("question")}
                value={q}
                maxLength={4000}
                onSelect={(e) => {
                  caret.current = {
                    start: e.currentTarget.selectionStart,
                    end: e.currentTarget.selectionEnd,
                  };
                }}
                onChange={(e) => setQ(e.target.value)}
              />
              <div className="composer-tools">
                <button
                  type="button"
                  disabled={status === "readingFile"}
                  onClick={() => picker.current?.click()}
                >
                  {t("attach")}
                </button>
                <button
                  type="button"
                  aria-expanded={editor}
                  onClick={() => setEditor((v) => !v)}
                >
                  {t("equationEditor")}
                </button>
                <button
                  className="primary"
                  disabled={
                    (!q.trim() && !attachment) || status === "readingFile"
                  }
                >
                  {t("send")}
                </button>
              </div>
            </form>
            <Recorder
              onReady={(blob) => {
                clearAttachment();
                setAttachment({
                  name: "audio",
                  size: blob.size,
                  kind: "audio",
                  url: URL.createObjectURL(blob),
                  mime: blob.type,
                });
                setStatus("ready");
              }}
            />
            <details>
              <summary>{t("fileLimits")}</summary>
              <p>{t("imageOnly")}</p>
              <p>{t("audioOnly")}</p>
            </details>
            {editor && (
              <Suspense fallback={<p>{t("loading")}</p>}>
                <EquationEditor
                  onInsert={insertEquation}
                  onClose={() => setEditor(false)}
                />
              </Suspense>
            )}
          </div>
          <button
            className="text-link"
            onClick={() => {
              setData((d) => ({ ...d, chat: [] }));
              setVisual(null);
              globalThis.speechSynthesis?.cancel();
            }}
          >
            {t("clearChat")}
          </button>
        </section>
        <aside className="panel">
          <h3>{t("context")}</h3>
          <label>
            {t("courses")} / {t("book")}
            <select
              value={
                ctx.type === "simulation"
                  ? "simulation"
                  : ctx.type + ":" + ctx.id
              }
              onChange={(e) => {
                const [type, id] = e.target.value.split(":");
                setCtx({ type, id });
              }}
            >
              <option value="simulation" disabled>
                {t("experiment")}
              </option>
              {courses.flatMap((c) =>
                c.modules.map((m) => (
                  <option
                    key={c.id + "/" + m.id}
                    value={"course:" + c.id + "/" + m.id}
                  >
                    {local(m.title, data.lang)}
                  </option>
                )),
              )}
              {books.map((b) => (
                <option key={b.id} value={"book:" + b.id}>
                  {copy(b, data.lang).title}
                </option>
              ))}
            </select>
          </label>
          <p>
            {ctx.type === "simulation"
              ? t(ctx.id as "graph")
              : getContextMaterial(ctx, data.lang).title}
          </p>
          <button onClick={capture} disabled={!data.activeExperiment}>
            {t("capture")}
          </button>
          {ctx.type === "simulation" && (
            <pre className="context-params">
              {JSON.stringify(ctx.params, null, 2)}
            </pre>
          )}
          {!data.activeExperiment && <p>{t("noSimulation")}</p>}
        </aside>
      </div>
    </div>
  );
}
