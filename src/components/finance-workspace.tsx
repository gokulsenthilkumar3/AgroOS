"use client";

import { FormEvent, useMemo, useState } from "react";
import { ArrowUpRight, Download, Plus, TrendingUp, X } from "lucide-react";
import { finance } from "@/lib/data";
import { usePersistentState } from "@/lib/client-storage";

type Transaction = {
  id: string;
  type: "income" | "expense";
  category: string;
  amount: number;
  date: string;
  note: string;
};

export function formatInr(value: number) {
  if (value >= 100000) return `₹${(value / 100000).toFixed(1)}L`;
  if (value >= 1000) return `₹${(value / 1000).toFixed(0)}K`;
  return `₹${value}`;
}

export function buildFinanceCsv(transactions: Transaction[]) {
  const quote = (value: string | number) => `"${String(value).replaceAll('"', '""')}"`;
  return [
    ["Date", "Type", "Category", "Amount INR", "Note"].map(quote).join(","),
    ...transactions.map((item) => [item.date, item.type, item.category, item.amount, item.note].map(quote).join(",")),
  ].join("\n");
}

export function FinanceWorkspace() {
  const [transactions, setTransactions] = usePersistentState<Transaction[]>("finance:transactions", []);
  const [applications, setApplications] = usePersistentState<string[]>("finance:scheme-applications", []);
  const [formOpen, setFormOpen] = useState(false);
  const [scheme, setScheme] = useState<(typeof finance.schemes)[number] | null>(null);
  const [showAllSchemes, setShowAllSchemes] = useState(false);
  const [message, setMessage] = useState("");

  const totals = useMemo(() => {
    const income = transactions.filter((item) => item.type === "income").reduce((sum, item) => sum + item.amount, 0);
    const expenses = transactions.filter((item) => item.type === "expense").reduce((sum, item) => sum + item.amount, 0);
    const revenue = finance.summary.revenue + income;
    const cost = finance.summary.expenses + expenses;
    const profit = revenue - cost;
    return { revenue, expenses: cost, profit, margin: revenue > 0 ? (profit / revenue) * 100 : 0 };
  }, [transactions]);

  function addTransaction(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const amount = Number(form.get("amount"));
    if (!Number.isFinite(amount) || amount <= 0) {
      setMessage("Enter an amount greater than zero.");
      return;
    }
    const item: Transaction = {
      id: crypto.randomUUID(),
      type: String(form.get("type")) as Transaction["type"],
      category: String(form.get("category")).trim(),
      amount,
      date: String(form.get("date")),
      note: String(form.get("note")).trim(),
    };
    setTransactions((current) => [item, ...current]);
    setFormOpen(false);
    setMessage(`${item.type === "income" ? "Income" : "Expense"} recorded.`);
  }

  function downloadReport() {
    const csv = buildFinanceCsv(transactions);
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `agroos-finance-${new Date().toISOString().slice(0, 10)}.csv`;
    anchor.click();
    URL.revokeObjectURL(url);
    setMessage(`Finance report generated with ${transactions.length} local ${transactions.length === 1 ? "entry" : "entries"}.`);
  }

  const maxRevenue = Math.max(...finance.monthly.map((month) => month.revenue));

  return (
    <>
      <header className="page-header">
        <div><p className="eyebrow">Money &amp; finance</p><h1>Farm P&amp;L</h1><p className="muted">Track income and costs, export a ledger, and review scheme opportunities.</p></div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}><button className="button secondary" type="button" onClick={() => setFormOpen(true)}><Plus size={16} /> Add transaction</button><button className="button primary" type="button" onClick={downloadReport}><Download size={16} /> Export CSV</button></div>
      </header>
      <p className="feedback" aria-live="polite">{message}</p>

      <div className="metric-grid" style={{ marginBottom: 20 }}>
        <article className="metric healthy"><span>Total revenue (YTD)</span><strong>{formatInr(totals.revenue)}</strong><small>Baseline + local income</small></article>
        <article className="metric"><span>Total expenses</span><strong>{formatInr(totals.expenses)}</strong><small>Baseline + local costs</small></article>
        <article className={`metric ${totals.profit >= 0 ? "healthy" : "warning"}`}><span>Net profit</span><strong>{formatInr(totals.profit)}</strong><small>After recorded costs</small></article>
        <article className="metric"><span>Profit margin</span><strong>{totals.margin.toFixed(1)}%</strong><small>Revenue share</small></article>
      </div>

      <div className="dashboard-grid">
        <section className="panel">
          <div className="section-heading"><div><p className="eyebrow">April – September</p><h2>Monthly revenue vs expenses</h2></div><TrendingUp size={18} /></div>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 10, height: 180, paddingTop: 12, borderBottom: "1px solid var(--border)" }} role="img" aria-label="Monthly revenue and expense comparison from April to September">
            {finance.monthly.map((month) => <div key={month.month} style={{ flex: 1, display: "flex", alignItems: "flex-end", justifyContent: "center", gap: 3, height: "100%" }} title={`${month.month}: revenue ₹${month.revenue}, expenses ₹${month.expenses}`}><span style={{ width: "35%", height: `${Math.round((month.revenue / maxRevenue) * 100)}%`, background: "var(--brand-600)", borderRadius: "4px 4px 0 0" }} /><span style={{ width: "35%", height: `${Math.round((month.expenses / maxRevenue) * 100)}%`, background: "var(--surface-3)", border: "1px solid var(--border)", borderRadius: "4px 4px 0 0" }} /></div>)}
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8 }}>{finance.monthly.map((month) => <span key={month.month} style={{ flex: 1, textAlign: "center" }}>{month.month}</span>)}</div>
        </section>

        <section className="panel">
          <div className="section-heading"><h2>Expense breakdown</h2></div>
          <div style={{ display: "grid", gap: 10 }}>{finance.expenses.map((expense) => <div key={expense.category}><div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}><strong>{expense.category}</strong><span className="muted">{formatInr(expense.amount)} · {expense.pct}%</span></div><div className="progress"><i style={{ width: `${expense.pct * 3}%` }} /></div></div>)}</div>
        </section>
      </div>

      <section className="panel">
        <div className="section-heading"><div><p className="eyebrow">Your ledger</p><h2>Recent local entries</h2></div></div>
        {transactions.length === 0 ? <div className="records-empty"><strong>No additional transactions</strong><span>Add farm income or an input cost to update the P&amp;L.</span><button className="button secondary" type="button" onClick={() => setFormOpen(true)}>Add first transaction</button></div> : <div className="records-table">{transactions.map((item) => <article key={item.id}><span className={`record-status ${item.type === "income" ? "completed" : "active"}`}>{item.type}</span><div><strong>{item.category}</strong><small>{item.note || "No note"}</small></div><time>{new Date(item.date).toLocaleDateString("en-IN")}</time><strong>{item.type === "income" ? "+" : "−"}{formatInr(item.amount)}</strong><button className="inline-action" type="button" aria-label={`Remove ${item.category}`} onClick={() => { setTransactions((current) => current.filter((entry) => entry.id !== item.id)); setMessage("Transaction removed from the local ledger."); }}>Remove</button></article>)}</div>}
      </section>

      <section className="panel">
        <div className="section-heading"><div><p className="eyebrow">Opportunities</p><h2>Government schemes</h2></div><button className="button secondary" type="button" aria-expanded={showAllSchemes} onClick={() => setShowAllSchemes((value) => !value)}>{showAllSchemes ? "Show recommended" : "Find more"} →</button></div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: 12 }}>
          {finance.schemes.slice(0, showAllSchemes ? finance.schemes.length : 3).map((item) => <article key={item.name} style={{ padding: 16, border: "1px solid var(--border)", borderRadius: "var(--r-lg)" }}><div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}><strong>{item.name}</strong><span className="badge badge-neutral">{applications.includes(item.name) ? "Checklist started" : item.status}</span></div><p>{item.benefit}</p><p className="muted">Deadline: {item.deadline}</p>{item.status !== "Enrolled" && <button className="button primary" type="button" onClick={() => setScheme(item)}>Review eligibility <ArrowUpRight size={14} /></button>}</article>)}
        </div>
      </section>

      {formOpen && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setFormOpen(false); }}>
          <form className="modal-card" role="dialog" aria-modal="true" aria-labelledby="transaction-title" onSubmit={addTransaction}>
            <div className="section-heading"><div><p className="eyebrow">Farm ledger</p><h2 id="transaction-title">Add transaction</h2></div><button className="icon-button" type="button" aria-label="Close transaction form" onClick={() => setFormOpen(false)}><X size={18} /></button></div>
            <label>Type<select name="type" defaultValue="expense"><option value="expense">Expense</option><option value="income">Income</option></select></label>
            <label>Category<input name="category" required minLength={2} maxLength={80} placeholder="Feed, labour, milk sales…" /></label>
            <label>Amount in INR<input name="amount" type="number" required min={1} step="0.01" inputMode="decimal" /></label>
            <label>Date<input name="date" type="date" required defaultValue={new Date().toISOString().slice(0, 10)} /></label>
            <label>Note<textarea name="note" maxLength={300} /></label>
            <button className="button primary" type="submit">Save transaction</button>
          </form>
        </div>
      )}

      {scheme && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setScheme(null); }}>
          <section className="modal-card" role="dialog" aria-modal="true" aria-labelledby="scheme-title">
            <div className="section-heading"><div><p className="eyebrow">Eligibility checklist</p><h2 id="scheme-title">{scheme.name}</h2></div><button className="icon-button" type="button" aria-label="Close scheme" onClick={() => setScheme(null)}><X size={18} /></button></div>
            <p><strong>Potential benefit:</strong> {scheme.benefit}</p><ol><li>Confirm land, activity, and residency eligibility.</li><li>Prepare Aadhaar, bank, and farm records.</li><li>Verify the deadline on the official government portal.</li></ol><aside className="alert-banner warning" role="note"><strong>Sandbox guidance</strong><span>Government submission is not connected. AgroOS will not submit financial applications without a configured official adapter and your confirmation.</span></aside>
            <button className="button primary" type="button" onClick={() => { setApplications((current) => current.includes(scheme.name) ? current : [...current, scheme.name]); setMessage(`${scheme.name} checklist saved.`); setScheme(null); }}>Save checklist</button>
          </section>
        </div>
      )}
    </>
  );
}
