import { PhotoProvider } from "./photo-store";
import {
  createContext,
  useContext,
  useState,
  useEffect,
  type ReactNode,
} from "react";
import { tr, type Lang, type Key } from "./i18n";
export type Data = {
  lang: Lang;
  dark: boolean;
  progress: Record<string, number>;
  last: string;
  saved: string[];
  bookmarks: string[];
  completed: string[];
  profile: { name: string; bio: string; interests: string };
  experiments: Record<string, any>;
  activeExperiment: string;
  context: { type: string; id: string };
  history: { label: string; at: number; path: string }[];
  chat: { role: "user" | "assistant"; text: string }[];
};
export const initial: Data = {
  lang: "id",
  dark: false,
  progress: {},
  last: "",
  saved: [],
  bookmarks: [],
  completed: [],
  profile: { name: "Bestie", bio: "", interests: "" },
  experiments: {},
  activeExperiment: "",
  context: { type: "course", id: "calculus/derivative" },
  history: [],
  chat: [],
};
const strings = (v: unknown) =>
  Array.isArray(v) ? v.filter((x) => typeof x === "string").slice(0, 100) : [];
export function restore(raw: string | null): Data {
  try {
    const d = JSON.parse(raw || "null");
    if (!d || typeof d !== "object") return initial;
    const progress: Record<string, number> = {};
    if (d.progress && typeof d.progress === "object")
      for (const [k, v] of Object.entries(d.progress))
        if (typeof v === "number" && Number.isFinite(v))
          progress[k] = Math.max(0, Math.min(100, v));
    return {
      ...initial,
      lang: ["id", "en", "ja"].includes(d.lang) ? d.lang : "id",
      dark: d.dark === true,
      progress,
      last: typeof d.last === "string" ? d.last : "",
      saved: strings(d.saved),
      bookmarks: strings(d.bookmarks),
      completed: strings(d.completed),
      profile: {
        name:
          typeof d.profile?.name === "string"
            ? d.profile.name.slice(0, 60)
            : "Bestie",
        bio:
          typeof d.profile?.bio === "string" ? d.profile.bio.slice(0, 300) : "",
        interests:
          typeof d.profile?.interests === "string"
            ? d.profile.interests.slice(0, 120)
            : "",
      },
      experiments:
        d.experiments &&
        typeof d.experiments === "object" &&
        !Array.isArray(d.experiments)
          ? d.experiments
          : {},
      activeExperiment: [
        "graph",
        "matrix",
        "wave",
        "surface",
        "interference",
      ].includes(d.activeExperiment)
        ? d.activeExperiment
        : "",
      context:
        typeof d.context?.id === "string" &&
        ["course", "book"].includes(d.context.type)
          ? d.context
          : initial.context,
      history: Array.isArray(d.history)
        ? d.history
            .filter(
              (v: any) =>
                typeof v?.label === "string" &&
                typeof v?.at === "number" &&
                Number.isFinite(v.at) &&
                Math.abs(v.at) < 8.64e15 &&
                typeof v?.path === "string" &&
                v.path.startsWith("/"),
            )
            .slice(-30)
        : [],
      chat: Array.isArray(d.chat)
        ? d.chat
            .filter(
              (v: any) =>
                ["user", "assistant"].includes(v?.role) &&
                typeof v.text === "string",
            )
            .map((v: any) => ({ ...v, text: v.text.slice(0, 6000) }))
            .slice(-20)
        : [],
    };
  } catch {
    return initial;
  }
}
const Context = createContext<any>(null);
export function Provider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<Data>(() => {
    try {
      return restore(localStorage.getItem("mybestpa"));
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    document.documentElement.dataset.theme = data.dark ? "dark" : "light";
    document.documentElement.lang = data.lang;
    try {
      localStorage.setItem("mybestpa", JSON.stringify(data));
    } catch {}
  }, [data]);
  const t = (k: Key) => tr(data.lang, k);
  const num = (n: number) =>
    Number.isFinite(n)
      ? new Intl.NumberFormat(data.lang, { maximumFractionDigits: 4 }).format(n)
      : "—";
  return (
    <Context.Provider value={{ data, setData, t, num }}>
      <PhotoProvider>{children}</PhotoProvider>
    </Context.Provider>
  );
}
export const useApp = () =>
  useContext(Context) as {
    data: Data;
    setData: React.Dispatch<React.SetStateAction<Data>>;
    t: (k: Key) => string;
    num: (n: number) => string;
  };
export function useSnapshot(kind: string, values: Record<string, unknown>) {
  const { setData } = useApp();
  const encoded = JSON.stringify(values);
  useEffect(() => {
    setData((d) => ({
      ...d,
      activeExperiment: kind,
      experiments: { ...d.experiments, [kind]: JSON.parse(encoded) },
    }));
  }, [kind, encoded, setData]);
}
