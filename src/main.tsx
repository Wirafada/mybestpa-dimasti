import "katex/dist/katex.min.css";
import { Avatar } from "./profile-photo";
import React, { Suspense, lazy, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  HashRouter,
  NavLink,
  Link,
  Routes,
  Route,
  useLocation,
} from "react-router-dom";
import {
  Sun,
  Moon,
  House,
  BookOpen,
  FlaskConical,
  Sparkles,
  UserRound,
  Folder,
  LogOut,
} from "lucide-react";
import { Provider, useApp } from "./state";
import { tr } from "./i18n";
const Dashboard = lazy(() =>
    import("./learning").then((m) => ({ default: m.Dashboard })),
  ),
  Catalog = lazy(() =>
    import("./learning").then((m) => ({ default: m.Catalog })),
  ),
  Course = lazy(() =>
    import("./learning").then((m) => ({ default: m.Course })),
  ),
  Profile = lazy(() =>
    import("./learning").then((m) => ({ default: m.Profile })),
  ),
  Account = lazy(() =>
    import("./learning").then((m) => ({ default: m.Account })),
  ),
  Login = lazy(() => import("./learning").then((m) => ({ default: m.Login })));
import { courses, local } from "./content";
import { books, copy } from "./books";
import "@fontsource/montserrat/latin-600.css";
import "./style.css";
import "./platform.css";
const Playground = lazy(() => import("./playground")),
  Library = lazy(() => import("./library")),
  Copilot = lazy(() => import("./copilot"));
