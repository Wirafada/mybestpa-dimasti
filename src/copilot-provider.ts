import { experimentEquation } from "./experiment-format";
import { courses, local } from "./content";
import { books, copy } from "./books";
import { tr, type Lang } from "./i18n";
import { surface, interference, wave, expression, matrix } from "./math";
export type Context = {
  type: string;
  id: string;
  params?: Record<string, any>;
};
export type Action = "concept" | "summary" | "exercises" | "results";
export function getContextMaterial(ctx: Context, lang: Lang) {
  if (ctx.type === "book") {
    const b = books.find((b) => b.id === ctx.id);
    if (b) {
      const c = copy(b, lang);
      return {
        title: c.title,
        text: c.sections.map((s) => s.title + ": " + s.text).join("\n\n"),
        summary: c.desc,
        questions: c.sections.map((s) => s.title),
      };
    }
  }
  const [id, module] = ctx.id.split("/");
  const c = courses.find((c) => c.id === id) || courses[0],
    m = c.modules.find((m) => m.id === module) || c.modules[0];
  return {
    title: local(m.title, lang),
    text: local(m.body, lang),
    summary: local(c.goal, lang),
    questions: [local(m.question, lang)],
  };
}
export function captureExperiment(
  kind: string,
  params: Record<string, any>,
): Context {
  return {
    type: "simulation",
    id: kind,
    params: JSON.parse(JSON.stringify(params)),
  };
}
export function explainExperiment(ctx: Context, lang: Lang) {
  if (!ctx.params) return tr(lang, "noSimulation");
  try {
    const equations = experimentEquation(ctx.id, ctx.params);
    if (!equations.length) return tr(lang, "noSimulation");
    const note =
      ctx.id === "interference"
        ? tr(lang, "medium") + "\n" + tr(lang, "interferenceHint")
        : ctx.id === "wave"
          ? tr(lang, "playbackNote")
          : ctx.id === "surface"
            ? tr(lang, "surfaceDesc")
            : "";
    return equations.map((tex) => "$$" + tex + "$$").join("\n") + "\n" + note;
  } catch (e) {
    const msg = (e as Error).message;
    return tr(
      lang,
      ["singular", "size", "number"].includes(msg)
        ? (msg as "singular")
        : "expression",
    );
  }
}
export function localReply(action: Action, ctx: Context, lang: Lang): string {
  if (action === "results")
    return ctx.type === "simulation"
      ? explainExperiment(ctx, lang)
      : tr(lang, "noSimulation");
  if (ctx.type === "simulation") {
    if (action === "exercises")
      return ["id", "en", "ja"].indexOf(lang) === 0
        ? "1. Prediksi akibat menggandakan satu parameter.\n2. Uji prediksimu dan catat hasilnya.\n3. Jelaskan apa yang berubah dan yang tetap."
        : lang === "en"
          ? "1. Predict what doubling one parameter will do.\n2. Test your prediction and record the result.\n3. Explain what changes and what stays constant."
          : "1. 1つの値を2倍にするとどうなるか予想しましょう。\n2. 予想を試し、結果を記録しましょう。\n3. 変わることと変わらないことを説明しましょう。";
    return explainExperiment(ctx, lang);
  }
  const m = getContextMaterial(ctx, lang);
  if (action === "concept") return m.title + "\n\n" + m.text;
  if (action === "summary")
    return (
      m.title +
      "\n" +
      m.summary +
      "\n\n" +
      m.text
        .split(/(?<=[。.!?])\s*/u)
        .slice(0, 2)
        .join(" ")
    );
  if (action === "exercises")
    return lang === "id"
      ? `1. Apa gagasan utama “${m.title}”?\n2. Sebutkan satu bukti atau contoh dari materi, lalu jelaskan kaitannya.\n3. Apa batas model atau sudut pandang materi ini? Tulis satu pertanyaan untuk mengujinya.`
      : lang === "en"
        ? `1. What is the main idea of “${m.title}”?\n2. Identify one example or piece of evidence and explain its relevance.\n3. What limits does the model or viewpoint have? Write a question to test it.`
        : `1. 「${m.title}」の主な考えは何ですか。\n2. 教材の例や証拠を1つ選び、関連を説明しましょう。\n3. モデルや視点の限界は何ですか。確かめる問いを書きましょう。`;
  return tr(lang, "scope");
}
export function detectAction(q: string): Action | undefined {
  const s = q.trim().toLowerCase();
  const exact: Record<Action, string[]> = {
    concept: ["jelaskan konsep", "explain the concept", "概念を説明"],
    summary: [
      "rangkum modul",
      "summarise the module",
      "summarize the module",
      "単元を要約",
    ],
    exercises: ["buat tiga latihan", "give three exercises", "練習問題を3問"],
    results: [
      "jelaskan hasil eksperimen",
      "explain experiment results",
      "実験結果を説明",
    ],
  };
  return (Object.keys(exact) as Action[]).find((k) => exact[k].includes(s));
}
