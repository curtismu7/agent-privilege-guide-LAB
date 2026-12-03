import React, { useCallback, useEffect, useState } from "react";
import TopMenu, { applyFontSize } from "./top-menu/TopMenu.jsx";
import ModeModal from "./mode-modal/ModeModal.jsx";
import DiagramTab from "./components/DiagramTab.jsx";
import TalkTrack from "./components/TalkTrack.jsx";
import HelpDialog from "./help-dialog/HelpDialog.jsx";
import { HELP_SECTIONS } from "./helpContent";
import Compare from "./components/Compare.jsx";
import "./components/ShelfLink.jsx";
import ReleaseNotes from "./components/ReleaseNotes.jsx";
import VerifyMark from "./components/VerifyMark.jsx";
import PatternDiagram from "./components/PatternDiagram.jsx";
import { getJson } from "./api";
import { workspaceId } from "./workspace";
import { useHeaderNav } from "./useHeaderNav";

// The first-use disclosure is always MOCK: this guide has no live engine or real call.
export const MODE_LINES = {
  mock: "A guided tour, not a console: everything here is simulated and there is no live engine. Page text comes from the field guide, product behaviours it does not source are labelled UNVERIFIED, and there is no tenant, no outbound network and no credentials.",
};

const TABS = [
  { id: "mental-model", label: "Mental model" },
  { id: "compare", label: "Compare all five" },
  { id: "agent-registry", label: "Agent Registry" },
  { id: "agentic-apps", label: "Agentic Apps" },
  { id: "federated-identity", label: "Federated Identity" },
  { id: "self-hosted-agents", label: "Self-Hosted" },
  { id: "ai-platform-agents", label: "Platform Agents" },
  { id: "diagram", label: "Diagrams" },
  { id: "facts", label: "Facts & Talk" },
];

const read = (key, fallback) => { try { return localStorage.getItem(key) ?? fallback; } catch { return fallback; } };
const write = (key, value) => { try { localStorage.setItem(key, value); } catch { /* defaults remain available in memory */ } };
const TYPED_TAB = (target) => /^(INPUT|TEXTAREA|SELECT)$/.test(target?.tagName) || target?.isContentEditable;
const destination = () => {
  const id = window.location.hash.slice(1);
  return TABS.some((t) => t.id === id) ? id : "mental-model";
};

const DIAGRAM_NAMES = [
  "apg-mental-model",
  "apg-agent-registry",
  "apg-agentic-apps",
  "apg-federated-identity",
  "apg-self-hosted",
  "apg-ai-platform-agents",
];

