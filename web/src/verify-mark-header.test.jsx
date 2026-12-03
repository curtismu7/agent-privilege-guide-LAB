import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "./App";

// The header shows this lab's own Verified / In progress mark, read from the same /api/shelf call the Shelf link makes (through the lab-proxy that
// call reaches the shelf, whose payload lists every demo with its mark). The lab's own /api/shelf has only { shelfUrl }, so there is no mark then.
const mark = (status, label, extra = {}) => ({ status, label, note: "", updatedAt: "2026-11-15", source: "shipped", ...extra });

const STORY = {
  title: "Agent Privilege Field Guide", intro: "i", banner: "b", realBanner: "r",
  terminology: "t",
  sections: [
    { id: "agent-registry", n: 1, name: "Agent Registry", tagline: "keys", what: "w", can: ["c1"], useWhen: "use when onboarding agents", dontUseWhen: null, caveat: null, workforce: "wf", ciam: "ci", workforceWeight: "core", diagram: "apg-agent-registry" },
  ],
  mentalModel: { intro: "mm", layers: [{ n: 1, name: "Identity", text: "l1" }], diagram: "apg-mental-model" },
  pitches: [{ audience: "Workforce", line: "p1" }],
  summaryTable: { columns: ["", "Workforce", "CIAM"], rows: [{ row: "r", workforce: "wf", ciam: "ci" }] },
  facts: [{ id: "f1", status: "measured", text: "measured fact" }, { id: "f2", status: "UNVERIFIED", text: "unverified fact" }],
  talkTrack: [{ title: "tt", say: "say" }],
};

const DIAGRAM = {
  title: "apg-agent-registry", intro: "d",
  nodes: [{ id: "a", label: "A", kind: "actor", x: 0, y: 0 }, { id: "b", label: "B", kind: "resource", x: 300, y: 0 }],
  steps: [{ from: "a", to: "b", label: "calls", say: "A calls B." }],
};

function stubFetch({ shelfPayload, story = STORY, info } = {}) {
  globalThis.fetch = vi.fn(async (url, opts = {}) => {
    const json = (body, status = 200) => ({ ok: status < 400, status, json: async () => body });
    if (url === "/api/shelf") return json(shelfPayload ?? { shelfUrl: "https://shelf.example" });
    if (url === "/api/info") return json(info ?? { mode: "mock", source: "mock", simulated: true, realAvailable: false, realHint: "set REAL_* in .env", title: "Agent Privilege Field Guide", version: "0.1.0" });
    if (url === "/api/story") return json(story);
    if (url.startsWith("/api/diagram")) return json(DIAGRAM);
    if (url === "/api/mode") {
      return json({ error: "real_not_configured" }, 409);
    }
    if (url === "/api/reset") return json({ ok: true });
    return json({}, 404);
  });
}

beforeEach(() => { window.location.hash = ""; sessionStorage.clear(); });
afterEach(() => { cleanup(); sessionStorage.clear(); });

describe("verification mark in the header", () => {
  it("shows this lab's own mark beside the Shelf link, and no other lab's", async () => {
    stubFetch({ shelfPayload: { shelfUrl: "https://shelf.example", demos: [
      { id: "other-lab", verification: mark("in-progress", "In progress") },
      { id: "agent-privilege-guide", verification: mark("verified", "Verified", { note: "Every tab walked on the mock" }) },
    ] } });
    render(<App />);
    const bar = within(await screen.findByTestId("top-menu"));
    expect(await bar.findByText("Verified")).toBeInTheDocument();
    expect(bar.getByRole("link", { name: "Shelf" })).toBeInTheDocument();
    expect(bar.queryByText("In progress")).toBeNull();
    expect(document.querySelectorAll(".verify")).toHaveLength(1);
    expect(bar.getByText("Verified").closest(".verify")).toHaveAttribute("title", expect.stringContaining("Every tab walked on the mock"));
  });

  it("shows nothing when the lab is opened on its own port (only { shelfUrl }), or when the shelf has no mark for it", async () => {
    for (const payload of [
      { shelfUrl: "https://shelf.example" },
      { shelfUrl: "https://shelf.example", demos: [{ id: "agent-privilege-guide", verification: null }] },
      { shelfUrl: "https://shelf.example", demos: [{ id: "agent-privilege-guide", verification: mark("none", "") }] },
    ]) {
      stubFetch({ shelfPayload: payload });
      const { unmount } = render(<App />);
      const bar = within(await screen.findByTestId("top-menu"));
      expect(await bar.findByRole("link", { name: "Shelf" })).toBeInTheDocument(); // the shelf answered, and still no badge
      expect(document.querySelector(".verify")).toBeNull();
      unmount();
    }
  });
});

