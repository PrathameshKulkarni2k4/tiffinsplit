"use client";

import * as React from "react";

/**
 * Liquid glass refraction - Chromium only.
 *
 * iOS 26's Liquid Glass is a native lens. On the web the closest equivalent is
 * an SVG feDisplacementMap applied through backdrop-filter: url() - it bends
 * the pixels behind the element instead of only blurring them.
 *
 * Only Chromium renders it. Safari has had a bug open since 2022 and draws
 * nothing; Firefox accepts it and does not draw non-GPU filters. @supports
 * cannot be used to tell them apart - every engine reports url() as supported -
 * so this checks the engine directly, and only then sets data-refraction on
 * <html>, which is what turns the refraction CSS rule on.
 *
 * The displacement map must match the element's size: grey (128) in the middle
 * means "stay put", and near the rim it pushes pixels along the edge normal.
 */

const TARGETS = [
  { id: "app-header", filter: "lg-refract-header" },
  { id: "tab-bar", filter: "lg-refract-tabbar" },
] as const;

/** How deep the bending reaches in from the edge, and how far it shifts. */
const BEZEL = 18;
const SCALE = 26;

function makeMap(w: number, h: number): string {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  if (!ctx) return "";
  const img = ctx.createImageData(w, h);
  const d = img.data;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      const dl = x;
      const dr = w - 1 - x;
      const dt = y;
      const db = h - 1 - y;
      const m = Math.min(dl, dr, dt, db);
      let ox = 0;
      let oy = 0;
      if (m < BEZEL) {
        const t = 1 - m / BEZEL;
        const k = t * t;
        if (m === dl) ox = k;
        else if (m === dr) ox = -k;
        else if (m === dt) oy = k;
        else if (m === db) oy = -k;
      }
      d[i] = 128 + ox * 127;
      d[i + 1] = 128 + oy * 127;
      d[i + 2] = 128;
      d[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return c.toDataURL();
}

export default function GlassRefraction() {
  const [on, setOn] = React.useState(false);

  React.useEffect(() => {
    const uaData = (
      navigator as Navigator & { userAgentData?: { brands?: { brand: string }[] } }
    ).userAgentData;
    const isChromium =
      !!uaData?.brands?.some((b) => b.brand === "Chromium") &&
      !/iPhone|iPad|iPod/i.test(navigator.userAgent);
    if (!isChromium) return;

    function paint() {
      let any = false;
      for (const t of TARGETS) {
        const el = document.getElementById(t.id);
        const fe = document.querySelector<SVGFEImageElement>(`#${t.filter} feImage`);
        if (!el || !fe) continue;
        const r = el.getBoundingClientRect();
        const w = Math.round(r.width);
        const h = Math.round(r.height);
        if (w < 8 || h < 8) continue;
        fe.setAttribute("width", String(w));
        fe.setAttribute("height", String(h));
        fe.setAttribute("href", makeMap(w, h));
        any = true;
      }
      if (any) setOn(true);
    }

    paint();
    let t: number | undefined;
    const onResize = () => {
      window.clearTimeout(t);
      t = window.setTimeout(paint, 200);
    };
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
      window.clearTimeout(t);
    };
  }, []);

  React.useEffect(() => {
    if (on) document.documentElement.setAttribute("data-refraction", "");
    return () => document.documentElement.removeAttribute("data-refraction");
  }, [on]);

  return (
    <svg
      width="0"
      height="0"
      aria-hidden="true"
      style={{ position: "absolute", overflow: "hidden" }}
    >
      {TARGETS.map((t) => (
        <filter key={t.filter} id={t.filter} colorInterpolationFilters="sRGB">
          <feImage x="0" y="0" preserveAspectRatio="none" result="map" />
          <feDisplacementMap
            in="SourceGraphic"
            in2="map"
            scale={SCALE}
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
      ))}
    </svg>
  );
}
