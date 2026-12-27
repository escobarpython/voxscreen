"use client";
import { useState, useSyncExternalStore } from "react";
import {
  addProfile,
  clearSessions,
  computeBaseline,
  deleteSession,
  readActiveProfileId,
  readActiveProfileOnServer,
  readOnServer,
  readProfiles,
  readProfilesOnServer,
  readSessions,
  realSessionsForProfile,
  setActiveProfileId,
  subscribeProfiles,
  subscribeSessions,
} from "@/lib/history/sessions";
import { localeFor } from "@/lib/i18n";
import { useI18n } from "./I18nProvider";

export default function HistoryPanel() {
  const items = useSyncExternalStore(subscribeSessions, readSessions, readOnServer);
  const profiles = useSyncExternalStore(subscribeProfiles, readProfiles, readProfilesOnServer);
  const activeProfileId = useSyncExternalStore(subscribeProfiles, readActiveProfileId, readActiveProfileOnServer);
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState("");
  const { lang } = useI18n();

  const c = {
    pt: {
      title: "Acompanhamento longitudinal",
      empty: "As triagens reais deste participante aparecerão aqui. Amostras de demonstração não entram na linha de base.",
      clear: "Apagar tudo",
      confirmClear: "Deseja apagar todo o histórico salvo neste dispositivo?",
      sessions: "triagens reais",
      session: "triagem real",
      profile: "Participante (Cuidador / UBS)",
      self: "Próprio",
      addProfile: "+ Participante",
      placeholder: "Nome ou iniciais",
      save: "Adicionar",
      baseline: "Linha de base pessoal",
      shift: "Mudança relevante vs linha de base",
      demoTag: "Demo (fora da base)",
      micTag: "Microfone",
      del: "Remover sessão",
    },
    en: {
      title: "Longitudinal tracking",
      empty: "Real screenings for this participant will appear here. Demo samples are excluded from personal baseline.",
      clear: "Clear all",
      confirmClear: "Delete all saved history on this device?",
      sessions: "real screenings",
      session: "real screening",
      profile: "Participant (Caregiver / Clinic)",
      self: "Self",
      addProfile: "+ Participant",
      placeholder: "Name or initials",
      save: "Add",
      baseline: "Personal baseline",
      shift: "Notable shift vs baseline",
      demoTag: "Demo (excluded)",
      micTag: "Microphone",
      del: "Delete session",
    },
    es: {
      title: "Seguimiento longitudinal",
      empty: "Los cribados reales de este participante aparecerán aquí. Las muestras demo se excluyen de la línea base.",
      clear: "Borrar todo",
      confirmClear: "¿Deseas borrar todo el historial guardado en este dispositivo?",
      sessions: "cribados reales",
      session: "cribado real",
      profile: "Participante (Cuidador / Clínica)",
      self: "Propio",
      addProfile: "+ Participante",
      placeholder: "Nombre o iniciales",
      save: "Añadir",
      baseline: "Línea base personal",
      shift: "Cambio relevante vs línea base",
      demoTag: "Demo (excluida)",
      micTag: "Micrófono",
      del: "Eliminar sesión",
    },
  }[lang];

  const realItems = realSessionsForProfile(items, activeProfileId);
  const baseline = computeBaseline(items, activeProfileId);
  const values = realItems.slice(0, 12).reverse().map((x) => x.score);
  const min = Math.min(...values, 0);
  const max = Math.max(...values, 100);
  const points = values
    .map((v, i) => `${values.length < 2 ? 0 : (i * 160) / (values.length - 1)},${36 - ((v - min) / (max - min || 1)) * 30}`)
    .join(" ");

  const handleAddProfile = () => {
    if (!newName.trim()) return;
    addProfile(newName.trim());
    setNewName("");
    setAdding(false);
  };

  const handleClear = () => {
    if (typeof window !== "undefined" && window.confirm(c.confirmClear)) {
      clearSessions();
    }
  };

  return (
    <section>
      <div className="history-actions">
        <div>
          <h2 style={{ fontSize: 28, marginBottom: 4 }}>{c.title}</h2>
          <p>
            {realItems.length} {realItems.length === 1 ? c.session : c.sessions}
            {baseline.count > 0 && (
              <>
                {" · "}
                <strong>
                  {c.baseline}: {baseline.meanScore}/100
                </strong>
                {baseline.latestDelta !== null && (
                  <span className={baseline.significantShift ? "delta-alert" : "delta-neutral"}>
                    {" "}
                    ({baseline.latestDelta >= 0 ? "+" : ""}
                    {baseline.latestDelta})
                  </span>
                )}
              </>
            )}
          </p>
        </div>
        {items.length > 0 && (
          <button type="button" className="button outline" onClick={handleClear}>
            {c.clear}
          </button>
        )}
      </div>

      <div className="profile-bar">
        <label htmlFor="profile-select" className="eyebrow">
          {c.profile}
        </label>
        <div className="profile-controls">
          <select
            id="profile-select"
            className="profile-select"
            value={activeProfileId}
            onChange={(e) => setActiveProfileId(e.target.value)}
          >
            {profiles.map((p) => (
              <option key={p.id} value={p.id}>
                {p.id === "self" ? c.self : p.name}
              </option>
            ))}
          </select>
          {!adding ? (
            <button type="button" className="button quiet" onClick={() => setAdding(true)}>
              {c.addProfile}
            </button>
          ) : (
            <div className="profile-add-inline">
              <input
                type="text"
                value={newName}
                placeholder={c.placeholder}
                onChange={(e) => setNewName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleAddProfile();
                }}
              />
              <button type="button" className="button primary" onClick={handleAddProfile}>
                {c.save}
              </button>
            </div>
          )}
        </div>
      </div>

      {baseline.significantShift && (
        <p className="shift-banner" role="status">
          {c.shift}: {baseline.latestDelta && baseline.latestDelta > 0 ? "+" : ""}
          {baseline.latestDelta} pts
        </p>
      )}

      {realItems.length === 0 ? (
        <p className="body-copy">{c.empty}</p>
      ) : (
        <>
          {values.length >= 2 && (
            <svg className="spark" viewBox="0 0 160 40" role="img" aria-label={c.title}>
              <polyline
                points={points}
                fill="none"
                stroke="#177B5C"
                strokeWidth="3"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
            </svg>
          )}
          <ul className="history-list">
            {realItems.slice(0, 8).map((s) => (
              <li key={s.id}>
                <span>{new Date(s.date).toLocaleDateString(localeFor[lang])}</span>
                <span>
                  {c.micTag}
                  {typeof s.icuCount === "number" ? ` · ${s.icuCount}/12 ICUs` : ""}
                </span>
                <span className="history-item-right">
                  <strong>{s.score}/100</strong>
                  <button
                    type="button"
                    className="delete-session-btn"
                    aria-label={c.del}
                    onClick={() => deleteSession(s.id)}
                  >
                    ×
                  </button>
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
