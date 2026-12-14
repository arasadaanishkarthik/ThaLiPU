/**
 * Builds the hostel background images served from `public/hostels/`.
 *
 *   npm run images
 *
 * - Source photos live in `Hostels/<id>.{png,jpg,jpeg,webp}` (not deployed).
 * - Hostels without a photo get an illustrated stand-in in the same style
 *   (red-brick blocks, coloured window frames, trees, sky), drawn below.
 * - Every image is exported as AVIF + WebP (+ a JPEG fallback) at several
 *   widths with content-hashed names, so they can be cached forever.
 * - Writes `src/data/hostels/images.json` (sizes, colour, blur placeholder).
 */
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const SRC_DIR = join(ROOT, "Hostels");
const OUT_DIR = join(ROOT, "public", "hostels");
const MANIFEST = join(ROOT, "src", "data", "hostels", "images.json");
const HOSTEL_IDS = ["bh1", "bh2", "bh3", "bh4", "bh5", "bh6", "bh7", "bh8", "bh9", "bh10"];

/** Widths cover a 2-column phone grid up to a full-width hero on a 2x screen. */
const WIDTHS = [320, 640, 960, 1280, 1600];
const JPEG_WIDTHS = [640, 1280];
const AVIF = { quality: 52, effort: 6, chromaSubsampling: "4:2:0" };
const WEBP = { quality: 74, effort: 6, smartSubsample: true };
const JPEG = { quality: 76, mozjpeg: true, progressive: true };

/* ───────────────────────── Illustrated stand-ins ───────────────────────── */

const W = 1600;
const H = 1200;

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const SCENES = {
  bh3: { sky: "day", layout: "facade" },
  bh5: { sky: "golden", layout: "tower" },
  bh7: { sky: "night", layout: "tower" },
  bh8: { sky: "day", layout: "campus" },
  bh9: { sky: "dusk", layout: "campus" },
  bh10: { sky: "morning", layout: "tower" },
};

const SKIES = {
  day: { top: "#2F6FC4", bottom: "#A8CDEE", tint: "rgba(255,244,225,0.06)", clouds: 0.85, lit: 0 },
  morning: { top: "#7FA9D6", bottom: "#E4ECEF", tint: "rgba(255,250,240,0.10)", clouds: 0.7, lit: 0 },
  golden: { top: "#4F74B3", bottom: "#F6C98F", tint: "rgba(255,170,90,0.14)", clouds: 0.3, lit: 0.12, sun: true },
  dusk: { top: "#2E3363", bottom: "#E5916A", tint: "rgba(120,60,90,0.18)", clouds: 0.35, lit: 0.45 },
  night: { top: "#070D22", bottom: "#24315A", tint: "rgba(10,16,40,0.42)", clouds: 0.15, lit: 0.62 },
};

const FRAME_COLOURS = ["#1E9A9A", "#E58A2B", "#3E9B4F", "#E9C33A", "#2F78C4", "#C9473A", "#E8E4DA"];

function brickPattern(id, base, dark) {
  return `<pattern id="${id}" width="22" height="12" patternUnits="userSpaceOnUse">
    <rect width="22" height="12" fill="${base}"/>
    <rect x="0" y="0" width="10" height="5" fill="${dark}" opacity="0.18"/>
    <rect x="11" y="6" width="10" height="5" fill="${dark}" opacity="0.12"/>
    <path d="M0 5.5H22M0 11.5H22M10.5 0V5.5M21.5 0V5.5M5 6V12M16 6V12" stroke="rgba(235,220,205,0.28)" stroke-width="1"/>
  </pattern>`;
}

function windows(r, x, y, w, h, opts) {
  const { cols, rows, lit, scale = 1 } = opts;
  const padX = w * 0.06;
  const padTop = h * 0.07;
  const cellW = (w - padX * 2) / cols;
  const cellH = Math.min(cellW * 1.05, (h - padTop * 1.4) / rows);
  const ww = cellW * 0.62;
  const wh = cellH * 0.6;
  let out = "";
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const wx = x + padX + col * cellW + (cellW - ww) / 2;
      const wy = y + padTop + row * cellH;
      if (wy + wh > y + h - 8) continue;
      const frame = r() < 0.55 ? FRAME_COLOURS[Math.floor(r() * FRAME_COLOURS.length)] : "#D9D3C8";
      const on = r() < lit;
      const glass = on ? (r() < 0.5 ? "#FFD98C" : "#FBE6B5") : r() < 0.5 ? "#1C2630" : "#2A3440";
      out += `<rect x="${wx.toFixed(1)}" y="${wy.toFixed(1)}" width="${ww.toFixed(1)}" height="${wh.toFixed(1)}" fill="${frame}" rx="${(1.5 * scale).toFixed(1)}"/>`;
      out += `<rect x="${(wx + 3 * scale).toFixed(1)}" y="${(wy + 3 * scale).toFixed(1)}" width="${(ww - 6 * scale).toFixed(1)}" height="${(wh - 6 * scale).toFixed(1)}" fill="${glass}"${on ? ' filter="url(#glow)"' : ""}/>`;
      if (!on && r() < 0.45) {
        // laundry or curtain hint
        const c = FRAME_COLOURS[Math.floor(r() * FRAME_COLOURS.length)];
        out += `<rect x="${(wx + ww * 0.2).toFixed(1)}" y="${(wy + wh * 0.25).toFixed(1)}" width="${(ww * 0.25).toFixed(1)}" height="${(wh * 0.35).toFixed(1)}" fill="${c}" opacity="0.85"/>`;
      }
      if (r() < 0.35) {
        out += `<rect x="${(wx + ww * 0.15).toFixed(1)}" y="${(wy + wh + 2 * scale).toFixed(1)}" width="${(ww * 0.45).toFixed(1)}" height="${(wh * 0.22).toFixed(1)}" fill="#E9E6E0" rx="1"/>`;
      }
    }
  }
  return out;
}

