"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { Check, Pencil, Plus, RefreshCw, Trash2, X } from "lucide-react";
import type { WorkspaceRecord } from "@/lib/record-repository";

type DomainField = { key: string; label: string; type?: "text" | "number" | "date" | "datetime-local"; placeholder?: string; required?: boolean };
type DomainForm = { singular: string; detailLabel: string; empty: string; fields: DomainField[] };

const domainForms: Record<string, DomainForm> = {
  crops: { singular: "crop batch", detailLabel: "Crop plan and field notes", empty: "Create a crop batch with variety, stage, area, and harvest timing.", fields: [{ key: "variety", label: "Variety", required: true }, { key: "growthStage", label: "Growth stage", required: true }, { key: "area", label: "Area and unit", placeholder: "2.5 acres" }, { key: "harvestDate", label: "Expected harvest", type: "date" }] },
  "cold-chain": { singular: "storage reservation", detailLabel: "Handling notes", empty: "Request a chamber window with commodity, capacity, and dates.", fields: [{ key: "commodity", label: "Commodity", required: true }, { key: "quantity", label: "Quantity and unit", placeholder: "1.5 MT", required: true }, { key: "chamber", label: "Preferred chamber" }, { key: "startsAt", label: "Intake date", type: "date", required: true }, { key: "endsAt", label: "Dispatch date", type: "date", required: true }] },
  marketplace: { singular: "catalogue item", detailLabel: "Product description", empty: "Add a product with category, INR price, and available stock.", fields: [{ key: "category", label: "Category", required: true }, { key: "price", label: "Price in INR", type: "number", required: true }, { key: "stock", label: "Available stock", required: true }] },
  cooperative: { singular: "procurement request", detailLabel: "Supplier and allocation notes", empty: "Create a procurement request and track member commitments.", fields: [{ key: "quantity", label: "Target quantity", required: true }, { key: "supplier", label: "Preferred supplier" }, { key: "closesOn", label: "Commitment closes", type: "date", required: true }] },
  eggs: { singular: "egg product or order", detailLabel: "Packing and fulfilment notes", empty: "Record product grade, quantity, and fulfilment timing.", fields: [{ key: "grade", label: "Egg grade", required: true }, { key: "quantity", label: "Quantity", type: "number", required: true }, { key: "fulfilmentDate", label: "Fulfilment date", type: "date" }] },
  telemetry: { singular: "sensor alert rule", detailLabel: "Response guidance", empty: "Create a device threshold and response owner.", fields: [{ key: "device", label: "Device", required: true }, { key: "metric", label: "Metric", required: true }, { key: "threshold", label: "Threshold", required: true }] },
  weather: { singular: "weather alert", detailLabel: "Recommended action", empty: "Create a regional trigger with a validity window.", fields: [{ key: "region", label: "Region", required: true }, { key: "trigger", label: "Trigger condition", required: true }, { key: "validUntil", label: "Valid until", type: "date" }] },
  finance: { singular: "ledger entry", detailLabel: "Financial note", empty: "Record an income or expense with amount and date.", fields: [{ key: "entryType", label: "Income or expense", required: true }, { key: "amount", label: "Amount in INR", type: "number", required: true }, { key: "occurredOn", label: "Transaction date", type: "date", required: true }] },
  analytics: { singular: "saved report", detailLabel: "Report purpose", empty: "Save a report scope and comparison period.", fields: [{ key: "scope", label: "Farm or unit scope", required: true }, { key: "period", label: "Reporting period", required: true }] },
  administration: { singular: "administrative change", detailLabel: "Change details", empty: "Record a guarded administrative action and its reason.", fields: [{ key: "reason", label: "Recorded reason", required: true }, { key: "approval", label: "Owner approval reference" }] },
};

const csrf = () => document.cookie.split("; ").find((value) => value.startsWith("agroos_csrf="))?.split("=")[1] ?? "";