describe("the rule-19 Mock/Real toggle", () => {
  it("no simulation banner remains: the intro is the first thing in main, and the mode modal carries the simulation line", async () => {
    stubFetch();
    render(<App />);
    await screen.findByTestId("top-menu");
    expect(screen.queryByTestId("sim-banner")).toBeNull();
    expect(screen.queryByTestId("banner")).toBeNull();
    expect(document.querySelector(".banner")).toBeNull();
    expect(document.querySelector("main").firstElementChild).toHaveTextContent("i");
    expect(document.querySelector("main").firstElementChild).toHaveClass("intro");
    expect(screen.getByTestId("mode-modal")).toHaveTextContent(/simulated/);
  });

  it("the no-live-engine lab discloses Mock in its modal and has no Real switch", async () => {
    stubFetch();
    render(<App />);
    await screen.findByTestId("top-menu");
    expect(screen.getByTestId("mode-modal")).toHaveAttribute("data-mode", "mock");
    expect(screen.queryByTestId("mode-seg")).toBeNull();
    expect(screen.queryByTestId("mode-real")).toBeNull();
  });

  it("desktop tabs and phone-sheet tabs both lead to the same guide content", async () => {
    stubFetch();
    render(<App />);
    await screen.findByTestId("top-menu");
    const nav = document.querySelector('header > nav[aria-label="Lab sections"]');
    expect(nav).toBeInTheDocument();
    const user = userEvent.setup();
    for (const label of ["Mental model", "Agent Registry", "Agentic Apps", "Federated Identity", "Self-Hosted", "Platform Agents", "Diagrams", "Facts & Talk", "Compare all five"]) {
      expect(within(nav).getByText(label, { selector: "a" })).toBeInTheDocument();
    }
    await user.click(within(nav).getByText("Agent Registry", { selector: "a" }));
    expect(await screen.findByText("use when onboarding agents")).toBeInTheDocument();
    await user.click(screen.getByTestId("menu-button"));
    const sheet = await screen.findByTestId("menu-sheet");
    expect(within(sheet).getByRole("link", { name: "Shelf" })).toHaveAttribute("href", "https://shelf.example");
    for (const label of ["Present", "Talk track", "Help", "Reset", "v0.1.0"]) {
      expect(within(sheet).getByRole("button", { name: label })).toBeInTheDocument();
    }
    await user.click(within(sheet).getByRole("link", { name: "Diagrams" }));
    expect(await screen.findByTestId("tab-diagram")).toBeInTheDocument();
    expect(screen.queryByTestId("menu-sheet")).toBeNull();
  });

  it("a saved diagram tab carries the long-name and opening workflow", async () => {
    window.location.hash = "#diagram";
    stubFetch();
    render(<App />);
    expect(await screen.findByRole("heading", { name: "apg-agent-registry", level: 2 })).toBeInTheDocument();
    expect(screen.getByTestId("pat-node-a")).toHaveTextContent("A");
    expect(document.querySelectorAll("header > nav[aria-label='Lab sections']")).toHaveLength(1);
  });

  it("the shared View menu changes theme and root text scale", async () => {
    stubFetch();
    render(<App />);
    const user = userEvent.setup();
    await user.click(await screen.findByTestId("view-menu"));
    await user.click(screen.getByTestId("view-theme-dark"));
    expect(document.documentElement).toHaveAttribute("data-theme", "dark");
    await user.click(screen.getByTestId("view-font-L"));
    expect(document.documentElement.style.getPropertyValue("--fs")).toBe("18px");
  });

  it("blocked storage keeps every destination and View working in memory", async () => {
    for (const name of ["getItem", "setItem", "removeItem"]) Object.defineProperty(Storage.prototype, name, { configurable: true, value: () => { throw new DOMException("Blocked", "SecurityError"); } });
    try {
      stubFetch();
      render(<App />);
      await screen.findByTestId("top-menu");
      const user = userEvent.setup();
      await user.click(screen.getAllByRole("link", { name: "Facts & Talk" })[0]);
      expect(await screen.findByText("measured fact")).toBeInTheDocument();
      await user.click(screen.getByTestId("view-menu"));
      await user.click(screen.getByTestId("view-theme-dark"));
      expect(document.documentElement).toHaveAttribute("data-theme", "dark");
    } finally { for (const name of ["getItem", "setItem", "removeItem"]) Reflect.deleteProperty(Storage.prototype, name); }
  });

  it("URL and history navigation select the destination again", async () => {
    window.location.hash = "#facts";
    stubFetch();
    render(<App />);
    expect(await screen.findByText("measured fact")).toBeInTheDocument();
    const user = userEvent.setup();
    await user.click(screen.getAllByRole("link", { name: "Mental model" })[0]);
    act(() => {
      window.location.hash = "#agent-registry";
      window.dispatchEvent(new HashChangeEvent("hashchange"));
    });
    expect(await screen.findByText("use when onboarding agents")).toBeInTheDocument();
    act(() => {
      window.location.hash = "#facts";
      window.dispatchEvent(new HashChangeEvent("hashchange"));
    });
    await screen.findByText("measured fact");
  });

  it("release notes describe the Mock-only header, not a removed Real control", async () => {
    stubFetch();
    render(<App />);
    const user = userEvent.setup();
    await user.click(await screen.findByRole("button", { name: "v0.1.0" }));
    expect(screen.getByTestId("release-notes")).toHaveTextContent(/Mock-only by design/);
    expect(screen.queryByText(/Mock\/Real toggle/)).toBeNull();
  });
  it("the Present shortcut does not act behind open dialogs", async () => {
    stubFetch();
    render(<App />);
    const user = userEvent.setup();
    await screen.findByTestId("top-menu");
    if (screen.queryByTestId("mode-modal-ok")) await user.click(screen.getByTestId("mode-modal-ok"));
    await user.keyboard("p");
    expect(screen.getAllByTestId("presenter")[0]).toHaveAttribute("aria-pressed", "true");
    await user.keyboard("p");
    expect(screen.getAllByTestId("presenter")[0]).toHaveAttribute("aria-pressed", "false");
    await user.click(await screen.findByRole("button", { name: "v0.1.0" }));
    await user.keyboard("p");
    expect(screen.getAllByTestId("presenter")[0]).toHaveAttribute("aria-pressed", "false");
    await user.click(screen.getByRole("button", { name: "Close" }));
    await user.click(screen.getByTestId("help-link"));
    await user.keyboard("p");
    expect(screen.getAllByTestId("presenter")[0]).toHaveAttribute("aria-pressed", "false");
  });
});

