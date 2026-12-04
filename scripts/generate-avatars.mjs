/**
 * Generates illustrated, deterministic SVG portraits for every seeded profile
 * (plus the demo user). No external images, so nothing can 404 at runtime.
 *
 *   node scripts/generate-avatars.mjs
 */
import { writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const outDir = join(dirname(fileURLToPath(import.meta.url)), "..", "public", "avatars");
mkdirSync(outDir, { recursive: true });

const SKIN = ["#F2CBA7", "#E4B08A", "#D39A72", "#BC8058", "#A06B47", "#8A5638"];
const HAIR = ["#17110F", "#2A1C16", "#3B271C", "#4D3324", "#6B4530", "#221816"];
const BACKDROPS = [
  ["#FFD6C9", "#FF9EAE"],
  ["#D9E7FF", "#A9C1FF"],
  ["#FCE7B2", "#F7B98B"],
  ["#D4F1E4", "#8FD3B6"],
  ["#EAD9FF", "#BFA2F2"],
  ["#FFE0EC", "#F49AC1"],
  ["#D7F0F7", "#89C9DE"],
  ["#F5E1D3", "#D9A88A"],
];
const CLOTHES = [
  "#2F2A44",
  "#E8436E",
  "#1F6F78",
  "#F2F0EB",
  "#3D5A80",
  "#7A4E9E",
  "#C9733F",
  "#1B1420",
  "#5B8C5A",
  "#B23A48",
];

// [hairStyle, extras...] per profile, in seed order (profile_001 … profile_032)
const LOOKS = [
  ["sidepart", "stubble"],
  ["long", "earrings"],
  ["short"],
  ["ponytail", "glasses"],
  ["bun", "earrings"],
  ["long"],
  ["curly", "beard"],
  ["bob"],
  ["sidepart", "beard"],
  ["bun", "glasses"],
  ["short", "glasses"],
  ["curlylong", "earrings"],
  ["curly", "stubble"],
  ["bob", "glasses"],
  ["buzz", "stubble"],
  ["long", "earrings"],
  ["sidepart"],
  ["ponytail"],
  ["short", "beard"],
  ["long"],
  ["curly", "beard"],
  ["bun", "glasses"],
  ["sidepart", "stubble"],
  ["ponytail", "earrings"],
  ["short"],
  ["curlylong"],
  ["buzz", "glasses"],
  ["bob", "earrings"],
  ["sidepart", "glasses"],
  ["long", "earrings"],
  ["curly", "beard"],
  ["bun"],
];

const pick = (arr, i, salt = 0) => arr[(i * 7 + salt * 3) % arr.length];

function curls(cx, cy, radius, from, to, count, r, color) {
  let out = "";
  for (let k = 0; k < count; k++) {
    const a = ((from + ((to - from) * k) / (count - 1)) * Math.PI) / 180;
    out += `<circle cx="${(cx + Math.cos(a) * radius).toFixed(1)}" cy="${(cy + Math.sin(a) * radius).toFixed(1)}" r="${r}" fill="${color}"/>`;
  }
  return out;
}

function hairLayers(style, hair) {
  const fringe = `<path d="M128 208 C122 140 168 110 205 112 C248 114 282 142 272 208 C258 172 232 154 200 154 C172 156 146 174 128 208 Z" fill="${hair}"/>`;
  const longBack = `<path d="M118 205 C108 118 170 98 205 100 C252 102 294 130 284 210 L296 410 C262 432 138 432 104 410 Z" fill="${hair}"/>`;
  const locks = `<path d="M134 200 C118 262 116 336 126 412 L160 404 C150 334 150 262 152 214 Z" fill="${hair}"/><path d="M266 200 C282 262 284 336 274 412 L240 404 C250 334 250 262 248 214 Z" fill="${hair}"/>`;
  switch (style) {
    case "long":
      return { back: longBack, front: fringe + locks };
    case "curlylong":
      return {
        back: longBack + curls(200, 250, 105, 140, 400, 22, 30, hair),
        front: curls(200, 200, 74, 195, 345, 11, 24, hair),
      };
    case "bob":
      return {
        back: `<path d="M116 210 C106 120 170 98 205 100 C252 102 296 130 284 214 L290 300 C250 316 150 316 110 300 Z" fill="${hair}"/>`,
        front: `<path d="M126 214 C120 136 170 108 205 110 C250 112 284 140 274 214 C262 180 240 150 196 150 C168 168 150 176 126 214 Z" fill="${hair}"/>`,
      };
    case "bun":
      return {
        back: `<circle cx="200" cy="104" r="36" fill="${hair}"/>`,
        front: `<path d="M130 206 C126 146 166 118 202 118 C242 118 278 146 270 206 C256 176 232 160 200 160 C170 160 146 176 130 206 Z" fill="${hair}"/>`,
      };
    case "ponytail":
      return {
        back: `<path d="M262 160 C318 170 330 260 300 330 C292 290 282 240 258 210 Z" fill="${hair}"/>`,
        front: `<path d="M128 208 C122 142 166 114 204 114 C246 116 280 142 272 206 C256 176 230 160 200 160 C170 160 146 176 128 208 Z" fill="${hair}"/>`,
      };
    case "curly":
      return { back: "", front: curls(200, 196, 72, 175, 365, 13, 24, hair) };
    case "buzz":
      return {
        back: "",
        front: `<path d="M134 196 C132 144 168 124 200 124 C234 124 268 144 266 196 C250 172 228 164 200 164 C172 164 150 172 134 196 Z" fill="${hair}" opacity="0.85"/>`,
      };
    case "sidepart":
      return {
        back: "",
        front: `<path d="M126 218 C116 138 170 106 212 110 C260 114 286 150 274 218 C268 188 258 170 242 160 C212 176 172 172 152 160 C138 176 130 196 126 218 Z" fill="${hair}"/>`,
      };
    default: // short
      return {
        back: "",
        front: `<path d="M128 210 C122 140 165 112 205 114 C250 116 280 145 272 212 C262 180 245 160 215 158 C185 156 150 170 128 210 Z" fill="${hair}"/>`,
      };
  }
}

function portrait(i, look, idSuffix) {
  const skin = pick(SKIN, i);
  const shade = "#000";
  const hair = pick(HAIR, i, 1);
  const [bg1, bg2] = pick(BACKDROPS, i, 2);
  const cloth = pick(CLOTHES, i, 3);
  const [style, ...extras] = look;
  const { back, front } = hairLayers(style, hair);
  const has = (x) => extras.includes(x);
  const id = `p${idSuffix}`;

  const beard = has("beard")
    ? `<path d="M136 236 C140 302 170 332 200 334 C230 332 260 302 264 236 C256 270 238 290 200 292 C162 290 144 270 136 236 Z" fill="${hair}"/><path d="M178 266 C188 258 212 258 222 266 C212 270 188 270 178 266 Z" fill="${hair}"/>`
    : has("stubble")
      ? `<path d="M142 244 C148 284 172 299 200 300 C228 299 252 284 258 244 C250 270 234 284 200 286 C166 284 150 270 142 244 Z" fill="${hair}" opacity="0.22"/>`
      : "";
  const glasses = has("glasses")
    ? `<g fill="#ffffff" fill-opacity="0.18" stroke="#1B1420" stroke-width="4"><rect x="152" y="204" width="44" height="34" rx="12"/><rect x="204" y="204" width="44" height="34" rx="12"/></g><path d="M196 218 h8" stroke="#1B1420" stroke-width="4"/>`
    : "";
  const earrings = has("earrings")
    ? `<circle cx="131" cy="252" r="5" fill="#F4C542"/><circle cx="269" cy="252" r="5" fill="#F4C542"/>`
    : "";

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="30 40 340 425" width="800" height="1000" role="img">
  <defs>
    <linearGradient id="bg-${id}" x1="0" y1="0" x2="0.6" y2="1">
      <stop offset="0" stop-color="${bg1}"/><stop offset="1" stop-color="${bg2}"/>
    </linearGradient>
    <radialGradient id="glow-${id}" cx="0.5" cy="0.4" r="0.6">
      <stop offset="0" stop-color="#ffffff" stop-opacity="0.55"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="400" height="500" fill="url(#bg-${id})"/>
  <circle cx="200" cy="210" r="190" fill="url(#glow-${id})"/>
  <circle cx="${330 - (i % 4) * 30}" cy="${70 + (i % 3) * 20}" r="46" fill="#ffffff" opacity="0.22"/>
  <circle cx="${60 + (i % 5) * 12}" cy="${380 - (i % 4) * 30}" r="26" fill="#ffffff" opacity="0.16"/>
  ${back}
  <rect x="172" y="268" width="56" height="96" rx="24" fill="${skin}"/>
  <rect x="172" y="268" width="56" height="40" fill="${shade}" opacity="0.08"/>
  <path d="M36 520 C36 410 104 356 200 356 C296 356 364 410 364 520 Z" fill="${cloth}"/>
  <path d="M166 356 Q200 404 234 356 Z" fill="${skin}"/>
  <ellipse cx="131" cy="230" rx="12" ry="18" fill="${skin}"/>
  <ellipse cx="269" cy="230" rx="12" ry="18" fill="${skin}"/>
  <ellipse cx="200" cy="216" rx="70" ry="84" fill="${skin}"/>
  <circle cx="166" cy="254" r="12" fill="#E8436E" opacity="0.14"/>
  <circle cx="234" cy="254" r="12" fill="#E8436E" opacity="0.14"/>
  ${beard}
  <path d="M160 196 q14 -9 28 -2" stroke="${hair}" stroke-width="5" stroke-linecap="round" fill="none"/>
  <path d="M212 194 q14 -7 28 2" stroke="${hair}" stroke-width="5" stroke-linecap="round" fill="none"/>
  <ellipse cx="174" cy="221" rx="6" ry="7" fill="#24160F"/><circle cx="176" cy="218" r="2" fill="#fff"/>
  <ellipse cx="226" cy="221" rx="6" ry="7" fill="#24160F"/><circle cx="228" cy="218" r="2" fill="#fff"/>
  <path d="M201 228 C197 246 194 254 204 256" stroke="${shade}" stroke-opacity="0.22" stroke-width="3.5" stroke-linecap="round" fill="none"/>
  <path d="M182 272 C192 286 210 286 220 272 C210 278 192 278 182 272 Z" fill="#9A3A47" stroke="#9A3A47" stroke-width="3" stroke-linejoin="round"/>
  ${front}
  ${earrings}
  ${glasses}
</svg>
`;
}

LOOKS.forEach((look, idx) => {
  const id = `profile_${String(idx + 1).padStart(3, "0")}`;
  writeFileSync(join(outDir, `${id}.svg`), portrait(idx + 1, look, idx + 1));
});
writeFileSync(join(outDir, "you.svg"), portrait(41, ["curly", "glasses"], "you"));

console.log(`Generated ${LOOKS.length + 1} SVG portraits in public/avatars/`);