export function ModuleRecords({ module, name }: { module: string; name: string }) {
  const definition = domainForms[module] ?? { singular: `${name.toLowerCase()} record`, detailLabel: "Operational details", empty: `Create the first ${name.toLowerCase()} record.`, fields: [{ key: "context", label: "Farm or unit context" }, { key: "dueDate", label: "Due date", type: "date" as const }] };
  const [items, setItems] = useState<WorkspaceRecord[]>([]);
  const [editing, setEditing] = useState<WorkspaceRecord | null>(null);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const draftKey = `agroos:draft:${module}`;

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/v1/records?module=${module}`, { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(data?.detail ?? "Could not load records.");
      setItems(data.items ?? []);
      setMessage("");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not load records.");
    } finally {
      setLoading(false);
    }
  }, [module]);

  useEffect(() => { void load(); }, [load]);

  function openCreate() {
    setEditing(null);
    setOpen(true);
    if (sessionStorage.getItem(draftKey)) setMessage("Recovered your unsaved draft.");
  }

  function preserveDraft(form: HTMLFormElement) {
    if (editing) return;
    sessionStorage.setItem(draftKey, JSON.stringify(Object.fromEntries(new FormData(form).entries())));
  }

  function draftValue(key: string) {
    if (editing) return undefined;
    try { return JSON.parse(sessionStorage.getItem(draftKey) ?? "{}")[key] as string | undefined; } catch { return undefined; }
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const metadata = Object.fromEntries(definition.fields.map((field) => [field.key, String(form.get(field.key) ?? "").trim()]).filter(([, value]) => value));
    const body = { module, title: String(form.get("title")), detail: String(form.get("detail")), status: String(form.get("status")), metadata };
    const response = await fetch(editing ? `/api/v1/records/${editing.id}` : "/api/v1/records", {
      method: editing ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json", "X-CSRF-Token": csrf(), ...(editing ? { "If-Match": `"${editing.version}"` } : {}) },
      body: JSON.stringify(body),
    });
    const result = await response.json().catch(() => null);
    if (!response.ok) { setMessage(result?.detail ?? result?.error?.message ?? "Could not save this record."); return; }
    const item = result.item as WorkspaceRecord;
    setItems((current) => editing ? current.map((old) => old.id === item.id ? item : old) : [item, ...current]);
    sessionStorage.removeItem(draftKey);
    setEditing(null);
    setOpen(false);
    setMessage(`${item.title} saved.`);
  }

  async function remove(id: string) {
    if (!confirm("Archive this record? Its audit history will be retained.")) return;
    const response = await fetch(`/api/v1/records/${id}?module=${module}`, { method: "DELETE", headers: { "X-CSRF-Token": csrf() } });
    if (response.ok) { setItems((current) => current.filter((item) => item.id !== id)); setMessage("Record archived."); }
    else { const result = await response.json().catch(() => null); setMessage(result?.detail ?? "Could not archive this record."); }
  }

  return <section className="panel records-panel">
    <div className="section-heading"><div><p className="eyebrow">Operational workspace</p><h2>{name}</h2></div><button className="button primary" type="button" onClick={openCreate}><Plus size={16} /> Add {definition.singular}</button></div>
    <p className="feedback" aria-live="polite">{message}</p>
    {loading ? <div className="records-empty" aria-busy="true"><strong>Loading {name.toLowerCase()}…</strong><span>Fetching the latest tenant-scoped records.</span></div> : message && items.length === 0 ? <div className="records-empty"><strong>Records unavailable</strong><span>{message}</span><button className="button secondary" type="button" onClick={() => void load()}><RefreshCw size={16} /> Try again</button></div> : items.length === 0 ? <div className="records-empty"><strong>No {name.toLowerCase()} yet</strong><span>{definition.empty}</span><button className="button secondary" type="button" onClick={openCreate}>Create first record</button></div> : <div className="records-table">{items.map((item) => <article key={item.id}><span className={`record-status ${item.status.toLowerCase()}`}>{item.status.replace("_", " ")}</span><div><strong>{item.title}</strong><small>{item.detail || Object.values(item.metadata ?? {}).filter(Boolean).join(" · ") || "No additional details"}</small></div><time>{new Date(item.updatedAt).toLocaleDateString("en-IN")}</time><button type="button" aria-label={`Edit ${item.title}`} onClick={() => { setEditing(item); setOpen(true); }}><Pencil size={16} /></button><button type="button" aria-label={`Archive ${item.title}`} onClick={() => void remove(item.id)}><Trash2 size={16} /></button></article>)}</div>}
    {open && <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setOpen(false); }}><form className="modal-card" role="dialog" aria-modal="true" aria-labelledby="record-form-title" onSubmit={save} onChange={(event) => preserveDraft(event.currentTarget)}><div className="section-heading"><div><p className="eyebrow">{name}</p><h2 id="record-form-title">{editing ? `Edit ${definition.singular}` : `New ${definition.singular}`}</h2></div><button className="icon-button" type="button" aria-label="Close" onClick={() => setOpen(false)}><X size={18} /></button></div><label>Title<input name="title" defaultValue={editing?.title ?? draftValue("title")} required maxLength={100} autoFocus placeholder={`Name this ${definition.singular}`} /></label>{definition.fields.map((field) => <label key={field.key}>{field.label}<input name={field.key} type={field.type ?? "text"} defaultValue={editing?.metadata?.[field.key] ?? draftValue(field.key)} required={field.required} maxLength={200} placeholder={field.placeholder} /></label>)}<label>{definition.detailLabel}<textarea name="detail" defaultValue={editing?.detail ?? draftValue("detail")} maxLength={500} /></label><label>Status<select name="status" defaultValue={editing?.status ?? draftValue("status") ?? "ACTIVE"}><option value="PLANNED">Planned</option><option value="ACTIVE">Active</option><option value="COMPLETED">Completed</option></select></label><button className="button primary" type="submit"><Check size={16} /> Save {definition.singular}</button></form></div>}
  </section>;
}
