"use client";

import { FormEvent, useState } from "react";
import { AlertTriangle, BookOpen, LoaderCircle, Search, Sparkles } from "lucide-react";

type ResearchResult = {
  runId: string;
  agent: string;
  provider: string;
  model: string;
  answer: { summary: string; findings: string[]; limitations: string[]; source_indices: number[] };
  sources: Array<{ index: number; title: string; url: string; snippet: string; updatedAt: string | null }>;
  evidenceBoundary: string;
};

export default function ResearchAgentSynthesis() {
  const [question, setQuestion] = useState("");
  const [result, setResult] = useState<ResearchResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function research(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const response = await fetch("/api/agents/research", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Research request failed.");
      setResult(data as ResearchResult);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Research request failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="panel" style={{ marginTop: 26 }}>
      <div className="panel-head">
        <div>
          <div className="panel-title">Ask the AI Research Agent</div>
          <div className="panel-sub">Search, synthesize and return findings with links to the source material.</div>
        </div>
        <span className="agent-icon"><BookOpen size={17}/></span>
      </div>
      <form onSubmit={research} style={{ display: "grid", gap: 10 }}>
        <label htmlFor="research-agent-question" className="task-meta">RESEARCH QUESTION</label>
        <textarea
          id="research-agent-question"
          required
          minLength={8}
          maxLength={1200}
          rows={4}
          value={question}
          onChange={event => setQuestion(event.target.value)}
          placeholder="Example: Compare passive radar and camera-based systems for early wildlife intrusion detection in small farms."
          style={{ width: "100%", padding: 12, border: "1px solid var(--line)", borderRadius: 9, background: "#0b1322", color: "var(--text)", resize: "vertical", font: "12px 'DM Sans',sans-serif" }}
        />
        <div style={{ display: "flex", justifyContent: "flex-end" }}>
          <button type="submit" disabled={loading || question.trim().length < 8} style={{ display: "inline-flex", alignItems: "center", gap: 7, minHeight: 40, padding: "0 14px", border: 0, borderRadius: 8, background: "var(--mint)", color: "#092018", fontWeight: 700, fontSize: 11 }}>
            {loading ? <LoaderCircle size={14} className="spin"/> : <Sparkles size={14}/>}
            {loading ? "Researching…" : "Research & synthesize"}
          </button>
        </div>
      </form>
      {error ? <div role="alert" style={{ display: "flex", gap: 8, marginTop: 12, color: "#f49a9a", fontSize: 11 }}><AlertTriangle size={14}/>{error}</div> : null}
      {result ? (
        <div style={{ marginTop: 18, borderTop: "1px solid var(--line)", paddingTop: 15 }}>
          <div className="task-meta">RUN {result.runId.slice(0, 8)} · {result.provider.toUpperCase()} / {result.model}</div>
          <h3 className="panel-title" style={{ marginTop: 10 }}>Research summary</h3>
          <p className="panel-sub" style={{ marginTop: 8, lineHeight: 1.75, color: "var(--text)" }}>{result.answer.summary}</p>
          <h3 className="panel-title" style={{ marginTop: 16 }}>Key findings</h3>
          {result.answer.findings.map((finding, index) => (
            <div key={index} className="task-row" style={{ display: "block", padding: "10px 0" }}>
              <p className="panel-sub" style={{ lineHeight: 1.7, color: "var(--text)" }}>{finding}</p>
            </div>
          ))}
          {result.answer.limitations.length ? (
            <>
              <h3 className="panel-title" style={{ marginTop: 16 }}>Evidence limitations</h3>
              {result.answer.limitations.map((item, index) => <p key={index} className="panel-sub" style={{ marginTop: 7, lineHeight: 1.65 }}>• {item}</p>)}
            </>
          ) : null}
          <h3 className="panel-title" style={{ marginTop: 16 }}>Sources returned</h3>
          {result.sources.map(source => (
            <article key={source.url} className="task-row" style={{ display: "block" }}>
              <a href={source.url} target="_blank" rel="noreferrer" className="task-name">[{source.index}] {source.title} ↗</a>
              <p className="panel-sub" style={{ marginTop: 5, lineHeight: 1.6 }}>{source.snippet}</p>
            </article>
          ))}
          <div style={{ display: "flex", gap: 8, marginTop: 14, color: "var(--muted)", fontSize: 10, lineHeight: 1.6 }}>
            <Search size={13} style={{ flexShrink: 0, marginTop: 2 }}/>
            <span>{result.evidenceBoundary}</span>
          </div>
        </div>
      ) : null}
    </section>
  );
}
