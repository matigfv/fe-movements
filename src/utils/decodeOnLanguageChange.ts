import type { i18n } from "i18next";

export const DECODE_MS = 700;
const GLYPH_MS = 45;

const POOLS = ["ijlft", "I1", "mw", "MW", "acdeghknopqrsuvxyzb", "ABCDEFGHJKLNOPQRSTUVXYZ", "023456789"];
const SKIP = "script, style, textarea, input, [aria-live], [role=alert], [role=status], [role=log]";

function scramble(char: string, index: number, step: number): string {
  const base = char.normalize("NFD")[0];
  const pool = POOLS.find((p) => p.includes(base));
  return pool ? pool[(index * 7 + step * 11) % pool.length] : char;
}

function textNodes(): Text[] {
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const nodes: Text[] = [];
  while (walker.nextNode()) {
    const node = walker.currentNode as Text;
    if (node.data.trim() && !node.parentElement?.closest(SKIP)) nodes.push(node);
  }
  return nodes;
}

export function decodeOnLanguageChange(instance: i18n): () => void {
  let request = 0;
  let running: { node: Text; text: string; shown: string }[] = [];

  const finish = () => {
    cancelAnimationFrame(request);
    for (const { node, text, shown } of running) if (node.data === shown) node.data = text;
    running = [];
  };

  const onLanguageChanged = () => {
    finish();
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const before = new Map(textNodes().map((node) => [node, node.data]));

    let start: number | undefined;
    const tick = (now: number) => {
      if (start === undefined) {
        start = now;
        running = textNodes()
          .filter((node) => before.get(node) !== node.data)
          .map((node) => ({ node, text: node.data, shown: node.data }));
      }
      const progress = Math.min((now - start) / DECODE_MS, 1);
      const step = Math.floor((now - start) / GLYPH_MS);
      running = running.filter(({ node, shown }) => node.data === shown);
      for (const item of running) {
        const revealed = Math.floor(item.text.length * progress);
        item.shown =
          item.text.slice(0, revealed) +
          Array.from(item.text.slice(revealed), (char, i) => scramble(char, revealed + i, step)).join("");
        item.node.data = item.shown;
      }
      if (progress < 1) request = requestAnimationFrame(tick);
      else running = [];
    };
    request = requestAnimationFrame(tick);
  };

  instance.on("languageChanged", onLanguageChanged);
  return () => {
    instance.off("languageChanged", onLanguageChanged);
    finish();
  };
}