function block(r, x, y, w, h, { lit, cols, rows, brick = "url(#brick)", scale = 1 }) {
  return `<g>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${brick}"/>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#shade)"/>
    <rect x="${x - 4}" y="${y - 10}" width="${w + 8}" height="12" fill="#7E8186"/>
    ${windows(r, x, y, w, h, { cols, rows, lit, scale })}
  </g>`;
}

function stairTower(x, y, w, h, lit) {
  let bands = "";
  for (let by = y + 30; by < y + h - 20; by += 46) {
    bands += `<rect x="${x}" y="${by}" width="${w}" height="10" fill="#B9BBBE"/>`;
    bands += `<rect x="${x + 6}" y="${by + 12}" width="${w - 12}" height="22" fill="${lit > 0.3 ? "#F4E2B0" : "#3B434C"}" opacity="0.9"/>`;
  }
  return `<g><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#8E9297"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#shade)"/>${bands}</g>`;
}

function sign(x, y, n, scale = 1) {
  const w = 230 * scale;
  const h = 64 * scale;
  return `<g>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#C61F2B"/>
    <text x="${x + 14 * scale}" y="${y + 27 * scale}" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="${22 * scale}" fill="#fff">BOYS</text>
    <text x="${x + 14 * scale}" y="${y + 52 * scale}" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="${22 * scale}" fill="#fff">HOSTEL</text>
    <rect x="${x + w - 74 * scale}" y="${y + 8 * scale}" width="${62 * scale}" height="${h - 16 * scale}" fill="#fff"/>
    <text x="${x + w - 43 * scale}" y="${y + 46 * scale}" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="${(n >= 10 ? 27 : 34) * scale}" fill="#C61F2B">${n}</text>
  </g>`;
}

function tree(r, cx, baseY, size, night) {
  const greens = night ? ["#14301C", "#1C3F24", "#25502D", "#2F6337"] : ["#2D6A2A", "#3E8A33", "#5BAA3E", "#8CCB54"];
  let out = `<rect x="${cx - size * 0.05}" y="${baseY - size * 0.9}" width="${size * 0.1}" height="${size * 0.9}" fill="${night ? "#1B1510" : "#4A3424"}"/>`;
  const blobs = 26;
  for (let i = 0; i < blobs; i++) {
    const a = r() * Math.PI * 2;
    const d = r() * size * 0.55;
    const rr = size * (0.18 + r() * 0.22);
    const x = cx + Math.cos(a) * d;
    const y = baseY - size * 1.05 + Math.sin(a) * d * 0.8;
    const shade = greens[Math.min(greens.length - 1, Math.floor(((y - (baseY - size * 1.6)) / (size * 1.1)) * -2 + 3 + r()))] ?? greens[1];
    out += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${rr.toFixed(1)}" fill="${shade}"/>`;
  }
  // highlights
  for (let i = 0; i < 10; i++) {
    const x = cx + (r() - 0.5) * size * 0.9;
    const y = baseY - size * 1.25 + (r() - 0.5) * size * 0.6;
    out += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(size * (0.06 + r() * 0.08)).toFixed(1)}" fill="${greens[3]}" opacity="0.7"/>`;
  }
  return `<g>${out}</g>`;
}

function clouds(r, amount) {
  let out = "";
  const n = Math.round(5 * amount);
  for (let i = 0; i < n; i++) {
    const x = r() * W;
    const y = 80 + r() * 360;
    const s = 80 + r() * 160;
    out += `<ellipse cx="${x}" cy="${y}" rx="${s * 1.8}" ry="${s * 0.35}" fill="#fff" opacity="${(0.35 + r() * 0.35) * amount}"/>`;
    out += `<ellipse cx="${x + s * 0.6}" cy="${y - s * 0.18}" rx="${s}" ry="${s * 0.32}" fill="#fff" opacity="${(0.3 + r() * 0.3) * amount}"/>`;
  }
  return `<g filter="url(#soft)">${out}</g>`;
}

