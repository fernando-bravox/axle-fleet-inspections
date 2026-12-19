"use client";
import { LanguageProvider, Languages, useLocale } from "./locale.jsx";
import React, { useState, useEffect } from "react";
import { ArrowLeft, ArrowUpRight, ArrowDownLeft, Truck } from "lucide-react";
import { seed, apply } from "../projects/domain.js";
const config = [
  "Axle",
  "Fleet inspections",
  "Review safety checks and track which vehicles are ready.",
  Truck,
  "#ffda6e",
];
const formatAmount = (n, lang) =>
  new Intl.NumberFormat(lang === "es" ? "es-EC" : "en-US", {
    style: "currency",
    currency: "USD",
  }).format(n / 100);
const sum = (rows) => rows.reduce((t, b) => t + b.amount, 0);
const sample = "4101,3250\n4102,7500\n4104,1000";
function Art({ i }) {
  return (
    <svg className="art" viewBox="0 0 300 220" aria-hidden="true">
      {Array.from({ length: 24 }, (_, j) => {
        const t = j * 4;
        return (
          <g
            key={j}
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            transform="translate(150 110)"
          >
            {i === 0 ? (
              <ellipse
                rx="103"
                ry="47"
                transform={"rotate(" + j * 7.5 + ") translate(25 0)"}
              />
            ) : i === 1 ? (
              <rect
                x="-70"
                y="-65"
                width="140"
                height="130"
                rx="12"
                transform={
                  "translate(" +
                  (j * 3 - 34) +
                  " " +
                  (36 - j * 3) +
                  ") rotate(" +
                  (j * 2 - 24) +
                  ")"
                }
              />
            ) : i === 2 ? (
              <ellipse
                rx={100 - t * 0.65}
                ry="80"
                transform={"rotate(" + t + ") translate(0 " + (j - 11) + ")"}
              />
            ) : i === 3 ? (
              <path
                d={
                  "M-145 " +
                  (t - 60) +
                  " Q-70 -90 -42 " +
                  (t - 30) +
                  " T20 " +
                  (45 - t * 1.6) +
                  " T80 " +
                  (65 - t) +
                  " L145 " +
                  (t - 50)
                }
              />
            ) : (
              <polygon
                points="-95,-40 0,-88 95,-40 95,40 0,88 -95,40"
                transform={
                  "scale(" + (1 - j * 0.034) + ") rotate(" + j * 3 + ")"
                }
              />
            )}
          </g>
        );
      })}
    </svg>
  );
}
function Summary({ i, title, value, caption }) {
  const { t, lang } = useLocale();
  return (
    <div className="hero">
      <Art i={i} />
      <small>{t(title)}</small>
      <strong>{value}</strong>
      {t(caption)}
    </div>
  );
}
function Fleet({ s, send }) {
  const { t, lang } = useLocale();
  const [id, set] = useState(0),
    unit = s.units[id],
    checks = ["Brakes", "Lights", "Tires"];
  return (
    <div className="split">
      <div>
        <Summary
          i={4}
          title={t("CLEARED FOR DISPATCH")}
          value={
            s.units.filter((u) => u.history[0]?.result === "Ready").length +
            " / " +
            s.units.length
          }
          caption={t("Fleet readiness")}
        />
        <article>
          <form className="bar" onSubmit={send("register")}>
            <input
              name="label"
              required
              maxLength="40"
              placeholder={t("Vehicle ID")}
              aria-label={t("Vehicle ID")}
            />
            <button>{t("Register")}</button>
          </form>
          {s.units.map((u) => (
            <button
              className={"unit " + (id === u.id ? "on" : "")}
              key={u.id}
              onClick={() => set(u.id)}
            >
              {t(u.label)}
              <span>{t(u.history[0]?.result || "Pending")}</span>
            </button>
          ))}
        </article>
      </div>
      <article>
        <h3>
          {t(unit.label)} · {t("Inspection")}
        </h3>
        <p>
          {t(
            "Check each passing item. Any unchecked item places the vehicle on hold.",
          )}
        </p>
        <form key={id} onSubmit={send("inspect", { id })}>
          {checks.map((v, j) => (
            <label className="row" key={v}>
              <input type="checkbox" name={"check" + j} />
              {t(v)}
            </label>
          ))}
          <button>{t("Save inspection")}</button>
        </form>
        <h3>{t("Inspection history")}</h3>
        {unit.history.map((e, k) => (
          <div className="row" key={k}>
            {t(e.result)}{" "}
            <p>
              {checks
                .filter((_, j) => !e.checks[j])
                .map(t)
                .join(", ") || t("All checks passed")}
            </p>
          </div>
        ))}
        {!unit.history.length && <p>{t("No inspections yet")}</p>}
      </article>
    </div>
  );
}
function exportCsv(rows) {
  const cell = (x) => {
    let v = String(x);
    if (typeof x === "string" && /^\s*[=+@-]/.test(v)) v = "'" + v;
    return '"' + v.replaceAll('"', '""') + '"';
  };
  const blob = new Blob(
    ["\ufeff" + rows.map((row) => row.map(cell).join(",")).join("\r\n")],
    { type: "text/csv;charset=utf-8" },
  );
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = config[0] + ".csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
function Workspace({ i, school, setSchool, offline }) {
  const { t, lang } = useLocale();
  const [s, set] = useState(null),
    [busy, lock] = useState(false),
    [msg, note] = useState("");
  async function act(action) {
    lock(true);
    note("");
    try {
      const command = action && { ...action, version: s.version };
      let result;
      if (offline) {
        const key = "axle-fleet-inspections-" + school;
        const current = JSON.parse(localStorage.getItem(key)) || seed(school);
        result = command ? apply(current, command) : current;
        localStorage.setItem(key, JSON.stringify(result));
      } else {
        const res = await fetch("/api/demo", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ school, action: command }),
        });
        result = await res.json();
        if (!res.ok) throw Error(result.error);
      }
      set(result);
      if (action) note("Saved successfully");
      return true;
    } catch (e) {
      note(e.message);
      return false;
    } finally {
      lock(false);
    }
  }
  useEffect(() => {
    act();
  }, []);
  function send(type, extra = {}) {
    return async (event) => {
      event.preventDefault();
      const form = event.currentTarget,
        data = new FormData(form);
      const ok = await act({
        type,
        ...extra,
        label: data.get("label"),
        amount: Math.round(Number(data.get("amount")) * 100),
        credit: data.get("direction") === "Add credit",
        level: data.get("level"),
        text: data.get("text"),
        checks: [0, 1, 2].map((j) => data.has("check" + j)),
      });
      if (ok && type !== "match") form.reset();
    };
  }
  const [name, title, desc, Icon, color] = config,
    View = Fleet;
  return (
    <div style={{ "--accent": color }}>
      <header>
        <Languages />
        <a href="https://fernando-bravox.github.io/fernando-bravox/">
          <ArrowLeft /> {t("All projects")}
        </a>
        <select
          aria-label={t("Demo school")}
          disabled={busy}
          value={school}
          onChange={(e) => setSchool(e.target.value)}
        >
          <option value="oak">Oak Academy</option>
          <option value="bay">Bay School</option>
        </select>
      </header>
      <div className="heading">
        <h2>
          <Icon />
          {name}
        </h2>
        <small>{t(title).toUpperCase()}</small>
        {s && (
          <button
            className="secondary"
            onClick={() => {
              const rows = [
                ["Vehicle", "Status", "History"],
                ...s.units.map((u) => [
                  t(u.label),
                  t(u.history[0]?.result || "Pending"),
                  u.history.map((h) => t(h.result)).join(" / "),
                ]),
              ];
              rows[0] = rows[0].map(t);
              exportCsv(rows);
            }}
          >
            {t("Export CSV")}
          </button>
        )}
      </div>
      <div role="status">
        {t(busy ? "Syncing…" : msg || "Sandbox · fictional data")}
        {msg && msg !== "Saved successfully" && (
          <button onClick={() => act()}>{t("Refresh")}</button>
        )}
      </div>
      <fieldset disabled={busy}>
        {s && <View s={s} send={send} act={act} />}
      </fieldset>
    </div>
  );
}
export default function Page(props) {
  return (
    <LanguageProvider>
      <Screen {...props} />
    </LanguageProvider>
  );
}
function Screen({ offline = false }) {
  const { t, lang } = useLocale();
  const [school, setSchool] = useState("oak");
  return (
    <main>
      <Workspace
        key={school}
        school={school}
        setSchool={setSchool}
        offline={offline}
      />
      <footer>
        {t(
          offline ? "Offline demo · browser storage" : "API demo · PostgreSQL",
        )}
      </footer>
    </main>
  );
}
