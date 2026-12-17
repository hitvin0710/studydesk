import { useMemo, useState } from "react";
import { dsaFormulaBank, dsaFormulaTopics, dsaFormulaTopicCounts } from "./data/dsaFormulaBank";

export function DsaFormulaBank() {
  const [search, setSearch] = useState("");
  const [topic, setTopic] = useState("All topics");
  const [copiedId, setCopiedId] = useState("");
  const visible = useMemo(() => dsaFormulaBank.filter((item) => {
    const matchesTopic = topic === "All topics" || item.topic === topic;
    const haystack = [item.title, item.topic, item.formula, item.result, item.when, item.trap ?? ""].join(" ").toLowerCase();
    return matchesTopic && (!search.trim() || haystack.includes(search.trim().toLowerCase()));
  }), [search, topic]);

  async function copyFormula(id: string, formula: string) {
    try {
      await navigator.clipboard.writeText(formula);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(""), 1400);
    } catch {
      setCopiedId("");
    }
  }

  return <div className="simple-section dsa-tool-page dsa-formula-page">
    <div className="dsa-tool-hero">
      <div><p className="simple-kicker">CS F211 · QUICK REFERENCE</p><h2>Formula bank</h2><p>Core formulas, recurrence solutions, operation bounds and algorithmic results, with conditions and common exam traps.</p></div>
      <div className="dsa-tool-score"><strong>{dsaFormulaBank.length}</strong><small>FORMULA &amp; RESULT CARDS</small><span>{dsaFormulaTopics.length} topic groups</span></div>
    </div>
    <div className="dsa-formula-controls">
      <label className="dsa-formula-search">Search formulas<input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Try: Master theorem, heap height, Dijkstra…" /></label>
      <label>Topic<select value={topic} onChange={(event) => setTopic(event.target.value)}><option>All topics</option>{dsaFormulaTopics.map((item) => <option key={item}>{item}</option>)}</select></label>
      <button className="secondary-action" onClick={() => { setSearch(""); setTopic("All topics"); }}>Clear filters</button>
    </div>
    <div className="dsa-formula-summary"><strong>{visible.length} results</strong><span>Showing formulas and results; check the assumptions before applying them.</span></div>
    {topic === "All topics" && !search.trim() && <div className="dsa-formula-topic-grid">{dsaFormulaTopicCounts.map((item) => <button key={item.topic} onClick={() => setTopic(item.topic)}><strong>{item.topic}</strong><span>{item.count} entries →</span></button>)}</div>}
    <div className="dsa-formula-list">
      {visible.map((item) => <article className="dsa-formula-entry" key={item.id}>
        <div className="dsa-formula-entry-head"><div><span>{item.topic}</span><h3>{item.title}</h3></div><button className="dsa-copy-formula" onClick={() => void copyFormula(item.id, item.formula)}>{copiedId === item.id ? "Copied" : "Copy formula"}</button></div>
        <div className="dsa-formula-expression"><code>{item.formula}</code></div>
        <div className="dsa-formula-result"><strong>Result</strong><p>{item.result}</p></div>
        <div className="dsa-formula-when"><strong>When to use</strong><p>{item.when}</p></div>
        {item.trap && <div className="dsa-formula-trap"><strong>Exam trap</strong><p>{item.trap}</p></div>}
      </article>)}
      {visible.length === 0 && <div className="dsa-formula-empty">No formulas match this search. Try a different keyword or topic.</div>}
    </div>
    <p className="dsa-tool-note">Notation reminder: n = number of input elements, V = vertices, E = edges, W = knapsack capacity, k = key range, α = hash-table load factor unless a card defines it differently. Complexity bounds depend on the stated representation and assumptions.</p>
  </div>;
}
