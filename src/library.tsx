import { RichText, Equation } from "./equation";
import { useState, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowUpRight, Search } from "lucide-react";
import { books, copy } from "./books";
import { useApp } from "./state";
export default function Library() {
  const { data, setData, t } = useApp();
  const { id } = useParams();
  const [q, setQ] = useState(""),
    [cat, setCat] = useState("all"),
    [font, setFont] = useState(19),
    [onlySaved, setOnlySaved] = useState(false);
  const book = books.find((b) => b.id === id);
  useEffect(() => {
    if (book) {
      setData((d) => ({
        ...d,
        last: book.id,
        context: { type: "book", id: book.id },
      }));
      const frame = requestAnimationFrame(() => {
        const el = document.getElementById("reading-body");
        const progress = data.progress[book.id] || 0;
        if (el && progress > 0 && progress < 100)
          window.scrollTo(
            0,
            Math.max(
              0,
              el.offsetTop + (el.offsetHeight * progress) / 100 - innerHeight,
            ),
          );
      });
      return () => cancelAnimationFrame(frame);
    }
  }, [id]);
  useEffect(() => {
    if (!book) return;
    const update = () => {
      const el = document.getElementById("reading-body");
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const value = Math.max(
        0,
        Math.min(
          99,
          Math.round(((innerHeight - rect.top) / rect.height) * 100),
        ),
      );
      setData((d) =>
        value > (d.progress[book.id] || 0)
          ? { ...d, progress: { ...d.progress, [book.id]: value } }
          : d,
      );
    };
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [id]);
  if (id && !book)
    return (
      <div className="page">
        <h1>{t("notfound")}</h1>
        <Link to="/library">{t("back")}</Link>
      </div>
    );
  if (book) {
    const c = copy(book, data.lang);
    return (
      <div className="reader page">
        <Link className="text-link" to="/library">
          ← {t("back")}
        </Link>
        <p className="eyebrow">
          {t(book.cat)} / {t("sample")}
        </p>
        <h1>{c.title}</h1>
        <p className="lead">{c.desc}</p>
        <div className="actions">
          <button
            aria-pressed={data.bookmarks.includes(book.id)}
            onClick={() =>
              setData((d) => ({
                ...d,
                bookmarks: d.bookmarks.includes(book.id)
                  ? d.bookmarks.filter((v) => v !== book.id)
                  : [...d.bookmarks, book.id],
              }))
            }
          >
            {t(data.bookmarks.includes(book.id) ? "unsave" : "bookmark")}
          </button>
          <Link className="text-link" to="/copilot">
            {t("ask")} →
          </Link>
        </div>
        <div className="reader-toolbar">
          <label>
            {t("font")}
            <input
              type="range"
              min={16}
              max={26}
              value={font}
              onChange={(e) => setFont(+e.target.value)}
            />
          </label>
          <span>
            {t("progress")} {data.progress[book.id] || 0}%
          </span>
          <progress max="100" value={data.progress[book.id] || 0} />
        </div>
        <div className="reader-layout">
          <aside>
            <h3>{t("toc")}</h3>
            {c.sections.map((s, i) => (
              <button
                key={i}
                className="toc-link"
                onClick={() =>
                  document.getElementById("section-" + i)?.scrollIntoView({
                    behavior: matchMedia("(prefers-reduced-motion: reduce)")
                      .matches
                      ? "instant"
                      : "smooth",
                  })
                }
              >
                {i + 1}. {s.title}
              </button>
            ))}
          </aside>
          <article id="reading-body" style={{ fontSize: font }}>
            {c.sections.map((s, i) => (
              <section id={"section-" + i} key={i}>
                <small>0{i + 1}</small>
                <h2>{s.title}</h2>
                <p>
                  <RichText text={s.text} curated />
                </p>
              </section>
            ))}
            <button
              className="primary"
              onClick={() =>
                setData((d) => ({
                  ...d,
                  progress: { ...d.progress, [book.id]: 100 },
                }))
              }
            >
              {t("done")} ✓
            </button>
          </article>
        </div>
      </div>
    );
  }
  const filtered = books.filter(
    (b) =>
      (!onlySaved || data.bookmarks.includes(b.id)) &&
      (cat === "all" || cat === b.cat) &&
      copy(b, data.lang)
        .title.toLocaleLowerCase()
        .includes(q.toLocaleLowerCase()),
  );
  return (
    <div className="page">
      <p className="eyebrow">{t("collection")} / 03</p>
      <h1>{t("library")}</h1>
      <p className="lead">{t("libraryIntro")}</p>
      <div className="library-filters">
        <label className="search">
          <Search size={18} />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t("search")}
            aria-label={t("search")}
          />
        </label>
        <div className="tabs">
          {(["all", "science", "human"] as const).map((v) => (
            <button key={v} aria-pressed={cat === v} onClick={() => setCat(v)}>
              {t(v)}
            </button>
          ))}
        </div>
      </div>
      <div className="actions">
        <button
          aria-pressed={onlySaved}
          onClick={() => setOnlySaved((v) => !v)}
        >
          {t("bookmarked")}
        </button>
      </div>
      <p className="subtle">{t("sample")}</p>
      <div className="book-grid">
        {filtered.map((b, i) => {
          const c = copy(b, data.lang);
          return (
            <Link key={b.id} to={"/read/" + b.id} className="book-card">
              <div className="cover-stage">
                <div
                  className="cover"
                  style={{
                    background: b.color,
                    color: ["bertanya", "argumen"].includes(b.id)
                      ? "#18312b"
                      : "#fff",
                  }}
                >
                  <small>MyBestPA / {t(b.cat).toUpperCase()}</small>
                  <h2>{c.title}</h2>
                  <span className="cover-symbol">{b.symbol}</span>
                  <small>
                    0{books.indexOf(b) + 1} — {t("book")}
                  </small>
                </div>
              </div>
              <div className="book-meta">
                <small>
                  {t(b.cat)} · 3 {t("minutes")}
                </small>
                <h3>
                  {c.title}
                  <ArrowUpRight size={18} />
                </h3>
                <p>{c.desc}</p>
                {data.progress[b.id] > 0 && (
                  <progress
                    max="100"
                    value={data.progress[b.id]}
                    aria-label={t("progress")}
                  />
                )}
              </div>
            </Link>
          );
        })}
      </div>
      {!filtered.length && <p role="status">{t("empty")}</p>}
      <section className="external-section">
        <h2>{t("external")}</h2>
        <p>{t("externalNote")}</p>
        <div className="feature-grid">
          {[
            ["OpenStax", "https://openstax.org/subjects"],
            ["Project Gutenberg", "https://www.gutenberg.org/"],
            ["Khan Academy", "https://www.khanacademy.org/"],
          ].map(([name, url]) => (
            <a
              key={name}
              className="panel"
              href={url}
              target="_blank"
              rel="noopener noreferrer"
            >
              <h3>{name} ↗</h3>
              <p>{new URL(url).hostname}</p>
            </a>
          ))}
        </div>
        <small>{t("sourceDate")}</small>
      </section>
    </div>
  );
}
