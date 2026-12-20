"use client";
import AccountGate from "./account.jsx";
import React, { useState, useEffect } from "react";
import { LanguageProvider, Languages, useLocale } from "./locale.jsx";
import { seed, apply } from "../projects/domain.js";
import { Truck as Logo } from "lucide-react";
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
  a.download = "axle" + ".csv";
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
        const res = await fetch("/api/workspace", {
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

  const L = (en, es) => (lang === "es" ? es : en);
  const money = (n) =>
    new Intl.NumberFormat(lang === "es" ? "es-EC" : "en-US", {
      style: "currency",
      currency: "USD",
    }).format(n / 100);
  const [editing, edit] = useState(null),
    [query, search] = useState(""),
    [tab, select] = useState("all");
  const contains = (v) => v.toLowerCase().includes(query.toLowerCase().trim());
  async function remove(row) {
    if (
      confirm(L("Delete this record?", "¿Eliminar este registro?")) &&
      (await act({ type: "delete", id: row.id }))
    )
      edit(null);
  }
  function tools(row, canDelete = true) {
    return (
      <div className="tools">
        <button className="lite edit" onClick={() => edit(row)}>
          {L("Edit", "Editar")}
        </button>
        {canDelete && (
          <button className="danger" onClick={() => remove(row)}>
            {L("Delete", "Eliminar")}
          </button>
        )}
      </div>
    );
  }
  function submit(type, extra = {}, after = () => {}) {
    return async (e) => {
      e.preventDefault();
      const f = e.currentTarget,
        v = Object.fromEntries(new FormData(f));
      if (v.amount) v.amount = Math.round(Number(v.amount) * 100);
      if (await act({ ...v, ...extra, type })) {
        f.reset();
        after();
      }
    };
  }
  const entry = (
    <input
      aria-label={L("Description", "Descripción")}
      name="label"
      required
      maxLength={40}
      pattern=".*\S.*"
      defaultValue={editing?.label}
      placeholder={L("License plate or unit", "Placa o unidad")}
    />
  );
  const amount = (
    <input
      name="amount"
      aria-label={L("Amount in USD", "Monto en USD")}
      type="number"
      required
      min="0.01"
      max="10000"
      step=".01"
      placeholder="USD 0.00"
      defaultValue={editing?.amount / 100 || ""}
    />
  );
  const cancel = editing && (
    <button type="button" className="lite" onClick={() => edit(null)}>
      {L("Cancel", "Cancelar")}
    </button>
  );
  const editor = submit(
    editing ? "update" : "register",
    { id: editing?.id },
    () => edit(null),
  );
  const find = (
    <input
      type="search"
      aria-label={L("Search", "Buscar")}
      value={query}
      placeholder={L("Search…", "Buscar…")}
      onChange={(e) => search(e.target.value)}
    />
  );
  const empty = <p>{L("No records found", "Sin registros")}</p>;
  const brand = (
    <b className="brand">
      <Logo />
      Axle
    </b>
  );
  const nav = (
    <header>
      {brand}
      <a href="https://fernando-bravox.github.io/fernando-bravox/">
        {L("Portfolio", "Portafolio")} ↗
      </a>
      <Languages />
      <select
        aria-label={L("Workspace", "Espacio")}
        value={school}
        disabled={busy}
        onChange={(e) => setSchool(e.target.value)}
      >
        <option value="oak">Quito</option>
        <option value="bay">Orellana</option>
      </select>
    </header>
  );
  const status = (
    <div role="status">
      {t(busy ? "Syncing…" : msg)}
      {msg && msg !== "Saved successfully" && (
        <button onClick={() => act()}>{t("Refresh")}</button>
      )}
    </div>
  );
  if (!s)
    return (
      <>
        {nav}
        {status}
      </>
    );
  const csv = (rows) => (
    <button className="lite" onClick={() => exportCsv(rows)}>
      {t("Export CSV")} ↓
    </button>
  );
  const footer = (
    <footer>
      {L("Sample records", "Datos de ejemplo")} ·{" "}
      {offline
        ? L("Saved on this device", "Guardado en este dispositivo")
        : "PostgreSQL"}
    </footer>
  );
  const result = (u) => u.history[0]?.result || "Pending",
    checks = ["Brakes", "Tires", "Lights"];
  const units = s.units.filter(
    (u) => contains(t(u.label)) && (tab === "all" || result(u) === tab),
  );
  return (
    <>
      {nav}
      {status}
      <fieldset disabled={busy}>
        <section>
          <div>
            <small>{L("DISPATCH CONTROL", "CONTROL DE DESPACHO")}</small>
            <h1>{t("Fleet readiness")}</h1>
          </div>
          <div>
            <strong>
              {s.units.filter((u) => result(u) === "Ready").length} /{" "}
              {s.units.length}
            </strong>
            {t("Ready")}
          </div>
        </section>
        <form
          className="bar editor"
          key={editing?.id ?? "new"}
          onSubmit={editor}
        >
          {entry}
          <button>
            {editing ? L("Save", "Guardar") : "+ " + t("Register")}
          </button>
          {cancel}
          {find}
          <select
            value={tab}
            aria-label={t("Status")}
            onChange={(e) => select(e.target.value)}
          >
            <option value="all">{L("All", "Todos")}</option>
            {["Ready", "Pending", "Hold"].map((x) => (
              <option key={x} value={x}>
                {t(x)}
              </option>
            ))}
          </select>
          {csv([
            [t("Vehicle"), t("Status"), ...checks.map(t)],
            ...units.flatMap((u) =>
              u.history.length
                ? u.history.map((h) => [
                    u.label,
                    t(h.result),
                    ...h.checks.map((x) => (x ? t("Yes") : "No")),
                  ])
                : [[u.label, t("Pending"), "", "", ""]],
            ),
          ])}
        </form>
        <p>
          {t(
            "Check each passing item. Any unchecked item places the vehicle on hold.",
          )}
        </p>
        <div className="grid">
          {!units.length && empty}
          {units.map((u) => (
            <article key={u.id}>
              <div className="bar">
                <Logo />
                <em className={result(u)}>{t(result(u))}</em>
              </div>
              <h2>{t(u.label)}</h2>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const f = e.currentTarget;
                  act({
                    type: "inspect",
                    id: u.id,
                    checks: checks.map((c) => new FormData(f).has(c)),
                  }).then((ok) => ok && f.reset());
                }}
              >
                {checks.map((c) => (
                  <label key={c}>
                    <input name={c} type="checkbox" />
                    {t(c)}
                  </label>
                ))}
                <button>{t("Save inspection")}</button>
              </form>
              <details>
                <summary>
                  {t("Inspection history")} · {u.history.length}
                </summary>
                {u.history.map((h, i) => (
                  <p key={i}>
                    {t(h.result)} ·{" "}
                    {h.checks.every(Boolean)
                      ? t("All checks passed")
                      : checks
                          .filter((_, j) => !h.checks[j])
                          .map(t)
                          .join(", ")}
                  </p>
                ))}
              </details>
              {tools(u, !u.history.length)}
            </article>
          ))}
        </div>
      </fieldset>
      {footer}
    </>
  );
}
export default function Page(props) {
  return (
    <LanguageProvider>
      {props.offline ? <Screen {...props} /> : <AccountGate><Screen {...props} /></AccountGate>}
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
    </main>
  );
}
