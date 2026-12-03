// App-owned aliases point at the canonical final-UI scale; colours come from the byte-pinned th-bridge.
import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";

const dir = path.dirname(fileURLToPath(import.meta.url));
const read = (file) => fs.readFileSync(path.join(dir, file), "utf8");

describe("final UI tokens", () => {
  it("uses the canonical scale and no app-owned colour palette", () => {
    const css = read("tokens.css");
    expect(css).not.toMatch(/--th-(?:bg|text|border|status-info|status-warning|accent|ok|deny)[\w-]*\s*:/);
    expect(css).not.toMatch(/(?:font-size|radius)[\w-]*:\s*\d+px/);
    expect(css).toContain("--font-size-base: var(--fs-md)");
    expect(css).toContain("--font-size-3xs: var(--fs-xs)");
    expect(css).toContain("--btn-radius: var(--r-md)");
    expect(css).toContain("--th-status-success: var(--status-ok)");
    expect(css).toContain("--th-status-danger-bg: var(--deny-bg)");
    expect(read("main.jsx")).toMatch(/standalone-ui\.css";\s*import "\.\/th-bridge\.css";/);
  });

  it("checks the vendored colour bridge against its hash and canonical source", () => {
    const file = read("th-bridge.css");
    expect(createHash("sha256").update(file).digest("hex")).toBe("69a5861caa05a485e7deff8c3e418ab48938a1eb0309e93a316cb72e148b41d6");
    const [hash, name] = read("th-bridge.css.sha256").trim().split(/\s+/);
    expect(name).toBe("th-bridge.css");
    expect(createHash("sha256").update(file).digest("hex")).toBe(hash);
  });
});