function illustration(id) {
  const n = Number(id.replace(/\D/g, ""));
  const scene = SCENES[id] ?? { sky: "day", layout: "facade" };
  const sky = SKIES[scene.sky];
  const night = scene.sky === "night";
  const r = rng(n * 7919);
  const lit = sky.lit;
  let body = "";

  if (scene.layout === "facade") {
    // Close-up of a long brick facade, like Boys Hostel 1.
    const top = 70;
    const xs = [-40, 420, 560, 1060, 1200];
    body += block(r, xs[0], top, 460, H, { lit, cols: 4, rows: 9, scale: 1.4 });
    body += stairTower(xs[1], top - 30, 140, H, lit);
    body += block(r, xs[2], top, 500, H, { lit, cols: 4, rows: 9, scale: 1.4 });
    body += stairTower(xs[3], top - 30, 140, H, lit);
    body += block(r, xs[4], top, 440, H, { lit, cols: 4, rows: 9, scale: 1.4 });
    body += sign(600, top + 30, n, 1.25);
    let front = "";
    for (let i = 0; i < 5; i++) front += tree(r, 120 + i * 340 + r() * 80, H + 90, 240 + r() * 70, night);
    body += `<g filter="url(#dof)">${front}</g>`;
  } else if (scene.layout === "tower") {
    // A tall block framed by trees, like Boys Hostel 2 and 6.
    const bx = 470;
    const top = 250;
    body += block(r, 980, top + 260, 520, H, { lit: lit * 0.8, cols: 5, rows: 8, brick: "url(#brickFar)" });
    body += block(r, bx, top, 520, H, { lit, cols: 4, rows: 12, scale: 1.2 });
    body += stairTower(bx + 520, top + 40, 120, H, lit);
    body += sign(bx + 40, top + 40, n, 1.2);
    body += tree(r, 90, H + 40, 440, night);
    body += tree(r, 1500, H + 80, 420, night);
    let front = "";
    for (let i = 0; i < 4; i++) front += tree(r, 380 + i * 280 + r() * 60, H + 190, 240 + r() * 60, night);
    body += `<g filter="url(#dof)">${front}</g>`;
  } else {
    // Wide campus view across a lawn, like Boys Hostel 4.
    const horizon = 930;
    const blocks = [
      [40, 280, 380], [350, 310, 300], [660, 300, 420], [950, 330, 330], [1270, 320, 370],
    ];
    for (const [x, w, h] of blocks) {
      const y = horizon - h - 140;
      body += block(r, x, y, w, h + 140, { lit, cols: 6, rows: 9, scale: 0.7 });
      if (r() < 0.6) body += stairTower(x + w - 50, y + 10, 50, h + 130, lit);
    }
    body += sign(690, horizon - 540, n, 0.8);
    body += `<rect x="0" y="${horizon}" width="${W}" height="${H - horizon}" fill="url(#lawn)"/>`;
    for (let sx = -200; sx < W; sx += 160) {
      body += `<path d="M${sx} ${H} L${sx + 120} ${horizon} L${sx + 180} ${horizon} L${sx + 80} ${H} Z" fill="#fff" opacity="0.05"/>`;
    }
    for (let i = 0; i < 9; i++) body += tree(r, 40 + i * 190 + r() * 60, horizon + 8, 90 + r() * 50, night);
  }

  const sun = sky.sun
    ? `<circle cx="1250" cy="620" r="260" fill="#FFE2A8" opacity="0.55" filter="url(#glowBig)"/>`
    : "";
  const moon = night
    ? `<circle cx="1180" cy="190" r="46" fill="#FFF6DA" filter="url(#glowBig)"/><circle cx="1180" cy="190" r="44" fill="#FFF9E8"/>`
    : "";

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky.top}"/><stop offset="1" stop-color="${sky.bottom}"/></linearGradient>
    <linearGradient id="shade" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity="0.18"/><stop offset="0.35" stop-color="#fff" stop-opacity="0.04"/><stop offset="1" stop-color="#000" stop-opacity="0.22"/></linearGradient>
    <linearGradient id="lawn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${night ? "#1D3320" : "#6FA83E"}"/><stop offset="1" stop-color="${night ? "#0E1A10" : "#3F7A2A"}"/></linearGradient>
    ${brickPattern("brick", night ? "#5E2E24" : "#A2513A", "#5A2418")}
    ${brickPattern("brickFar", night ? "#4C2A24" : "#B87A66", "#7A4A3C")}
    <filter id="soft" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="18"/></filter>
    <filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    <filter id="dof" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.2"/></filter>
    <filter id="glowBig" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="28"/></filter>
    <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 0.5  0 0 0 0 0.45  0 0 0 0 0.4  0 0 0 0.5 0"/></filter>
    <radialGradient id="vignette" cx="0.5" cy="0.45" r="0.75"><stop offset="0.6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.35"/></radialGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#sky)"/>
  ${moon}
  ${sun}
  ${clouds(r, sky.clouds)}
  ${body}
  <rect width="${W}" height="${H}" fill="${sky.tint}"/>
  <rect width="${W}" height="${H}" filter="url(#grain)" opacity="0.18"/>
  <rect width="${W}" height="${H}" fill="url(#vignette)"/>
