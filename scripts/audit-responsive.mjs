// Loads pages at phone and desktop widths and reports horizontal overflow and oversized media.
import { chromium } from "playwright-core";
import { readFileSync } from "node:fs";
const list = JSON.parse(readFileSync(process.argv[2], "utf8"));
const widths = (process.argv[3] || "375,1280").split(",").map(Number);
const browser = await chromium.launch({ executablePath: "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", headless: true });
for (const w of widths) {
  const page = await browser.newPage({ viewport: { width: w, height: 900 } });
  for (const item of list) {
    const url = `http://localhost:3001/${item.slug}`;
    let res;
    try { res = await page.goto(url, { waitUntil: "load", timeout: 120000 }); } catch (e) { console.log(w, item.slug, "ERR", e.message.split("\n")[0]); continue; }
    const r = await page.evaluate((vw) => {
      const doc = document.documentElement.scrollWidth;
      const bad = [];
      for (const el of document.querySelectorAll(".legacy-page *")) {
        const b = el.getBoundingClientRect();
        if (b.width === 0) continue;
        if (b.right > vw + 1 || b.left < -1) {
          // skip if inside a scroll container that clips it
          let p = el.parentElement, clipped = false;
          while (p && p !== document.body) { const s = getComputedStyle(p); if (/(auto|scroll|hidden)/.test(s.overflowX)) { const pb = p.getBoundingClientRect(); if (pb.right <= vw + 1 && pb.left >= -1) { clipped = true; break; } } p = p.parentElement; }
          if (!clipped) bad.push(`${el.tagName.toLowerCase()}.${String(el.className).slice(0, 60)} w=${Math.round(b.width)} r=${Math.round(b.right)}`);
        }
      }
      const scrollers = [...document.querySelectorAll(".legacy-page *")].filter((el) => el.scrollWidth > el.clientWidth + 2 && /(auto|scroll)/.test(getComputedStyle(el).overflowX)).map((el) => `${el.tagName.toLowerCase()}.${String(el.className).slice(0, 50)} ${el.clientWidth}/${el.scrollWidth}`);
      const imgs = [...document.querySelectorAll(".legacy-page img")].filter((i) => i.naturalWidth === 0 && i.complete).map((i) => i.getAttribute("src"));
      return { doc, bad: bad.slice(0, 4), nbad: bad.length, scrollers: scrollers.slice(0, 3), broken: imgs.slice(0, 3), nbroken: imgs.length, text: document.querySelector(".legacy-page")?.innerText.trim().length || 0 };
    }, w);
    const flag = r.doc > w + 1 || r.nbad || r.nbroken || r.text < 200;
    console.log(`${flag ? "!!" : "ok"} ${w} ${res?.status()} ${item.slug} doc=${r.doc} text=${r.text} bad=${r.nbad} ${r.bad.join(" | ")} broken=${r.nbroken} ${r.broken.join(",")} scroll=${r.scrollers.join(" ; ")}`);
  }
  await page.close();
}
await browser.close();