function Brand() {
  return (
    <Link to="/" className="brand">
      <img src="assets/brand.svg" width="40" height="40" alt="" />
      MyBestPA
    </Link>
  );
}
function Landing() {
  const { t, data } = useApp();
  const hero = useRef<HTMLElement>(null);
  return (
    <>
      <section
        className="landing-hero"
        ref={hero}
        onPointerMove={(e) => {
          if (
            matchMedia(
              "(pointer:fine) and (prefers-reduced-motion: no-preference)",
            ).matches
          ) {
            const r = e.currentTarget.getBoundingClientRect();
            e.currentTarget.style.setProperty(
              "--glow-x",
              e.clientX - r.left + "px",
            );
            e.currentTarget.style.setProperty(
              "--glow-y",
              e.clientY - r.top + "px",
            );
          }
        }}
      >
        <div className="hero-glow" />
        <div className="hero-copy">
          <p className="eyebrow">MIPA + HUMANIORA / MYBESTPA</p>
          <h1>{t("landingTitle")}</h1>
          <p className="lead">{t("landingIntro")}</p>
          <div className="actions">
            <Link className="primary" to="/login">
              {t("enter")} ↗
            </Link>
            <Link className="hero-secondary" to="/playground">
              {t("play")} →
            </Link>
          </div>
          <p className="hero-caption">
            05 {t("modules")} · {books.length.toString().padStart(2, "0")}{" "}
            {t("book")} · ID / EN / 日本語
          </p>
        </div>
        <div className="editorial-books" aria-hidden="true">
          <div className="back-book">
            ∂<small>MIPA / 01</small>
          </div>
          <div className="front-book">
            <small>MyBestPA / HUMANIORA</small>
            <h2>{t("bookHero")}</h2>
            <b>?</b>
            <small>{t("bookSub")}</small>
          </div>
          <div className="formula-note">f(x, y) = sin(x)cos(y)</div>
        </div>
      </section>
      <section className="landing-section">
        <p className="eyebrow">{t("explore")}</p>
        <h2>{t("tagline")}</h2>
        <div className="feature-grid">
          {(
            [
              ["play", "playIntro", "/playground", "∂"],
              ["library", "libraryIntro", "/library", "▤"],
              ["copilot", "localCopilot", "/copilot", "✳"],
            ] as const
          ).map(([title, desc, url, mark]) => (
            <Link className="panel feature-small" key={title} to={url}>
              <span>{mark}</span>
              <h3>{t(title)}</h3>
              <p>{t(desc)}</p>
              <b>↗</b>
            </Link>
          ))}
        </div>
      </section>
      <section className="landing-section">
        <div className="section-title">
          <div>
            <p className="eyebrow">{t("selected")}</p>
            <h2>{t("courses")}</h2>
          </div>
          <Link className="text-link" to="/courses">
            {t("all")} →
          </Link>
        </div>
        <div className="landing-courses">
          {courses.map((c) => (
            <Link key={c.id} to={"/course/" + c.id}>
              <span>{c.symbol}</span>
              <div>
                <small>{t(c.cat)}</small>
                <h3>{local(c.title, data.lang)}</h3>
              </div>
              <b>↗</b>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
function Activity() {
  const location = useLocation(),
    { data, setData, t } = useApp();
  useEffect(() => {
    const path = location.pathname + location.search;
    window.scrollTo(0, 0);
    let label = "";
    if (location.pathname.startsWith("/course/")) {
      const c = courses.find((c) => location.pathname === "/course/" + c.id);
      label = c ? local(c.title, data.lang) : "";
    } else if (location.pathname.startsWith("/read/")) {
      const b = books.find((b) => location.pathname === "/read/" + b.id);
      label = b ? copy(b, data.lang).title : "";
    } else if (location.pathname === "/playground")
      label =
        t("play") +
        " · " +
        (new URLSearchParams(location.search).get("tab") || "graph");
    if (label)
      setData((d) =>
        d.history.at(-1)?.path === path
          ? d
          : {
              ...d,
              history: [...d.history, { label, path, at: Date.now() }].slice(
                -30,
              ),
            },
      );
  }, [location.pathname, location.search]);
  return null;
}
function App() {
  const { t, data, setData } = useApp();
  const loc = useLocation(),
    landing = loc.pathname === "/",
    login = loc.pathname === "/login";
  const nav = [
    ["/dashboard", "dashboard", House],
    ["/courses", "courses", BookOpen],
    ["/my-courses", "myCourses", Folder],
    ["/playground", "play", FlaskConical],
    ["/library", "library", BookOpen],
    ["/copilot", "copilot", Sparkles],
    ["/profile", "profile", UserRound],
  ] as const;
  return (
    <div className={landing || login ? "public-shell" : "app-shell"}>
      <Activity />
      <a className="skip-link" href="#main">
        {t("open")} {t("module")}
      </a>
      {!landing && !login && (
        <aside className="app-sidebar">
          <Brand />
          <small>{t("tagline")}</small>
          <nav aria-label={t("explore")}>
            {nav.map(([url, k, Icon]) => (
              <NavLink key={url} to={url}>
                <Icon size={18} />
                {t(k)}
              </NavLink>
            ))}
          </nav>
          <Link className="text-link" to="/account">
            {t("account")} →
          </Link>
          <Link className="text-link" to="/">
            <LogOut size={17} />
            {t("logout")}
          </Link>
          <small>{t("local")}</small>
        </aside>
      )}
      <header className="app-header">
        {landing || login ? (
          <Brand />
        ) : (
          <div className="mobile-brand">
            <Brand />
          </div>
        )}
        <span className="header-title">{t("tagline")}</span>
        <div className="header-tools">
          <select
            aria-label={t("language")}
            value={data.lang}
            onChange={(e) =>
              setData((d) => ({
                ...d,
                lang: e.target.value as "id" | "en" | "ja",
              }))
            }
          >
            <option value="id">ID</option>
            <option value="en">EN</option>
            <option value="ja">日本語</option>
          </select>
          <button
            className="theme"
            aria-label={t("theme")}
            onClick={() => setData((d) => ({ ...d, dark: !d.dark }))}
          >
            {data.dark ? <Sun size={20} /> : <Moon size={20} />}
          </button>
          {landing ? (
            <Link className="primary" to="/login">
              {t("enter")}
            </Link>
          ) : (
            <Link
              className="avatar-link"
              aria-label={t("profile")}
              to="/profile"
            >
              <Avatar />
            </Link>
          )}
        </div>
      </header>
      {!landing && !login && (
        <nav className="mobile-nav" aria-label={t("explore")}>
          {nav.map(([url, k, Icon]) => (
            <NavLink key={url} to={url}>
              <Icon size={17} />
              <span>{t(k)}</span>
            </NavLink>
          ))}
        </nav>
      )}
      <main id="main">
        <Suspense fallback={<p role="status">{t("loading")}</p>}>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<Login />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/courses" element={<Catalog />} />
            <Route path="/my-courses" element={<Catalog />} />
            <Route path="/course/:id" element={<Course />} />
            <Route path="/playground" element={<Playground />} />
            <Route path="/library" element={<Library />} />
            <Route path="/read/:id" element={<Library />} />
            <Route path="/copilot" element={<Copilot />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/account" element={<Account />} />
            <Route path="*" element={<Link to="/">{t("notfound")} →</Link>} />
          </Routes>
        </Suspense>
      </main>
      <footer>
        <div>
          <b>MyBestPA</b>
          <p>{t("tagline")}</p>
          <small>
            {t("demo")} · {t("local")}
          </small>
        </div>
        <Link to="/profile">{t("profile")} →</Link>
      </footer>
    </div>
  );
}
class Boundary extends React.Component<
  { children: React.ReactNode },
  { error: boolean }
> {
  state = { error: false };
  static getDerivedStateFromError() {
    return { error: true };
  }
  render() {
    return this.state.error ? (
      <div className="error">
        <p>{tr("id", "error")}</p>
        <button onClick={() => location.reload()}>{tr("id", "reload")}</button>
      </div>
    ) : (
      this.props.children
    );
  }
}
createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <Boundary>
      <Provider>
        <HashRouter>
          <App />
        </HashRouter>
      </Provider>
    </Boundary>
  </React.StrictMode>,
);
