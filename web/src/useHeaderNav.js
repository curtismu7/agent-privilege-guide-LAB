import { useLayoutEffect, useRef, useState } from "react";

// Keep all nine destinations in one horizontal, scrollable nav only while they
// fit beside the brand and tools. Otherwise the same links live in the shared
// sheet. Measure the header's own content: Text size 200% must fold too.
export function useHeaderNav(ready) {
  const header = useRef(null);
  const nav = useRef(null);
  const [inline, setInline] = useState(true);

  useLayoutEffect(() => {
    if (!ready) return undefined;
    const bar = header.current;
    const links = nav.current;
    if (!bar || !links || typeof ResizeObserver === "undefined") return undefined;
    let frame = 0;
    const fit = () => {
      const width = bar.getBoundingClientRect().width;
      const rootSize = parseFloat(getComputedStyle(document.documentElement).fontSize);
      // Nine tabs have a keyboard-scrollable inline strip on desktop. At 150%
      // text and above, the shared sheet is more usable than a sliver of it.
      const next = width > 899 && rootSize < 24 ? "inline" : "sheet";
      bar.dataset.nav = next;
      setInline(next === "inline");
    };
    const schedule = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(fit); };
    const observer = new ResizeObserver(schedule);
    for (const element of [bar, links, links.parentElement, bar.querySelector(".shell-brand")]) if (element) observer.observe(element);
    schedule();
    fit();
    return () => { cancelAnimationFrame(frame); observer.disconnect(); };
  }, [ready]);

  return { header, nav, inline };
}
