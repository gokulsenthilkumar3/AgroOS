"use client";

import { FormEvent, useState } from "react";
import { Check, MessageCircle, Play, UserPlus, Users, X } from "lucide-react";
import { communityQA } from "@/lib/data";
import { usePersistentState } from "@/lib/client-storage";

type Question = {
  id: string;
  author: string;
  role: string;
  question: string;
  detail: string;
  tags: string[];
  createdAt: string;
};

type Reply = { id: string; author: string; text: string; createdAt: string };

const experts = [
  { name: "Dr. Priya Menon", role: "Soil scientist · ICAR", topics: ["Soil health", "Organic", "Hydroponics"], avatar: "PM" },
  { name: "Suresh Patil", role: "Agronomist · Maharashtra ADA", topics: ["Crops", "Pest management", "Drip"], avatar: "SP" },
  { name: "Dr. Rema Iyer", role: "Veterinarian · Govt. Dept.", topics: ["Livestock", "Dairy", "Poultry"], avatar: "RI" },
  { name: "Kavya Nair", role: "Farm economist · NABARD", topics: ["Finance", "Schemes", "FPO"], avatar: "KN" },
];

const tutorials = [
  { id: "hydro-nft", title: "Setting up your first NFT hydroponic system", duration: "18 min", views: "12.4K", tag: "Hydroponics" },
  { id: "ec-ph", title: "Reading and acting on EC & pH readings", duration: "12 min", views: "8.2K", tag: "IoT & Sensors" },
  { id: "organic", title: "Organic certification: step-by-step guide", duration: "24 min", views: "6.9K", tag: "Organic" },
  { id: "kcc", title: "Kisan Credit Card: full application walkthrough", duration: "9 min", views: "15.1K", tag: "Finance" },
];

