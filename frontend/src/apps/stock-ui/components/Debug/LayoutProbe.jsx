import { useEffect } from "react";
function getBox(name, selector) {
  const el = document.querySelector(selector);
  if (!el) return { name, missing: true };

  const r = el.getBoundingClientRect();
  const cs = window.getComputedStyle(el);

  return {
    name,

    // box
    x: Math.round(r.x),
    y: Math.round(r.y),
    width: Math.round(r.width),
    height: Math.round(r.height),

    // scroll
    scrollHeight: el.scrollHeight,
    scrollWidth: el.scrollWidth,
    clientHeight: el.clientHeight,
    clientWidth: el.clientWidth,

    // 🔥 ADD THIS
    overflowY: cs.overflowY,
    overflowX: cs.overflowX,
    display: cs.display,
    position: cs.position,

    // 🔥 CRITICAL
    computedHeight: cs.height,
    computedMinHeight: cs.minHeight,
    computedMaxHeight: cs.maxHeight,
  };
}
export default function LayoutProbe() {
  useEffect(() => {
    const run = async () => {
      const payload = {
        viewport: {
          innerWidth: window.innerWidth,
          innerHeight: window.innerHeight,
          clientWidth: document.documentElement.clientWidth,
          clientHeight: document.documentElement.clientHeight,
          screenWidth: window.screen.width,
          screenHeight: window.screen.height,
          devicePixelRatio: window.devicePixelRatio,
        },
        components: [
          getBox("app-grid", ".app-grid"),
          getBox("header", ".header"),
          getBox("searchbar", ".searchbar"),
          getBox("store-area", ".store-area"),
          getBox("cards-wrapper", ".cards-wrapper"),
          getBox("bottom-panel", ".bottom-panel"),
          getBox("left-col", ".left-col"),
          getBox("center-col", ".center-col"),
          getBox("right-col", ".right-col"),
          getBox("footer", ".footer"),
        ],
        rootChain: [
          getBox("html", "html"),
          getBox("body", "body"),
          getBox("root", "#root"),
        ],
      };

      try {
        const res = await fetch("http://127.0.0.1:8765/log-layout", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

        const data = await res.json();
        console.log("layout log saved:", data);
      } catch (err) {
        console.error("layout log failed:", err);
      }
    };

    const id = setTimeout(run, 700);
    return () => clearTimeout(id);
  }, []);

  return null;
}
