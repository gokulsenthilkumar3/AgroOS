"use client";

import { FormEvent, useState } from "react";
import { Bell, Building2, Check, ShieldCheck, UserRound, X } from "lucide-react";
import { usePersistentState } from "@/lib/client-storage";

type ProfilePreferences = {
  displayName: string;
  email: string;
  language: string;
  timezone: string;
  units: "metric" | "imperial";
  criticalAlerts: boolean;
  dailyBrief: boolean;
  reducedMotion: boolean;
  highContrast: boolean;
  workspace: string;
};

type Panel = "organisation" | "roles" | "notifications" | null;

export function ProfileSettings({
  user,
  permissions,
}: {
  user: { name: string; email: string; role: string };
  permissions: readonly string[];
}) {
  const initial: ProfilePreferences = {
    displayName: user.name,
    email: user.email,
    language: "English (India)",
    timezone: "Asia/Kolkata",
    units: "metric",
    criticalAlerts: true,
    dailyBrief: true,
    reducedMotion: false,
    highContrast: false,
    workspace: "HydroGrow",
  };
  const [profile, setProfile] = usePersistentState("profile:preferences", initial);
  const [panel, setPanel] = useState<Panel>(null);
  const [message, setMessage] = useState("");

  function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = profile.displayName.trim();
    if (name.length < 2) {
      setMessage("Display name must contain at least two characters.");
      return;
    }
    setProfile((current) => ({ ...current, displayName: name }));
    setMessage("Profile and accessibility preferences saved on this device.");
  }

  const roleLabel = user.role === "MANAGER" ? "Farm manager" : user.role.toLowerCase().replaceAll("_", " ");

  return (
    <>
      <header className="page-header">
        <div>
          <p className="eyebrow">Settings</p>
          <h1>Profile &amp; workspace</h1>
          <p className="muted">Personal preferences, organisation context, access, and farm notifications.</p>
        </div>
      </header>
      <p className="feedback" aria-live="polite">{message}</p>

      <form className="settings-grid" onSubmit={saveProfile}>
        <article className="panel settings-card">
          <p className="eyebrow"><UserRound size={15} /> Your profile</p>
          <div className="profile-hero">
            <span className="profile-avatar" aria-hidden="true">{profile.displayName.split(" ").map((part) => part[0]).slice(0, 2).join("").toUpperCase()}</span>
            <div><h2>{profile.displayName}</h2><p>{profile.email}</p><span className="pill">{roleLabel}</span></div>
          </div>
          <label>Display name<input value={profile.displayName} onChange={(event) => setProfile((current) => ({ ...current, displayName: event.target.value }))} required minLength={2} maxLength={80} /></label>
          <label>Email address<input value={profile.email} onChange={(event) => setProfile((current) => ({ ...current, email: event.target.value }))} type="email" required /></label>
          <label>Language<select value={profile.language} onChange={(event) => setProfile((current) => ({ ...current, language: event.target.value }))}><option>English (India)</option><option>हिन्दी</option><option>தமிழ்</option><option>मराठी</option></select></label>
          <label>Timezone<select value={profile.timezone} onChange={(event) => setProfile((current) => ({ ...current, timezone: event.target.value }))}><option value="Asia/Kolkata">India Standard Time</option><option value="Asia/Dubai">Gulf Standard Time</option><option value="UTC">UTC</option></select></label>
          <label>Measurement units<select value={profile.units} onChange={(event) => setProfile((current) => ({ ...current, units: event.target.value as ProfilePreferences["units"] }))}><option value="metric">Metric · hectares, kilograms, °C</option><option value="imperial">Imperial · acres, pounds, °F</option></select></label>
          <button className="button primary" type="submit"><Check size={16} /> Save profile</button>
        </article>

        <article className="panel settings-card">
          <p className="eyebrow"><Building2 size={15} /> Organisation</p>
          <h2>Green Valley Collective</h2>
          <p className="muted">Pune, Maharashtra · India</p>
          <div className="settings-row"><span>Default workspace</span><strong>{profile.workspace}</strong></div>
          <div className="settings-row"><span>Plan</span><strong>Farm operations</strong></div>
          <button className="button secondary" type="button" onClick={() => setPanel("organisation")}>Manage organisation</button>
        </article>

        <article className="panel settings-card">
          <p className="eyebrow"><ShieldCheck size={15} /> Role &amp; access</p>
          <h2>What you can do</h2>
          <p className="muted">Access is evaluated on every server request for the current organisation.</p>
          <ul className="permission-list">{permissions.map((item) => <li key={item}>✓ {item.replace(":", " · ")}</li>)}</ul>
          <button className="button secondary" type="button" onClick={() => setPanel("roles")}>View team roles</button>
        </article>

        <article className="panel settings-card">
          <p className="eyebrow"><Bell size={15} /> Notifications</p>
          <h2>Farm signals</h2>
          <div className="settings-row"><span>Critical alerts</span><strong>{profile.criticalAlerts ? "Push + email" : "Off"}</strong></div>
          <div className="settings-row"><span>Daily farm brief</span><strong>{profile.dailyBrief ? "08:00 IST" : "Off"}</strong></div>
          <button className="button secondary" type="button" onClick={() => setPanel("notifications")}>Configure notifications</button>
        </article>

        <article className="panel settings-card">
          <p className="eyebrow">Accessibility</p>
          <h2>Comfort &amp; motion</h2>
          <label className="settings-row"><span>Reduce interface motion</span><input type="checkbox" checked={profile.reducedMotion} onChange={(event) => setProfile((current) => ({ ...current, reducedMotion: event.target.checked }))} /></label>
          <label className="settings-row"><span>Increase interface contrast</span><input type="checkbox" checked={profile.highContrast} onChange={(event) => setProfile((current) => ({ ...current, highContrast: event.target.checked }))} /></label>
          <p className="muted">Your browser preference is always respected. These controls store an additional AgroOS preference.</p>
        </article>
      </form>

      {panel && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setPanel(null); }}>
          <section className="modal-card" role="dialog" aria-modal="true" aria-labelledby="settings-panel-title">
            <div className="section-heading">
              <h2 id="settings-panel-title">{panel === "organisation" ? "Organisation preferences" : panel === "roles" ? "Effective access" : "Notification preferences"}</h2>
              <button className="icon-button" type="button" aria-label="Close settings" onClick={() => setPanel(null)}><X size={18} /></button>
            </div>
            {panel === "organisation" && (
              <>
                <label>Default workspace<select value={profile.workspace} onChange={(event) => setProfile((current) => ({ ...current, workspace: event.target.value }))}><option>HydroGrow</option><option>Green Valley Mixed Farm</option><option>FarmFresh Eggs</option></select></label>
                <p className="muted">Memberships and billing changes require an organisation owner. Workspace preference is saved for your next visit.</p>
              </>
            )}
            {panel === "roles" && (
              <>
                <p>Your effective role is <strong>{roleLabel}</strong>.</p>
                <ul className="permission-list">{permissions.map((item) => <li key={item}>{item.replace(":", " · ")}</li>)}</ul>
                <p className="muted">Ask an organisation owner to change role or farm access. AgroOS never trusts role values sent from the browser.</p>
              </>
            )}
            {panel === "notifications" && (
              <>
                <label className="settings-row"><span>Critical sensor and health alerts</span><input type="checkbox" checked={profile.criticalAlerts} onChange={(event) => setProfile((current) => ({ ...current, criticalAlerts: event.target.checked }))} /></label>
                <label className="settings-row"><span>Daily farm brief at 08:00</span><input type="checkbox" checked={profile.dailyBrief} onChange={(event) => setProfile((current) => ({ ...current, dailyBrief: event.target.checked }))} /></label>
                <p className="muted">SMS and WhatsApp remain unavailable until an organisation owner configures a notification provider.</p>
              </>
            )}
            <button className="button primary" type="button" onClick={() => { setPanel(null); setMessage("Workspace preferences saved."); }}>Done</button>
          </section>
        </div>
      )}
    </>
  );
}