export function CommunityWorkspace() {
  const [questions, setQuestions] = usePersistentState<Question[]>("community:questions", []);
  const [replies, setReplies] = usePersistentState<Record<string, Reply[]>>("community:replies", {});
  const [joined, setJoined] = usePersistentState("community:joined", false);
  const [tutorialProgress, setTutorialProgress] = usePersistentState<Record<string, number>>("community:tutorial-progress", {});
  const [askOpen, setAskOpen] = useState(false);
  const [askTitle, setAskTitle] = useState("");
  const [activeQuestion, setActiveQuestion] = useState<{ id: string; title: string } | null>(null);
  const [activeTutorial, setActiveTutorial] = useState<(typeof tutorials)[number] | null>(null);
  const [message, setMessage] = useState("");

  function openQuestion(title = "") {
    setAskTitle(title);
    setAskOpen(true);
  }

  function submitQuestion(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const question = String(form.get("question") ?? "").trim();
    const detail = String(form.get("detail") ?? "").trim();
    const tags = String(form.get("tags") ?? "").split(",").map((tag) => tag.trim()).filter(Boolean).slice(0, 4);
    if (question.length < 10) {
      setMessage("Please make your question at least 10 characters long.");
      return;
    }
    setQuestions((current) => [{ id: crypto.randomUUID(), author: "You", role: "Green Valley Collective", question, detail, tags, createdAt: "Just now" }, ...current]);
    setAskOpen(false);
    setAskTitle("");
    setMessage("Your question was shared with the community.");
  }

  function submitReply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!activeQuestion) return;
    const form = new FormData(event.currentTarget);
    const text = String(form.get("reply") ?? "").trim();
    if (text.length < 3) {
      setMessage("Reply must contain at least three characters.");
      return;
    }
    const id = activeQuestion.id;
    setReplies((current) => ({ ...current, [id]: [...(current[id] ?? []), { id: crypto.randomUUID(), author: "You", text, createdAt: "Just now" }] }));
    event.currentTarget.reset();
    setMessage("Reply added.");
  }

  const allQuestions = [
    ...questions.map((item) => ({ ...item, avatar: "YO", answers: replies[item.id]?.length ?? 0, views: 1, time: item.createdAt, topAnswer: item.detail || "No answer yet." })),
    ...communityQA.map((item) => ({ ...item, detail: item.topAnswer })),
  ];

  return (
    <>
      <header className="page-header">
        <div>
          <p className="eyebrow">Community &amp; guidance</p>
          <h1>Farmer network</h1>
          <p className="muted">Ask practical questions, learn from peers, and follow expert-led tutorials.</p>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
          <button className="button secondary" type="button" aria-pressed={joined} onClick={() => { setJoined((value) => !value); setMessage(joined ? "You left the community network." : "Welcome to the AgroOS farmer network."); }}>
            {joined ? <Check size={16} /> : <UserPlus size={16} />} {joined ? "Network joined" : "Join network"}
          </button>
          <button className="button primary" type="button" onClick={() => openQuestion()}><MessageCircle size={16} /> Ask a question</button>
        </div>
      </header>
      <p className="feedback" aria-live="polite">{message}</p>

      <div className="dashboard-grid">
        <section>
          <div className="section-heading"><div><p className="eyebrow">Community Q&amp;A</p><h2>Recent questions</h2></div><button className="button secondary" type="button" onClick={() => openQuestion()}>Ask question</button></div>
          <div style={{ display: "grid", gap: 12 }}>
            {allQuestions.map((item) => (
              <article key={item.id} className="panel" style={{ margin: 0 }}>
                <div style={{ display: "flex", gap: 12, marginBottom: 12 }}><span className="profile-avatar" aria-hidden="true">{item.avatar}</span><div><strong>{item.author}</strong><p className="muted">{item.role} · {item.time}</p></div></div>
                <h3>{item.question}</h3>
                <div className="alert-banner info"><strong>{item.id.startsWith("q") ? "Top community answer" : "Question detail"}</strong><span>{item.topAnswer}</span></div>
                <div className="tag-row">{item.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
                <footer style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, marginTop: 12 }}>
                  <span className="muted"><MessageCircle size={14} aria-hidden="true" /> {item.answers + (replies[item.id]?.length ?? 0)} replies · {item.views} views</span>
                  <button className="inline-action" type="button" onClick={() => setActiveQuestion({ id: item.id, title: item.question })}>View &amp; reply →</button>
                </footer>
              </article>
            ))}
          </div>
        </section>

        <aside>
          <section className="panel" style={{ marginBottom: 16 }}>
            <div className="section-heading"><div><p className="eyebrow">Expert network</p><h2>Ask an expert</h2></div></div>
            <div style={{ display: "grid", gap: 10 }}>
              {experts.map((expert) => <article key={expert.name} style={{ display: "flex", gap: 10, alignItems: "flex-start", padding: "10px 0", borderBottom: "1px solid var(--border)" }}><span className="profile-avatar" aria-hidden="true">{expert.avatar}</span><div style={{ flex: 1 }}><strong>{expert.name}</strong><p className="muted">{expert.role}</p><div className="tag-row">{expert.topics.map((topic) => <span key={topic}>{topic}</span>)}</div></div><button className="button ghost" type="button" onClick={() => openQuestion(`Question for ${expert.name}: `)}>Ask</button></article>)}
            </div>
          </section>

          <section className="panel">
            <div className="section-heading"><div><p className="eyebrow">Learning</p><h2>Video tutorials</h2></div></div>
            <div style={{ display: "grid", gap: 10 }}>
              {tutorials.map((tutorial) => <article key={tutorial.id} style={{ display: "flex", gap: 10, alignItems: "center", padding: "10px 0", borderBottom: "1px solid var(--border)" }}><button className="icon-button" type="button" aria-label={`Open ${tutorial.title}`} onClick={() => setActiveTutorial(tutorial)}><Play size={18} /></button><div style={{ flex: 1 }}><strong>{tutorial.title}</strong><p className="muted">{tutorial.duration} · {tutorial.views} views · {tutorialProgress[tutorial.id] ?? 0}% watched</p><span className="badge badge-neutral">{tutorial.tag}</span></div></article>)}
            </div>
          </section>
        </aside>
      </div>

      {askOpen && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setAskOpen(false); }}>
          <form className="modal-card" role="dialog" aria-modal="true" aria-labelledby="ask-title" onSubmit={submitQuestion}>
            <div className="section-heading"><div><p className="eyebrow">Community question</p><h2 id="ask-title">Ask the farmer network</h2></div><button className="icon-button" type="button" aria-label="Close question form" onClick={() => setAskOpen(false)}><X size={18} /></button></div>
            <label>Question<input name="question" defaultValue={askTitle} required minLength={10} maxLength={180} autoFocus /></label>
            <label>Helpful context<textarea name="detail" maxLength={600} placeholder="What have you observed or already tried?" /></label>
            <label>Tags<input name="tags" maxLength={100} placeholder="Tomato, irrigation, Maharashtra" /></label>
            <p className="muted">Do not share personal contact details. Recommendations remain advisory; confirm health and chemical decisions with a qualified professional.</p>
            <button className="button primary" type="submit"><MessageCircle size={16} /> Share question</button>
          </form>
        </div>
      )}

      {activeQuestion && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setActiveQuestion(null); }}>
          <section className="modal-card" role="dialog" aria-modal="true" aria-labelledby="reply-title">
            <div className="section-heading"><h2 id="reply-title">Discussion</h2><button className="icon-button" type="button" aria-label="Close discussion" onClick={() => setActiveQuestion(null)}><X size={18} /></button></div>
            <p><strong>{activeQuestion.title}</strong></p>
            {(replies[activeQuestion.id] ?? []).length === 0 ? <p className="muted">No local replies yet. Add the first one.</p> : <ul className="permission-list">{replies[activeQuestion.id].map((reply) => <li key={reply.id}><strong>{reply.author}</strong> · {reply.text} <small>{reply.createdAt}</small></li>)}</ul>}
            <form onSubmit={submitReply}><label>Your reply<textarea name="reply" required minLength={3} maxLength={600} /></label><button className="button primary" type="submit">Add reply</button></form>
          </section>
        </div>
      )}

      {activeTutorial && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setActiveTutorial(null); }}>
          <section className="modal-card" role="dialog" aria-modal="true" aria-labelledby="tutorial-title">
            <div className="section-heading"><div><p className="eyebrow">Demo learning module</p><h2 id="tutorial-title">{activeTutorial.title}</h2></div><button className="icon-button" type="button" aria-label="Close tutorial" onClick={() => setActiveTutorial(null)}><X size={18} /></button></div>
            <div className="records-empty"><Play size={32} /><strong>Video provider not configured</strong><span>The transcript and progress workflow are available in sandbox mode. Configure object storage and a media provider to stream video.</span></div>
            <div className="progress"><i style={{ width: `${tutorialProgress[activeTutorial.id] ?? 0}%` }} /></div>
            <button className="button primary" type="button" disabled={(tutorialProgress[activeTutorial.id] ?? 0) === 100} onClick={() => { setTutorialProgress((current) => ({ ...current, [activeTutorial.id]: Math.min(100, (current[activeTutorial.id] ?? 0) + 25) })); setMessage("Tutorial progress saved."); }}>{(tutorialProgress[activeTutorial.id] ?? 0) === 100 ? "Completed" : "Mark section watched"}</button>
          </section>
        </div>
      )}
    </>
  );
}