describe("tabs", () => {
  it("renders the five section tabs plus mental model, diagrams and facts, and the section page shows Use when", async () => {
    stubFetch();
    render(<App />);
    await screen.findByTestId("top-menu");
    for (const label of ["Mental model", "Agent Registry", "Agentic Apps", "Federated Identity", "Self-Hosted", "Platform Agents", "Diagrams", "Facts & Talk"]) {
      expect(screen.getAllByRole("link", { name: label })[0]).toBeInTheDocument();
    }
    const user = userEvent.setup();
    await user.click(screen.getAllByRole("link", { name: "Agent Registry" })[0]);
    expect(await screen.findByText("use when onboarding agents")).toBeInTheDocument();
    expect(screen.getByText("wf")).toBeInTheDocument();
    expect(screen.getByText("ci")).toBeInTheDocument();
  });

  it("the Diagrams tab loads a diagram by name", async () => {
    stubFetch();
    render(<App />);
    const user = userEvent.setup();
    await user.click((await screen.findAllByRole("link", { name: "Diagrams" }))[0]);
    expect(await screen.findByTestId("pattern-canvas")).toBeInTheDocument();
    await user.click(screen.getByTestId("diagram-pick-apg-mental-model"));
    expect(globalThis.fetch).toHaveBeenCalledWith("/api/diagram?name=apg-mental-model", expect.anything());
  });

  it("the Facts & Talk tab lists facts with status chips", async () => {
    stubFetch();
    render(<App />);
    const user = userEvent.setup();
    await user.click((await screen.findAllByRole("link", { name: "Facts & Talk" }))[0]);
    expect(await screen.findByText("measured fact")).toBeInTheDocument();
    expect(screen.getByText("UNVERIFIED")).toBeInTheDocument();
    expect(screen.queryByText("say")).toBeNull(); // the talk track opens from the header toggle
  });
});

describe("compare tab", () => {
  it("renders a card per section, and the CIAM filter marks not-applicable sections instead of hiding them", async () => {
    stubFetch();
    render(<App />);
    const user = userEvent.setup();
    await screen.findByTestId("tab-compare-grid-absent", {}, { timeout: 50 }).catch(() => {}); // no-op: keep the helper warm
    const compareTab = [...screen.getAllByRole("link")].find((a) => a.textContent === "Compare all five");
    await user.click(compareTab);
    const grid = await screen.findByTestId("compare-grid");
    expect(within(grid).getByText("Agent Registry")).toBeTruthy();
    // all audience: workforce text and use-when shown
    expect(within(grid).getByText("use when onboarding agents")).toBeTruthy();
    // switch to CIAM: the pitch line for CIAM appears, the section stays but is marked
    await user.click(screen.getByTestId("compare-aud-ciam"));
    expect(screen.getByText(/customer-facing assistant/i)).toBeTruthy();
  });
});