export default function App() {
  const [tab, setTab] = useState(destination);
  const [story, setStory] = useState(null);
  const [info, setInfo] = useState(null);
  const [shelfUrl, setShelfUrl] = useState(null);
  const [error, setError] = useState(null);
  const [resetSignal, setResetSignal] = useState(0);
  const [present, setPresent] = useState(false);
  const [talkOpen, setTalkOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [notesOpen, setNotesOpen] = useState(false);
  const [theme, setTheme] = useState(() => read("theme", "auto"));
  const [fontSize, setFontSize] = useState(() => read("apg.font", "M"));
  const { header, nav, inline } = useHeaderNav(Boolean(story));

  useEffect(() => {
    document.documentElement.dataset.theme = theme === "auto" ? (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light") : theme;
    write("theme", theme);
  }, [theme]);
  useEffect(() => { applyFontSize(fontSize); write("apg.font", fontSize); }, [fontSize]);
  useEffect(() => {
    const update = () => setTab(destination());
    window.addEventListener("hashchange", update);
    window.addEventListener("popstate", update);
    return () => { window.removeEventListener("hashchange", update); window.removeEventListener("popstate", update); };
  }, []);
  useEffect(() => {
    const onKey = (event) => {
      if (notesOpen || helpOpen || event.ctrlKey || event.metaKey || event.altKey || TYPED_TAB(event.target)) return;
      if (event.key.toLowerCase() === "p") setPresent((current) => !current);
      if (event.key === "Escape") setPresent(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [helpOpen, notesOpen]);

  const loadAll = useCallback(async () => {
    try {
      const [s, i] = await Promise.all([
        fetch("/api/story").then((r) => r.json()),
        fetch("/api/info").then((r) => r.json()),
      ]);
      setStory(s); setInfo(i);
      setError(null);
    } catch (e) {
      setError(String(e.message || e));
    }
  }, []);
  useEffect(() => { loadAll(); }, [loadAll]);
  useEffect(() => {
    let alive = true;
    fetch("/api/shelf").then((r) => (r.ok ? r.json() : null)).then((data) => {
      if (alive) setShelfUrl(data?.shelfUrl || null);
    }).catch(() => { /* the optional Shelf link stays hidden if unavailable */ });
    return () => { alive = false; };
  }, []);

  const reset = async () => {
    await fetch("/api/reset", { method: "POST", headers: { "content-type": "application/json" }, body: "{}" });
    setResetSignal((n) => n + 1);
    await loadAll();
  };

  useEffect(() => {
    if (TABS.some((t) => t.id === window.location.hash.slice(1))) setTab(window.location.hash.slice(1));
  }, []);

  if (error && !story) return <p className="app-error">The lab could not start: {error}</p>;
  if (!story) return <p className="muted">Loading…</p>;

  const section = story.sections.find((s) => s.id === tab);
  const select = (id) => {
    setTab(id);
    try { window.history.pushState(null, "", `#${id}`); } catch { /* history is optional; the selected destination remains usable */ }
  };
  const closeMenuOnTab = (event) => {
    if (!event.target.closest(".sheet__nav a[href]")) return;
    const button = document.querySelector('[data-testid="menu-button"]');
    button?.click();
    button?.focus();
  };
  const tabs = (
    <nav className="sheet__nav" aria-label="Lab sections">
      {TABS.map((t) => (
        <a key={t.id} href={`#${t.id}`} aria-current={tab === t.id ? "page" : undefined} onClick={(e) => { if (e.button === 0 && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey) { e.preventDefault(); select(t.id); } }}>{t.label}</a>
      ))}
    </nav>
  );

  return (
    <div className={present ? "app app--presenter" : "app"}>
      <header ref={header} className="shell-bar" onClick={closeMenuOnTab}>
        <span className="shell-brand">
          <span className="brand-mark" aria-hidden="true">◈</span>
          <span className="shell-brand__text">
            <h1>Agent Privilege Field Guide</h1>
            <span className="shell-brand__tag">When to use what</span>
          </span>
        </span>
        <nav ref={nav} hidden={!inline} className="shell-bar__nav" aria-label="Lab sections" tabIndex={0}>
          {TABS.map((t) => (
            <a key={t.id} href={`#${t.id}`} aria-current={tab === t.id ? "page" : undefined} onClick={(e) => { if (e.button === 0 && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey) { e.preventDefault(); select(t.id); } }}>{t.label}</a>
          ))}
        </nav>
        <TopMenu
          extra={<VerifyMark id="agent-privilege-guide" />}
          shelfUrl={shelfUrl || undefined}
          theme={{ value: theme, onChange: setTheme }}
          fontSize={{ value: fontSize, onChange: setFontSize }}
          present={{ active: present, onToggle: () => setPresent((p) => !p) }}
          talkTrack={{ active: talkOpen, onToggle: () => setTalkOpen((t) => !t) }}
          help={{ onClick: () => setHelpOpen(true), title: "What this lab is, and what is simulated" }}
          onReset={reset}
          version={info?.version ? `v${info.version}` : undefined}
          onVersion={() => setNotesOpen(true)}
        >
          {tabs}
        </TopMenu>
        {notesOpen && <ReleaseNotes version={info?.version ? `v${info.version}` : ""} onClose={() => setNotesOpen(false)} />}
      </header>
      <main className="page">
        <p className="intro">{story.intro}</p>
        <p className="keys">Workspace {workspaceId()} · everything simulated · no tenant, no outbound network</p>
        {tab === "mental-model" && <MentalModel story={story} resetSignal={resetSignal} />}
        {tab === "compare" && <Compare story={story} />}
        {section && <SectionPage section={section} resetSignal={resetSignal} />}
        {tab === "diagram" && <section data-testid="tab-diagram"><DiagramTab names={DIAGRAM_NAMES} resetSignal={resetSignal} /></section>}
        {tab === "facts" && (
          <section data-testid="tab-facts">
            <div className="panel">
              <h2>Facts — what is measured, what is not</h2>
              <ul className="facts">
                {story.facts.map((f) => (
                  <li key={f.id}>
                    <span className={`tag ${f.status === "measured" ? "tag--ok" : f.status === "UNVERIFIED" ? "tag--warn" : ""}`}>{f.status}</span> {f.text}
                  </li>
                ))}
              </ul>
            </div>
            {talkOpen && <div className="panel"><h2>Talk track</h2><TalkTrack talk={story.talkTrack.map((t, i) => ({ ...t, id: i }))} /></div>}
          </section>
        )}
        {talkOpen && tab !== "facts" && (
          <div className="panel"><h2>Talk track</h2><TalkTrack talk={story.talkTrack.map((t, i) => ({ ...t, id: i }))} /></div>
        )}
      </main>
        <HelpDialog isOpen={helpOpen} onClose={() => setHelpOpen(false)} sections={HELP_SECTIONS} docsUrl="https://github.com/curtismu7/agent-privilege-guide-LAB#readme" />
        <ModeModal mode={info ? "mock" : null} lines={MODE_LINES} storageKey="apg-mode" />
    </div>
  );
}

function SectionDiagram({ name, resetSignal }) {
  const [pattern, setPattern] = useState(null);
  const [err, setErr] = useState(null);
  useEffect(() => { setPattern(null); setErr(null); getJson(`/api/diagram?name=${encodeURIComponent(name)}`).then(setPattern, (e) => setErr(e.message)); }, [name]);
  if (err) return <p className="field-error" role="alert">Could not load the diagram ({err}).</p>;
  if (!pattern) return <p className="muted">Loading diagram…</p>;
  return <PatternDiagram pattern={pattern} resetSignal={resetSignal} />;
}

function SectionPage({ section, resetSignal }) {
  return (
    <section data-testid={`tab-${section.id}`}>
      <div className="panel">
        <p className="section-label">Section {section.n} · {section.tagline}</p>
        <h2 className="page-title"><span className="step-num" aria-hidden="true">{section.n}</span>{section.name}</h2>
        <p className="intro">{section.what}</p>
      </div>
      <div className="duo">
        <div className="card">
          <h3><span className="step-num" aria-hidden="true">{section.n}.1</span>What it can do</h3>
          <ul className="facts">
            {section.can.map((c, i) => <li key={i}>{c}</li>)}
          </ul>
        </div>
        <div className="card">
          <h3><span className="step-num" aria-hidden="true">{section.n}.2</span>Use when</h3>
          <p>{section.useWhen}</p>
          {(section.dontUseWhen || section.caveat) && (
            <>
              <h3><span className="step-num" aria-hidden="true">{section.n}.3</span>{section.dontUseWhen ? "Don't use when" : "Caveat"}</h3>
              <p>{section.dontUseWhen || section.caveat}</p>
            </>
          )}
        </div>
      </div>
      <div className="duo">
        <div className={`card${section.workforceWeight === "core" ? " card--ok" : ""}`}>
          <h3>Workforce</h3>
          <p>{section.workforce}</p>
        </div>
        <div className="card card--neutral">
          <h3>CIAM</h3>
          <p>{section.ciam}</p>
        </div>
      </div>
      {section.diagram && <SectionDiagram name={section.diagram} resetSignal={resetSignal} />}
    </section>
  );
}

function MentalModel({ story, resetSignal }) {
  const mm = story.mentalModel;
  return (
    <section data-testid="tab-mental-model">
      <div className="panel">
        <h2 className="page-title">Mental model</h2>
        <p className="intro">{mm.intro}</p>
      </div>
      <div className="duo">
        {mm.layers.map((l) => (
          <div className="card" key={l.n}>
            <h3><span className="step-num" aria-hidden="true">{l.n}</span>{l.name}</h3>
            <p>{l.text}</p>
          </div>
        ))}
      </div>
      <SectionDiagram name={mm.diagram} resetSignal={resetSignal} />
      <div className="duo">
        <div className="panel">
          <h2><span className="step-num" aria-hidden="true">5</span>Terminology</h2>
          <p>{story.terminology}</p>
        </div>
      </div>
      <div className="panel">
        <h2><span className="step-num" aria-hidden="true">6</span>Workforce vs CIAM</h2>
        <table>
          <thead>
            <tr>{story.summaryTable.columns.map((c, i) => <th key={i}>{c}</th>)}</tr>
          </thead>
          <tbody>
            {story.summaryTable.rows.map((r) => (
              <tr key={r.row}>
                <th scope="row">{r.row}</th>
                <td>{r.workforce}</td>
                <td>{r.ciam}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="duo">
        {story.pitches.map((p) => (
          <div className="card card--neutral" key={p.audience}>
            <h3>{p.audience}</h3>
            <p>{p.line}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
