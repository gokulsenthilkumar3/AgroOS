"use client";

import { useMemo, useState } from "react";
import { ArrowRight, Bookmark, BookOpen, Check, Download, Search, X } from "lucide-react";
import { farmingTechniques } from "@/lib/data";
import { usePersistentState } from "@/lib/client-storage";

const categories = ["All techniques", "Controlled", "Organic", "Water-saving", "High-value", "Specialised"] as const;

type Category = (typeof categories)[number];
type Technique = (typeof farmingTechniques)[number];

const categoryMembers: Record<Exclude<Category, "All techniques">, string[]> = {
  Controlled: ["hydro", "aqua", "vertical", "greenhouse"],
  Organic: ["organic", "polyculture"],
  "Water-saving": ["hydro", "aqua", "drip", "greenhouse"],
  "High-value": ["vertical", "apiculture", "aquaculture"],
  Specialised: ["apiculture", "aquaculture", "aqua"],
};

function isInCategory(technique: Technique, category: Category) {
  return category === "All techniques" || categoryMembers[category].includes(technique.id);
}

export function FarmingLibrary() {
  const [category, setCategory] = useState<Category>("All techniques");
  const [query, setQuery] = useState("");
  const [savedOnly, setSavedOnly] = useState(false);
  const [selected, setSelected] = useState<Technique | null>(null);
  const [saved, setSaved] = usePersistentState<string[]>("techniques:saved", []);
  const [offline, setOffline] = usePersistentState<string[]>("techniques:offline", []);
  const [playbook, setPlaybook] = usePersistentState<string[]>("techniques:playbook", []);
  const [progress, setProgress] = usePersistentState<Record<string, number>>("techniques:progress", {});
  const [message, setMessage] = useState("");

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase();
    return farmingTechniques.filter((technique) => {
      const searchable = [technique.name, technique.tagline, technique.summary, ...technique.tags, ...technique.crops]
        .join(" ")
        .toLowerCase();
      return isInCategory(technique, category) && (!savedOnly || saved.includes(technique.id)) && (!term || searchable.includes(term));
    });
  }, [category, query, saved, savedOnly]);

  function toggleStored(
    id: string,
    values: string[],
    update: React.Dispatch<React.SetStateAction<string[]>>,
    addedMessage: string,
    removedMessage: string,
  ) {
    const exists = values.includes(id);
    update((current) => (exists ? current.filter((item) => item !== id) : [...current, id]));
    setMessage(exists ? removedMessage : addedMessage);
  }

  function advanceGuide(id: string) {
    setProgress((current) => ({ ...current, [id]: Math.min(100, (current[id] ?? 0) + 25) }));
    setMessage((progress[id] ?? 0) >= 75 ? "Guide completed. Nice work." : "Reading progress saved on this device.");
  }

  return (
    <>
      <header className="page-header">
        <div>
          <p className="eyebrow">Knowledge library</p>
          <h1>Farming techniques</h1>
          <p className="muted">Practical protocols for field, protected, and specialised farming. Demo guides are available offline.</p>
        </div>
        <button
          className="button secondary"
          type="button"
          aria-pressed={savedOnly}
          onClick={() => {
            setSavedOnly((value) => !value);
            setMessage(savedOnly ? "Showing the complete library." : saved.length ? "Showing your saved guides." : "You have not saved a guide yet.");
          }}
        >
          <Bookmark size={16} fill={savedOnly ? "currentColor" : "none"} /> {savedOnly ? "Show all guides" : `Saved guides · ${saved.length}`}
        </button>
      </header>

      <div className="template-summary" style={{ marginBottom: 24 }}>
        <div><strong>{farmingTechniques.length}</strong><span>Demo guides</span></div>
        <div><strong>{saved.length}</strong><span>Saved by you</span></div>
        <div><strong>{playbook.length}</strong><span>In farm playbook</span></div>
        <div><strong>{offline.length}</strong><span>Ready offline</span></div>
      </div>

      <section className="panel" aria-label="Filter technique guides" style={{ marginBottom: 20 }}>
        <label style={{ display: "grid", gap: 8 }}>
          <span>Search guides, crops, or farming methods</span>
          <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <Search size={18} aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Try greenhouse, coconut, or water-saving"
              style={{ width: "100%" }}
            />
          </span>
        </label>
        <div className="category-pills" style={{ padding: "16px 0 0" }} aria-label="Guide categories">
          {categories.map((item) => (
            <button key={item} type="button" className={category === item ? "active" : ""} aria-pressed={category === item} onClick={() => setCategory(item)}>
              {item}
            </button>
          ))}
        </div>
      </section>

      <p className="feedback" aria-live="polite">{message}</p>

      {visible.length === 0 ? (
        <section className="panel records-empty">
          <strong>No matching guides</strong>
          <span>Try another crop or clear the selected category.</span>
          <button className="button secondary" type="button" onClick={() => { setQuery(""); setCategory("All techniques"); setSavedOnly(false); }}>Clear filters</button>
        </section>
      ) : (
        <div className="template-grid">
          {visible.map((technique) => {
            const completed = progress[technique.id] ?? 0;
            const isSaved = saved.includes(technique.id);
            return (
              <article key={technique.id} className="template-card">
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
                  <span className="template-icon" aria-hidden="true">{technique.icon}</span>
                  <button
                    type="button"
                    className="icon-button"
                    aria-label={`${isSaved ? "Remove" : "Save"} ${technique.name}`}
                    aria-pressed={isSaved}
                    onClick={() => toggleStored(technique.id, saved, setSaved, `${technique.name} saved.`, `${technique.name} removed from saved guides.`)}
                  >
                    <Bookmark size={18} fill={isSaved ? "currentColor" : "none"} />
                  </button>
                </div>
                <h2>{technique.name}</h2>
                <p className="muted">{technique.tagline}</p>
                <div className="tag-row">{technique.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
                <dl style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10 }}>
                  <div><dt>Difficulty</dt><dd>{technique.difficulty}</dd></div>
                  <div><dt>Water</dt><dd>{technique.water}</dd></div>
                  <div><dt>Yield</dt><dd>{technique.yield}</dd></div>
                </dl>
                <p>{technique.summary}</p>
                {completed > 0 && <div><div className="progress"><i style={{ width: `${completed}%` }} /></div><small>{completed}% read</small></div>}
                <footer style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
                  <span className="muted">{technique.crops.slice(0, 2).join(", ")}{technique.crops.length > 2 ? ` +${technique.crops.length - 2}` : ""}</span>
                  <button className="inline-action" type="button" onClick={() => setSelected(technique)}>Open guide <ArrowRight size={15} /></button>
                </footer>
              </article>
            );
          })}
        </div>
      )}

      {selected && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelected(null); }}>
          <section className="modal-card" role="dialog" aria-modal="true" aria-labelledby="guide-title">
            <div className="section-heading">
              <div><p className="eyebrow">{selected.tags[0]} guide</p><h2 id="guide-title">{selected.name}</h2></div>
              <button className="icon-button" type="button" aria-label="Close guide" onClick={() => setSelected(null)}><X size={18} /></button>
            </div>
            <p>{selected.summary}</p>
            <h3>Field checklist</h3>
            <ol style={{ display: "grid", gap: 10 }}>
              <li>Confirm the site, water source, and production target.</li>
              <li>Record a baseline test before adding inputs or livestock.</li>
              <li>Start a small trial and review observations every week.</li>
              <li>Record yield, costs, and the changes you will make next cycle.</li>
            </ol>
            <div className="progress" aria-label={`${progress[selected.id] ?? 0}% read`}><i style={{ width: `${progress[selected.id] ?? 0}%` }} /></div>
            <p className="muted">Reading progress: {progress[selected.id] ?? 0}%</p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
              <button className="button primary" type="button" onClick={() => advanceGuide(selected.id)} disabled={(progress[selected.id] ?? 0) === 100}>
                <Check size={16} /> {(progress[selected.id] ?? 0) === 100 ? "Guide completed" : "Mark section read"}
              </button>
              <button className="button secondary" type="button" aria-pressed={playbook.includes(selected.id)} onClick={() => toggleStored(selected.id, playbook, setPlaybook, "Added to your farm playbook.", "Removed from your farm playbook.")}>
                <BookOpen size={16} /> {playbook.includes(selected.id) ? "In playbook" : "Add to playbook"}
              </button>
              <button className="button secondary" type="button" aria-pressed={offline.includes(selected.id)} onClick={() => toggleStored(selected.id, offline, setOffline, "Guide cached for offline reading.", "Offline copy removed.")}>
                <Download size={16} /> {offline.includes(selected.id) ? "Available offline" : "Keep offline"}
              </button>
            </div>
          </section>
        </div>
      )}
    </>
  );
}
