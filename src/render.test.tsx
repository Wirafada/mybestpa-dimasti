import React from "react";
import { test } from "node:test";
import assert from "node:assert/strict";
import { renderToString } from "react-dom/server";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { Provider } from "./state";
import {
  Dashboard,
  Catalog,
  Course,
  Profile,
  Account,
  Login,
} from "./learning";
import Playground from "./playground";
import Library from "./library";
import Copilot from "./copilot";
// Smoke render only: this does not emulate browser layout or run effects/Canvas.
Object.defineProperty(globalThis, "matchMedia", {
  value: () => ({ matches: true }),
  configurable: true,
});
test("all routes render without exceptions in ID, EN and Japanese", () => {
  for (const lang of ["id", "en", "ja"]) {
    Object.defineProperty(globalThis, "localStorage", {
      value: { getItem: () => JSON.stringify({ lang }) },
      configurable: true,
    });
    for (const [path, element] of [
      ["/dashboard", <Dashboard />],
      ["/courses", <Catalog />],
      ["/my-courses", <Catalog />],
      ["/course/calculus", <Course />],
      ["/course/critical", <Course />],
      ["/course/history", <Course />],
      ["/course/waves?module=superposition", <Course />],
      ["/profile", <Profile />],
      ["/account", <Account />],
      ["/login", <Login />],
      ["/library", <Library />],
      ["/read/sejarah", <Library />],
      ["/read/fungsi", <Library />],
      ["/copilot", <Copilot />],
      ...["graph", "matrix", "wave", "surface", "interference"].map((tab) => [
        "/playground?tab=" + tab,
        <Playground />,
      ]),
    ] as [string, React.ReactNode][]) {
      const html = renderToString(
        <Provider>
          <MemoryRouter initialEntries={[path]}>
            <Routes>
              <Route path="/course/:id" element={element} />
              <Route path="/read/:id" element={element} />
              <Route path="*" element={element} />
            </Routes>
          </MemoryRouter>
        </Provider>,
      );
      assert.ok(html.length > 150, path + " " + lang);
      assert.ok(!/>undefined</.test(html), path + " " + lang);
    }
  }
});
