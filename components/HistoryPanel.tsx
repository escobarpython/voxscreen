"use client";
import { useState, useSyncExternalStore } from "react";
import {
  addProfile,
  clearSessions,
  computeBaseline,
  deleteSession,
  exportSessionsCsv,
  exportSessionsJson,
  normalizeAlgorithmFamily,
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
import { RESULT } from "@/lib/copy";
import { localeFor } from "@/lib/i18n";
import { CURRENT_MODEL_VERSION } from "@/lib/scoring/model";
import { useI18n } from "./I18nProvider";
import Icon from "./Icon";

function triggerDownload(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export default function HistoryPanel({ hideBaseline = false }: { hideBaseline?: boolean } = {}) {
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
      baselineHint: "(mesmo idioma e motor)",
      shift: "Mudança relevante vs linha de base",
      micTag: "Microfone",
      acousticTag: "Somente acústico",
      exportJson: "Exportar JSON",
      exportCsv: "Exportar CSV",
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
      baselineHint: "(same language & engine)",
      shift: "Notable shift vs baseline",
      micTag: "Microphone",
      acousticTag: "Acoustic-only",
      exportJson: "Export JSON",
      exportCsv: "Export CSV",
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
      baselineHint: "(mismo idioma y motor)",
      shift: "Cambio relevante vs línea base",
      micTag: "Micrófono",
      acousticTag: "Solo acústico",
      exportJson: "Exportar JSON",
      exportCsv: "Exportar CSV",
      del: "Eliminar sesión",
    },
  }[lang];
  const level = RESULT[lang].gauge;

  const activeProfile = profiles.find((p) => p.id === activeProfileId);
  const profileLabel = activeProfileId === "self" ? c.self : (activeProfile?.name ?? c.self);
  const realItems = realSessionsForProfile(items, activeProfileId).filter((x) => x.band !== "inconclusive");
  const currentItems = realItems.filter(
    (x) =>
      x.mode !== "acoustic-only" &&
      !(x.mode === undefined && x.partial) &&
      normalizeAlgorithmFamily(x.algorithmVersion) === CURRENT_MODEL_VERSION
  );
  const latestItem = currentItems[0];
  const baseline = computeBaseline(currentItems, activeProfileId, undefined, undefined, {
    algorithmVersion: CURRENT_MODEL_VERSION,
  });
  const comparableItems = latestItem
    ? realItems.filter(
        (x) =>
          x.lang === latestItem.lang &&
          (x.mode ?? (x.partial ? "acoustic-only" : "full")) === (latestItem.mode ?? (latestItem.partial ? "acoustic-only" : "full")) &&
          normalizeAlgorithmFamily(x.algorithmVersion) === normalizeAlgorithmFamily(latestItem.algorithmVersion)
      )
    : [];
  const values = comparableItems.slice(0, 12).reverse().map((x) => x.score);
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

  const slug = profileLabel.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "participant";

  return (
    <section className="history-panel">
      <div className="history-actions">
        <div>
          <h2>{c.title}</h2>
          <p>
            {realItems.length} {realItems.length === 1 ? c.session : c.sessions}
            {!hideBaseline && baseline.count > 0 && (
              <>
                {" · "}
                <strong>
                  {c.baseline}: {baseline.meanScore} {level.of}
                </strong>{" "}
                <small>{c.baselineHint}</small>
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
        <div className="export-btns">
          {realItems.length > 0 && (
            <>
              <button
                type="button"
                className="button quiet compact"
                onClick={() =>
                  triggerDownload(
                    `voxscreen-${slug}.json`,
                    exportSessionsJson(realItems, profileLabel),
                    "application/json;charset=utf-8"
                  )
                }
              >
                {c.exportJson}
              </button>
              <button
                type="button"
                className="button quiet compact"
                onClick={() =>
                  triggerDownload(
                    `voxscreen-${slug}.csv`,
                    exportSessionsCsv(realItems, profileLabel),
                    "text/csv;charset=utf-8"
                  )
                }
              >
                {c.exportCsv}
              </button>
            </>
          )}
          {items.length > 0 && (
            <button type="button" className="button outline compact" onClick={handleClear}>
              {c.clear}
            </button>
          )}
        </div>
      </div>

      <div className="profile-bar">
        <label htmlFor="profile-select" className="field-label">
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
            <button type="button" className="button quiet compact" onClick={() => setAdding(true)}>
              {c.addProfile}
            </button>
          ) : (
            <div className="profile-add-inline">
              <input
                type="text"
                value={newName}
                placeholder={c.placeholder}
                aria-label={c.placeholder}
                onChange={(e) => setNewName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleAddProfile();
                }}
              />
              <button type="button" className="button primary compact" onClick={handleAddProfile}>
                {c.save}
              </button>
            </div>
          )}
        </div>
      </div>

      {!hideBaseline && baseline.significantShift && (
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
                stroke="var(--color-action)"
                strokeWidth="3"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
            </svg>
          )}
          <ul className="history-list">
            {realItems.slice(0, 8).map((s) => (
              <li key={s.id}>
                <span>
                  {new Date(s.date).toLocaleDateString(localeFor[lang])} · {s.lang.toUpperCase()}
                </span>
                <span>
                  {s.mode === "acoustic-only" ? c.acousticTag : c.micTag}
                  {typeof s.icuCount === "number" && s.mode !== "acoustic-only" ? ` · ${s.icuCount}/12 ICUs` : ""}
                </span>
                <span className="history-item-right">
                  <strong>
                    {level.level}: {s.score} {level.of}
                  </strong>
                  <button
                    type="button"
                    className="delete-session-btn"
                    aria-label={c.del}
                    onClick={() => deleteSession(s.id)}
                  >
                    <Icon name="close" size={18} />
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
