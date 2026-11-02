import { ProfilePhoto, OfficialPhoto } from "./profile-photo";
import { usePhoto } from "./photo-store";
import { RichText, Equation } from "./equation";
import { useEffect, useState } from "react";
import {
  Link,
  useParams,
  useLocation,
  useNavigate,
  useSearchParams,
} from "react-router-dom";
import { useApp, initial } from "./state";
import { courses, local } from "./content";
import { books, copy } from "./books";
export function CourseCard({
  course: c,
}: {
  course: (typeof courses)[number];
}) {
  const { data, t, setData } = useApp();
  const completed = c.modules.filter((m) =>
    data.completed.includes(c.id + "/" + m.id),
  ).length;
  return (
    <article className="course-card">
      <Link to={"/course/" + c.id}>
        <div className="course-cover" style={{ background: c.color }}>
          <small>MyBestPA / {t(c.cat)}</small>
          <h3>{local(c.title, data.lang)}</h3>
          <span>{c.symbol}</span>
        </div>
        <p>{local(c.goal, data.lang)}</p>
      </Link>
      <div className="course-bottom">
        <small>
          {completed}/{c.modules.length} {t("module")}
        </small>
        <button
          aria-pressed={data.saved.includes(c.id)}
          onClick={() =>
            setData((d) => ({
              ...d,
              saved: d.saved.includes(c.id)
                ? d.saved.filter((v) => v !== c.id)
                : [...d.saved, c.id],
            }))
          }
        >
          {t(data.saved.includes(c.id) ? "unsave" : "save")}
        </button>
      </div>
      <progress
        max={c.modules.length}
        value={completed}
        aria-label={t("modulesDone")}
      />
    </article>
  );
}
export function Catalog() {
  const { data, t } = useApp();
  const location = useLocation();
  const saved = location.pathname === "/my-courses";
  const [q, setQ] = useState(""),
    [cat, setCat] = useState("all");
  const list = courses.filter(
    (c) =>
      (!saved || data.saved.includes(c.id)) &&
      (cat === "all" || c.cat === cat) &&
      local(c.title, data.lang).toLowerCase().includes(q.toLowerCase()),
  );
  return (
    <div className="page">
      <p className="eyebrow">{t("selected")}</p>
      <h1>{t(saved ? "myCourses" : "courses")}</h1>
      <p className="lead">{t("courseCount")}</p>
      <div className="library-filters">
        <input
          aria-label={t("searchCourse")}
          placeholder={t("searchCourse")}
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <div className="tabs">
          {(["all", "science", "human"] as const).map((k) => (
            <button key={k} aria-pressed={cat === k} onClick={() => setCat(k)}>
              {t(k)}
            </button>
          ))}
        </div>
      </div>
      <div className="course-grid">
        {list.map((c) => (
          <CourseCard key={c.id} course={c} />
        ))}
      </div>
      {!list.length && <p>{t("noMatch")}</p>}
    </div>
  );
}
export function Course() {
  const { data, setData, t } = useApp();
  const { id } = useParams();
  const c = courses.find((c) => c.id === id);
  const [params, setParams] = useSearchParams();
  const index = Math.max(
    0,
    c?.modules.findIndex((m) => m.id === params.get("module")) ?? 0,
  );
  const [answer, setAnswer] = useState(""),
    [checked, setChecked] = useState(false);
  useEffect(() => {
    setAnswer("");
    setChecked(false);
  }, [id]);
  const m = c?.modules[index] || c?.modules[0];
  useEffect(() => {
    if (c && m)
      setData((d) => ({
        ...d,
        context: { type: "course", id: c.id + "/" + m.id },
      }));
  }, [c?.id, m?.id]);
  if (!c || !m) return <p>{t("notfound")}</p>;
  const key = c.id + "/" + m.id,
    done = data.completed.includes(key);
  return (
    <div className="page">
      <Link to="/courses" className="text-link">
        ← {t("backCourses")}
      </Link>
      <p className="eyebrow">{t(c.cat)}</p>
      <h1>{local(c.title, data.lang)}</h1>
      <p className="lead">{local(c.goal, data.lang)}</p>
      <div className="course-layout">
        <aside className="module-list">
          <h3>{t("module")}</h3>
          {c.modules.map((mod, i) => (
            <button
              key={mod.id}
              aria-pressed={i === index}
              onClick={() => {
                setParams({ module: mod.id });
                setAnswer("");
                setChecked(false);
              }}
            >
              {data.completed.includes(c.id + "/" + mod.id)
                ? "✓"
                : "0" + (i + 1)}{" "}
              · {local(mod.title, data.lang)}
            </button>
          ))}
        </aside>
        <article className="lesson">
          <p className="eyebrow">
            {t("module")} {index + 1}
          </p>
          <h2>{local(m.title, data.lang)}</h2>
          <p>
            <RichText text={local(m.body, data.lang)} curated />
          </p>
          {m.id === "surface" && (
            <>
              <Equation block tex={String.raw`f(x,y)=A\sin(ax)\cos(by)`} />
              <Equation
                block
                tex={String.raw`\frac{\partial f}{\partial x}=Aa\cos(ax)\cos(by)`}
              />
              <Equation
                block
                tex={String.raw`\frac{\partial f}{\partial y}=-Ab\sin(ax)\sin(by)`}
              />
            </>
          )}
          {m.lab && (
            <Link className="primary" to={"/playground?tab=" + m.lab}>
              {t("experiment")} →
            </Link>
          )}
          <section className="quiz">
            <h3>{t("quiz")}</h3>
            <label>
              <RichText text={local(m.question, data.lang)} curated />
              <input
                aria-label={t("answer")}
                inputMode="decimal"
                value={answer}
                maxLength={40}
                onChange={(e) => {
                  setAnswer(e.target.value);
                  setChecked(false);
                }}
              />
            </label>
            <button onClick={() => setChecked(true)}>{t("checkAnswer")}</button>
            {checked && (
              <p role="status">
                {t(answer.trim() === m.answer ? "correct" : "retry")}{" "}
                <RichText text={local(m.explanation, data.lang)} curated />
              </p>
            )}
          </section>
          <div className="actions">
            <button
              className="primary"
              onClick={() =>
                setData((d) => ({
                  ...d,
                  completed: done
                    ? d.completed.filter((v) => v !== key)
                    : [...d.completed, key],
                }))
              }
            >
              {t(done ? "undo" : "complete")}
            </button>
            <Link className="text-link" to="/copilot">
              {t("ask")} →
            </Link>
          </div>
        </article>
      </div>
    </div>
  );
}
export function Dashboard() {
  const { data, t } = useApp();
  const last = books.find((b) => b.id === data.last);
  const next = courses
    .flatMap((c) => c.modules.map((m) => ({ c, m })))
    .find((v) => !data.completed.includes(v.c.id + "/" + v.m.id));
  return (
    <div className="page">
      <p className="eyebrow">MyBestPA / {t("demo")}</p>
      <h1>
        {t("dashboard")}, {data.profile.name}.
      </h1>
      <p>{t("allLocal")}</p>
      <div className="dashboard-stats">
        {(
          [
            [data.completed.length, "modulesDone"],
            [Object.keys(data.experiments).length, "visited"],
            [Object.keys(data.progress).length, "book"],
          ] as const
        ).map(([n, k]) => (
          <div className="panel" key={k}>
            <b>{n}</b>
            <span>{t(k)}</span>
          </div>
        ))}
      </div>
      <section className="banner">
        <div>
          <p className="eyebrow">{t("startLearn")}</p>
          <h2>{next ? local(next.c.title, data.lang) : t("courses")}</h2>
          <p>{next ? local(next.c.goal, data.lang) : t("courseCount")}</p>
        </div>
        <Link
          className="primary"
          to={
            next ? "/course/" + next.c.id + "?module=" + next.m.id : "/courses"
          }
        >
          {t("open")} →
        </Link>
      </section>
      <div className="feature-grid">
        <Link className="panel feature-small" to="/playground">
          <span>∂ ∿</span>
          <h3>{t("play")}</h3>
          <p>{t("playIntro")}</p>
        </Link>
        <Link
          className="panel feature-small"
          to={last ? "/read/" + last.id : "/library"}
        >
          <span>▤</span>
          <h3>{t("bookmarked")}</h3>
          {books
            .filter((b) => data.bookmarks.includes(b.id))
            .map((b) => (
              <p key={b.id}>
                <Link to={"/read/" + b.id}>{copy(b, data.lang).title} →</Link>
              </p>
            ))}
          {!data.bookmarks.length && (
            <Link to="/library">{t("libraryIntro")} →</Link>
          )}
          <h3>{t("continue")}</h3>
          <p>{last ? copy(last, data.lang).title : t("libraryIntro")}</p>
        </Link>
        <Link className="panel feature-small" to="/copilot">
          <span>✳</span>
          <h3>{t("copilot")}</h3>
          <p>{t("localCopilot")}</p>
        </Link>
      </div>
      <h2>{t("myCourses")}</h2>
      <div className="course-grid">
        {courses
          .filter((c) => data.saved.includes(c.id))
          .map((c) => (
            <CourseCard key={c.id} course={c} />
          ))}
      </div>
      {!data.saved.length && <Link to="/courses">{t("courses")} →</Link>}
    </div>
  );
}
export function Profile() {
  const { data, setData, t } = useApp();
  const { savePhoto } = usePhoto();
  const [resetError, setResetError] = useState(false);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(data.profile.name),
    [bio, setBio] = useState(data.profile.bio),
    [interests, setInterests] = useState(data.profile.interests),
    [saved, setSaved] = useState(false);
  return (
    <div className="page">
      <p className="eyebrow">{t("allLocal")}</p>
      <Link className="text-link" to="/dashboard">
        ← {t("dashboard")}
      </Link>
      <h1>{t("profile")}</h1>
      <p>{t("demo")}</p>
      <div className="profile-layout">
        <section className="panel">
          <ProfilePhoto />
          <h2>{data.profile.name}</h2>
          <p>{data.profile.bio}</p>
          <p>{data.profile.interests}</p>
          <button
            type="button"
            aria-expanded={editing}
            onClick={() => setEditing((v) => !v)}
          >
            {t("edit")}
          </button>
          {editing && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setData((d) => ({
                  ...d,
                  profile: { name: name.trim() || "Bestie", bio, interests },
                }));
                setSaved(true);
                setEditing(false);
              }}
            >
              {(
                [
                  [t("name"), name, setName, 60],
                  [t("bio"), bio, setBio, 300],
                  [t("interests"), interests, setInterests, 120],
                ] as const
              ).map(([label, value, set, max]) => (
                <label key={label}>
                  {label}
                  <input
                    maxLength={max}
                    value={value}
                    onChange={(e) => {
                      set(e.target.value);
                      setSaved(false);
                    }}
                  />
                </label>
              ))}
              <button className="primary">{t("save")}</button>
              <button
                type="button"
                onClick={() => {
                  setName(data.profile.name);
                  setBio(data.profile.bio);
                  setInterests(data.profile.interests);
                  setEditing(false);
                }}
              >
                {t("cancel")}
              </button>
            </form>
          )}
          {saved && <p role="status">✓ {t("saved")}</p>}
          <Link className="text-link" to="/account">
            {t("account")} →
          </Link>
        </section>
        <section>
          <div className="dashboard-stats">
            <div className="panel">
              <b>{data.completed.length}</b>
              {t("modulesDone")}
            </div>
            <div className="panel">
              <b>{Object.keys(data.experiments).length}</b>
              {t("visited")}
            </div>
            <div className="panel">
              <b>{Object.keys(data.progress).length}</b>
              {t("book")}
            </div>
          </div>
          <h2>{t("history")}</h2>
          {data.history.length ? (
            data.history
              .slice()
              .reverse()
              .map((h, i) => (
                <Link key={i} className="activity" to={h.path}>
                  <span>{h.label}</span>
                  <small>
                    {new Intl.DateTimeFormat(data.lang, {
                      dateStyle: "medium",
                      timeStyle: "short",
                    }).format(h.at)}
                  </small>
                </Link>
              ))
          ) : (
            <p>{t("emptyHistory")}</p>
          )}
          <h3>{t("visited")}</h3>
          {(["graph", "matrix", "wave", "surface", "interference"] as const)
            .filter((k) => data.experiments[k])
            .map((k) => (
              <p key={k}>
                <Link to={"/playground?tab=" + k}>{t(k)} →</Link>
              </p>
            ))}
          {!Object.keys(data.experiments).length && (
            <Link to="/playground">{t("playIntro")} →</Link>
          )}
          <h3>{t("myCourses")}</h3>
          {!data.saved.length && !data.completed.length && (
            <Link to="/courses">{t("courseCount")} →</Link>
          )}
          {courses
            .filter(
              (c) =>
                data.saved.includes(c.id) ||
                c.modules.some((m) =>
                  data.completed.includes(c.id + "/" + m.id),
                ),
            )
            .map((c) => (
              <CourseCard key={c.id} course={c} />
            ))}
          <h3>{t("bookmarked")}</h3>
          {books
            .filter((b) => data.bookmarks.includes(b.id))
            .map((b) => (
              <p key={b.id}>
                <Link to={"/read/" + b.id}>{copy(b, data.lang).title} →</Link>
              </p>
            ))}
          {!data.bookmarks.length && (
            <Link to="/library">{t("libraryIntro")} →</Link>
          )}
          <h3>{t("continue")}</h3>
          {books
            .filter((b) => data.progress[b.id])
            .map((b) => (
              <p key={b.id}>
                <Link to={"/read/" + b.id}>
                  {copy(b, data.lang).title} · {data.progress[b.id]}%
                </Link>
              </p>
            ))}
        </section>
      </div>
      <section className="panel">
        <h3>{t("settings")}</h3>
        <label>
          {t("language")}
          <select
            value={data.lang}
            onChange={(e) =>
              setData((d) => ({ ...d, lang: e.target.value as typeof d.lang }))
            }
          >
            <option value="id">Bahasa Indonesia</option>
            <option value="en">English</option>
            <option value="ja">日本語</option>
          </select>
        </label>
        <button onClick={() => setData((d) => ({ ...d, dark: !d.dark }))}>
          {t("theme")}
        </button>
      </section>
      {resetError && <p role="alert">{t("storageError")}</p>}
      <button
        className="danger"
        onClick={async () => {
          if (confirm(t("confirm"))) {
            try {
              await savePhoto(null);
              localStorage.removeItem("mybestpa");
              setData(initial);
              setName("Bestie");
              setBio("");
              setInterests("");
              setSaved(false);
              setResetError(false);
            } catch {
              setResetError(true);
            }
          }
        }}
      >
        {t("clear")}
      </button>
    </div>
  );
}
export function Account() {
  const { t } = useApp();
  return (
    <div className="page">
      <h1>{t("account")}</h1>
      <p className="notice">{t("fiction")}</p>
      <div className="profile-layout">
        <section className="academic-card">
          <img src="assets/brand.svg" width="56" height="56" alt="MyBestPA" />
          <OfficialPhoto />
          <h2>{t("student")}</h2>
          <p>DEMO-2026-001</p>
          <p>MyBestPA Learning Campus</p>
          <small>{t("card")}</small>
        </section>
        <section className="panel">
          <h2>KRS · {t("demo")}</h2>
          <p>
            {t("science")} — 2 × {t("courses")}
          </p>
          <p>
            {t("human")} — 2 × {t("courses")}
          </p>
          <h3>{t("schedule")}</h3>
          <p>01 · 08.00–09.00 · {t("graph")}</p>
          <p>02 · 10.00–11.00 · {t("human")}</p>
          <Link className="primary" to="/courses">
            {t("courses")} →
          </Link>
        </section>
      </div>
    </div>
  );
}
export function Login() {
  const { t, data, setData } = useApp();
  const nav = useNavigate();
  const [name, setName] = useState(data.profile.name);
  return (
    <div className="login-page">
      <section className="banner">
        <div>
          <img src="assets/brand.svg" width="64" height="64" alt="" />
          <h1>MyBestPA</h1>
          <p>{t("tagline")}</p>
        </div>
      </section>
      <form
        className="panel"
        onSubmit={(e) => {
          e.preventDefault();
          setData((d) => ({
            ...d,
            profile: { ...d.profile, name: name.trim() || "Bestie" },
          }));
          nav("/dashboard");
        }}
      >
        <p className="eyebrow">{t("demo")}</p>
        <h2>{t("enter")}</h2>
        <p>{t("loginNote")}</p>
        <label>
          {t("name")}
          <input
            value={name}
            maxLength={60}
            onChange={(e) => setName(e.target.value)}
          />
        </label>
        <button className="primary">{t("enter")} →</button>
        <p className="subtle">{t("local")}</p>
      </form>
    </div>
  );
}