</svg>`;
}

/* ───────────────────────── Export pipeline ───────────────────────── */

function findSource(id) {
  if (!existsSync(SRC_DIR)) return null;
  const candidates = readdirSync(SRC_DIR)
    .filter((f) => new RegExp(`^${id}\\.(png|jpe?g|webp)$`, "i").test(f))
    .map((f) => join(SRC_DIR, f))
    .sort((a, b) => statSync(b).size - statSync(a).size); // highest-quality original first
  return candidates[0] ?? null;
}

async function exportImage(id, input) {
  const base = sharp(input).rotate();
  const { data: master, info } = await base.toColourspace("srgb").png().toBuffer({ resolveWithObject: true });
  const hash = createHash("sha1").update(master).digest("hex").slice(0, 8);
  const maxW = info.width;
  const widths = [...new Set(WIDTHS.filter((w) => w < maxW).concat(Math.min(maxW, WIDTHS.at(-1))))].sort((a, b) => a - b);
  const jpegWidths = JPEG_WIDTHS.map((w) => Math.min(w, maxW)).filter((w, i, a) => a.indexOf(w) === i);
  const entry = { width: info.width, height: info.height, avif: [], webp: [], jpg: [] };
  let bytes = 0;

  const write = async (fmt, w, opts) => {
    const name = `${id}-${hash}-${w}.${fmt}`;
    const buf = await sharp(master)
      .resize({ width: w, withoutEnlargement: true })
      .toFormat(fmt === "jpg" ? "jpeg" : fmt, opts)
      .toBuffer();
    writeFileSync(join(OUT_DIR, name), buf);
    bytes += buf.length;
    return [w, `/hostels/${name}`];
  };

  for (const w of widths) {
    entry.avif.push(await write("avif", w, AVIF));
    entry.webp.push(await write("webp", w, WEBP));
  }
  for (const w of jpegWidths) entry.jpg.push(await write("jpg", w, JPEG));

  const { dominant } = await sharp(master).stats();
  entry.color = `rgb(${dominant.r}, ${dominant.g}, ${dominant.b})`;
  const blur = await sharp(master).resize({ width: 24 }).blur(1.2).webp({ quality: 40 }).toBuffer();
  entry.blur = `data:image/webp;base64,${blur.toString("base64")}`;
  return { entry, bytes };
}

async function main() {
  // `--preview <dir>`: only render the illustrated stand-ins as JPEGs to look at.
  const previewAt = process.argv.indexOf("--preview");
  if (previewAt !== -1) {
    const dir = process.argv[previewAt + 1];
    mkdirSync(dir, { recursive: true });
    for (const id of Object.keys(SCENES)) {
      await sharp(Buffer.from(illustration(id))).resize({ width: 800 }).jpeg({ quality: 80 }).toFile(join(dir, `${id}.jpg`));
    }
    console.log(`previews written to ${dir}`);
    return;
  }

  const before = existsSync(OUT_DIR)
    ? readdirSync(OUT_DIR).reduce((n, f) => n + statSync(join(OUT_DIR, f)).size, 0)
    : 0;
  rmSync(OUT_DIR, { recursive: true, force: true });
  mkdirSync(OUT_DIR, { recursive: true });

  const manifest = {};
  let total = 0;
  for (const id of HOSTEL_IDS) {
    const src = findSource(id);
    const input = src ? readFileSync(src) : Buffer.from(illustration(id));
    const { entry, bytes } = await exportImage(id, input);
    manifest[id] = { ...entry, kind: src ? "photo" : "illustration" };
    total += bytes;
    const largestWebp = entry.webp.at(-1)[0];
    console.log(`${id.padEnd(5)} ${src ? "photo       " : "illustration"} ${entry.width}x${entry.height}  -> ${(bytes / 1024).toFixed(0)} KB across ${entry.avif.length + entry.webp.length + entry.jpg.length} files (max ${largestWebp}px)`);
  }

  writeFileSync(MANIFEST, JSON.stringify(manifest, null, 2) + "\n");
  console.log(`\npublic/hostels before: ${(before / 1024 / 1024).toFixed(2)} MB, after: ${(total / 1024 / 1024).toFixed(2)} MB`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
