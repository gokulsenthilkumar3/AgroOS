"use client";

import { useMemo, useState } from "react";
import { Bell, Bookmark, Check, Clock3, TrendingDown, TrendingUp, X } from "lucide-react";
import { mandiPrices, news } from "@/lib/data";
import { usePersistentState } from "@/lib/client-storage";

const categories = ["All", "Market", "Weather", "Policy", "Finance", "Technology", "Practice", "Operations"];

export function NewsWorkspace() {
  const [category, setCategory] = useState("All");
  const [selected, setSelected] = useState<(typeof news)[number] | null>(null);
  const [manageAlerts, setManageAlerts] = useState(false);
  const [saved, setSaved] = usePersistentState<string[]>("news:saved", []);
  const [alerts, setAlerts] = usePersistentState<string[]>("news:alerts", ["Weather", "Policy"]);
  const [message, setMessage] = useState("");

  const visible = useMemo(
    () => news.filter((item) => category === "All" || item.category === category || item.tag === category),
    [category],
  );

  function toggleSaved(id: string, title: string) {
    const exists = saved.includes(id);
    setSaved((current) => exists ? current.filter((item) => item !== id) : [...current, id]);
    setMessage(exists ? `${title} removed from saved news.` : `${title} saved for later.`);
  }

  function toggleAlert(item: string) {
    setAlerts((current) => current.includes(item) ? current.filter((value) => value !== item) : [...current, item]);
  }

  return (
    <>
      <header className="page-header">
        <div>
          <p className="eyebrow">Agricultural intelligence</p>
          <h1>News &amp; advisories</h1>
          <p className="muted">Curated demo briefings, sandbox market prices, and regional alert preferences.</p>
        </div>
        <button className="button secondary" type="button" onClick={() => setManageAlerts(true)}>
          <Bell size={16} /> Manage alerts {alerts.length > 0 && `· ${alerts.length}`}
        </button>
      </header>
      <p className="feedback" aria-live="polite">{message}</p>

      <section className="panel" style={{ marginBottom: 18 }}>
        <div className="section-heading">
          <div>
            <p className="eyebrow">Sandbox feed · not live</p>
            <h2>Mandi price snapshot</h2>
            <p className="muted"><Clock3 size={14} aria-hidden="true" /> Demo provider · sample captured 14 Sep, 08:00 IST</p>
          </div>
          <a href="/dashboard/market">Open price workspace →</a>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(170px, 1fr))", gap: 10 }}>
          {mandiPrices.map((price) => (
            <article key={price.commodity} style={{ padding: 14, background: "var(--surface-1)", border: "1px solid var(--border)", borderRadius: "var(--r-lg)" }}>
              <strong>{price.commodity}</strong>
              <p className="muted">{price.market}</p>
              <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}><strong>₹{price.price}</strong><span>{price.unit}</span></div>
              <span className={price.change > 0 ? "healthy-text" : price.change < 0 ? "warning-text" : "muted"}>
                {price.change > 0 ? <TrendingUp size={14} aria-hidden="true" /> : price.change < 0 ? <TrendingDown size={14} aria-hidden="true" /> : null}
                {price.change > 0 ? ` +₹${price.change}` : price.change < 0 ? ` ₹${price.change}` : " No change"}
              </span>
            </article>
          ))}
        </div>
      </section>

      <div className="category-pills" style={{ padding: "0 0 18px" }} aria-label="Filter news by category">
        {categories.map((item) => <button key={item} type="button" className={category === item ? "active" : ""} aria-pressed={category === item} onClick={() => setCategory(item)}>{item}</button>)}
      </div>

      {visible.length === 0 ? (
        <section className="panel records-empty"><strong>No published briefings in this category</strong><span>Choose another category or check again later.</span><button className="button secondary" type="button" onClick={() => setCategory("All")}>Show all</button></section>
      ) : (
        <div className="news-grid">
          {visible.map((item) => {
            const isSaved = saved.includes(item.id);
            return (
              <article key={item.id} className="panel news-card" style={{ margin: 0 }}>
                <div style={{ display: "flex", gap: 8, alignItems: "center", justifyContent: "space-between" }}>
                  <span className="pill">{item.tag}</span>
                  <button className="icon-button" type="button" aria-label={`${isSaved ? "Remove" : "Save"} ${item.title}`} aria-pressed={isSaved} onClick={() => toggleSaved(item.id, item.title)}><Bookmark size={17} fill={isSaved ? "currentColor" : "none"} /></button>
                </div>
                <h2>{item.title}</h2>
                <p>{item.summary}</p>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: "auto", gap: 12 }}>
                  <span className="muted">{item.source} · {item.time} · Demo content</span>
                  <button className="inline-action" type="button" onClick={() => setSelected(item)}>Read briefing →</button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {selected && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelected(null); }}>
          <article className="modal-card" role="dialog" aria-modal="true" aria-labelledby="brief-title">
            <div className="section-heading">
              <div><p className="eyebrow">{selected.category} · Demo briefing</p><h2 id="brief-title">{selected.title}</h2></div>
              <button className="icon-button" type="button" aria-label="Close briefing" onClick={() => setSelected(null)}><X size={18} /></button>
            </div>
            <p>{selected.summary}</p>
            <p>This curated sandbox item demonstrates the full reading experience. Confirm the source and publication date before making operational, chemical, medical, or financial decisions.</p>
            <aside className="alert-banner info" role="note"><strong>Source transparency</strong><span>{selected.source} · {selected.time} · Seeded demo content, not a live feed</span></aside>
            <button className="button secondary" type="button" onClick={() => toggleSaved(selected.id, selected.title)}><Bookmark size={16} fill={saved.includes(selected.id) ? "currentColor" : "none"} /> {saved.includes(selected.id) ? "Saved" : "Save for later"}</button>
          </article>
        </div>
      )}

      {manageAlerts && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setManageAlerts(false); }}>
          <section className="modal-card" role="dialog" aria-modal="true" aria-labelledby="alert-settings-title">
            <div className="section-heading"><div><p className="eyebrow">Regional signals</p><h2 id="alert-settings-title">News alert preferences</h2></div><button className="icon-button" type="button" aria-label="Close alert settings" onClick={() => setManageAlerts(false)}><X size={18} /></button></div>
            <p className="muted">Choose the curated categories AgroOS should highlight. Preferences are saved on this device.</p>
            <div style={{ display: "grid", gap: 10 }}>
              {categories.slice(1).map((item) => <label className="settings-row" key={item}><span>{item}</span><input type="checkbox" checked={alerts.includes(item)} onChange={() => toggleAlert(item)} /></label>)}
            </div>
            <button className="button primary" type="button" onClick={() => { setManageAlerts(false); setMessage(`${alerts.length} news alert ${alerts.length === 1 ? "category" : "categories"} saved.`); }}><Check size={16} /> Save alerts</button>
          </section>
        </div>
      )}
    </>
  );
}
