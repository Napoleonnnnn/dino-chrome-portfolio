import * as THREE from 'three';

/** Small cache so each sign/texture is drawn once. */
const cache = new Map<string, THREE.CanvasTexture>();

function make(key: string, w: number, h: number, draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void) {
  const hit = cache.get(key);
  if (hit) return hit;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  draw(ctx, w, h);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  cache.set(key, tex);
  return tex;
}

const FONT = "'Space Grotesk', 'Segoe UI', system-ui, sans-serif";

export interface SignStyle {
  bg: string;
  fg: string;
  border?: string;
  sub?: string;
  vertical?: boolean;
  font?: number;
}

/** A shop sign: bold title, optional subtitle, optional border. Vertical signs stack letters. */
export function signTexture(text: string, s: SignStyle) {
  const vertical = s.vertical ?? false;
  const w = vertical ? 160 : 768;
  const h = vertical ? 768 : 220;
  return make(`sign:${text}:${JSON.stringify(s)}`, w, h, (ctx) => {
    ctx.fillStyle = s.bg;
    ctx.fillRect(0, 0, w, h);
    if (s.border) {
      ctx.strokeStyle = s.border;
      ctx.lineWidth = 14;
      ctx.strokeRect(14, 14, w - 28, h - 28);
    }
    ctx.fillStyle = s.fg;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (vertical) {
      const chars = [...text];
      const size = s.font ?? Math.min(110, (h - 80) / chars.length);
      ctx.font = `800 ${size}px ${FONT}`;
      chars.forEach((c, i) => ctx.fillText(c, w / 2, 40 + size / 2 + i * size));
    } else {
      const size = s.font ?? 120;
      ctx.font = `800 ${size}px ${FONT}`;
      ctx.fillText(text, w / 2, s.sub ? h * 0.42 : h / 2, w - 60);
      if (s.sub) {
        ctx.font = `600 38px ${FONT}`;
        ctx.globalAlpha = 0.8;
        ctx.fillText(s.sub, w / 2, h * 0.8, w - 60);
        ctx.globalAlpha = 1;
      }
    }
  });
}

/** Corrugated rolling shutter (rolling door) — a staple of Indonesian ruko. */
export function shutterTexture(color: string) {
  return make(`shutter:${color}`, 256, 256, (ctx, w, h) => {
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 12) {
      ctx.fillStyle = 'rgba(0,0,0,0.18)';
      ctx.fillRect(0, y, w, 3);
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.fillRect(0, y + 3, w, 2);
    }
    // a little grime near the bottom
    const g = ctx.createLinearGradient(0, h * 0.6, 0, h);
    g.addColorStop(0, 'rgba(60,40,20,0)');
    g.addColorStop(1, 'rgba(60,40,20,0.35)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });
}

/** Striped awning fabric. */
export function stripeTexture(a: string, b: string) {
  return make(`stripe:${a}:${b}`, 256, 64, (ctx, w, h) => {
    const n = 8;
    for (let i = 0; i < n; i++) {
      ctx.fillStyle = i % 2 ? b : a;
      ctx.fillRect((i * w) / n, 0, w / n, h);
    }
  });
}

/** Plastered wall with subtle stains, cracks and edge grime — makes flat boxes feel lived-in. */
export function wallTexture(base: string, seed = 1) {
  return make(`wall:${base}:${seed}`, 512, 512, (ctx, w, h) => {
    let r = seed * 9301;
    const rnd = () => ((r = (r * 9301 + 49297) % 233280) / 233280);
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 40; i++) {
      ctx.fillStyle = `rgba(90,70,50,${0.02 + rnd() * 0.04})`;
      const x = rnd() * w, y = rnd() * h, s = 20 + rnd() * 90;
      ctx.beginPath();
      ctx.ellipse(x, y, s, s * (0.4 + rnd()), rnd() * 3, 0, Math.PI * 2);
      ctx.fill();
    }
    // rain streaks
    for (let i = 0; i < 14; i++) {
      const x = rnd() * w;
      const g = ctx.createLinearGradient(0, 0, 0, h * (0.2 + rnd() * 0.4));
      g.addColorStop(0, 'rgba(60,45,30,0.18)');
      g.addColorStop(1, 'rgba(60,45,30,0)');
      ctx.fillStyle = g;
      ctx.fillRect(x, 0, 3 + rnd() * 6, h);
    }
    // hairline cracks
    ctx.strokeStyle = 'rgba(60,45,30,0.25)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 3; i++) {
      let x = rnd() * w, y = rnd() * h;
      ctx.beginPath();
      ctx.moveTo(x, y);
      for (let k = 0; k < 6; k++) {
        x += (rnd() - 0.5) * 40;
        y += rnd() * 30;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    // ground grime
    const g = ctx.createLinearGradient(0, h * 0.85, 0, h);
    g.addColorStop(0, 'rgba(60,45,30,0)');
    g.addColorStop(1, 'rgba(60,45,30,0.3)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });
}

/** Clay roof tiles. */
export function tileTexture(color: string) {
  return make(`tile:${color}`, 256, 256, (ctx, w, h) => {
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, w, h);
    const rows = 8, cols = 6;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = (c + (r % 2) * 0.5) * (w / cols);
        const y = r * (h / rows);
        const g = ctx.createLinearGradient(0, y, 0, y + h / rows);
        g.addColorStop(0, 'rgba(255,255,255,0.12)');
        g.addColorStop(1, 'rgba(0,0,0,0.22)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.roundRect(x + 2, y + 2, w / cols - 4, h / rows - 2, 8);
        ctx.fill();
      }
    }
  });
}

/** Sidewalk pavers. */
export function paverTexture() {
  return make('paver', 256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#cfc4b3';
    ctx.fillRect(0, 0, w, h);
    const n = 4;
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) {
        const shade = 190 + Math.floor(Math.random() * 25);
        ctx.fillStyle = `rgb(${shade + 20},${shade + 10},${shade - 8})`;
        ctx.fillRect(x * (w / n) + 3, y * (h / n) + 3, w / n - 6, h / n - 6);
      }
  });
}

/** Asphalt with speckle. */
export function asphaltTexture() {
  return make('asphalt', 512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#3a3c42';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 4000; i++) {
      const v = 40 + Math.random() * 40;
      ctx.fillStyle = `rgba(${v},${v},${v + 4},0.5)`;
      ctx.fillRect(Math.random() * w, Math.random() * h, 2, 2);
    }
  });
}

/** Black & white flannel plaid (windowpane check), like Akbar's favourite shirt. */
export function plaidTexture() {
  return make('plaid', 128, 128, (ctx, w, h) => {
    ctx.fillStyle = '#18181b';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(235,235,230,0.9)';
    for (let i = 0; i < 4; i++) {
      ctx.fillRect(i * 32 + 4, 0, 5, h);
      ctx.fillRect(0, i * 32 + 4, w, 5);
    }
    ctx.fillStyle = 'rgba(235,235,230,0.35)';
    for (let i = 0; i < 4; i++) {
      ctx.fillRect(i * 32 + 20, 0, 2, h);
      ctx.fillRect(0, i * 32 + 20, w, 2);
    }
  });
}

/** Billboard for the AI Lab: a sheep under a detection box — a nod to Akbar's first-author sheep-pregnancy paper. */
export function visionBillboardTexture() {
  return make('vision-billboard', 512, 256, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#0d1b33');
    g.addColorStop(1, '#14304f');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    // grid
    ctx.strokeStyle = 'rgba(120,200,255,0.12)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 0; x < w; x += 24) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
    }
    for (let y = 0; y < h; y += 24) {
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
    }
    ctx.stroke();
    // sheep: woolly body, dark head and legs
    ctx.fillStyle = '#2b2622';
    for (const x of [190, 225, 285, 320]) ctx.fillRect(x, 160, 14, 42);
    ctx.fillStyle = '#eef1f4';
    const puffs: [number, number, number][] = [
      [200, 125, 34], [240, 108, 38], [285, 110, 36], [322, 128, 32], [212, 150, 32], [258, 152, 36], [304, 150, 32], [262, 128, 40],
    ];
    for (const [x, y, r] of puffs) {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#2b2622';
    ctx.beginPath();
    ctx.ellipse(150, 118, 26, 34, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(170, 96, 16, 7, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(142, 110, 4, 0, Math.PI * 2);
    ctx.fill();
    // detection boxes
    ctx.strokeStyle = '#46e08a';
    ctx.lineWidth = 5;
    ctx.strokeRect(110, 62, 260, 146);
    ctx.strokeStyle = '#ffcf5a';
    ctx.lineWidth = 4;
    ctx.strokeRect(222, 128, 74, 52);
    ctx.font = "700 22px 'JetBrains Mono', monospace";
    ctx.fillStyle = '#46e08a';
    ctx.fillRect(110, 32, 262, 30);
    ctx.fillStyle = '#0d1b33';
    ctx.fillText('sheep · pregnant 0.94', 118, 55);
    ctx.fillStyle = '#ffcf5a';
    ctx.fillText('stage 2', 300, 196);
  });
}

/** Clock face for the campus tower. */
export function clockTexture() {
  return make('clock', 256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#f7f1e3';
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, 120, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#2a2622';
    ctx.lineWidth = 10;
    ctx.stroke();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.lineWidth = i % 3 ? 4 : 9;
      ctx.beginPath();
      ctx.moveTo(w / 2 + Math.sin(a) * 92, h / 2 - Math.cos(a) * 92);
      ctx.lineTo(w / 2 + Math.sin(a) * 108, h / 2 - Math.cos(a) * 108);
      ctx.stroke();
    }
  });
}

/** Carved Acehnese-style ornament band (geometric, red/yellow/green on dark wood). */
export function acehOrnamentTexture() {
  return make('aceh-ornament', 512, 64, (ctx, w, h) => {
    ctx.fillStyle = '#4a2a18';
    ctx.fillRect(0, 0, w, h);
    const colors = ['#c8352b', '#e9b23a', '#2f7d4a'];
    for (let i = 0; i < 16; i++) {
      const x = i * 32;
      ctx.fillStyle = colors[i % 3];
      ctx.beginPath();
      ctx.moveTo(x + 16, 8);
      ctx.lineTo(x + 30, 32);
      ctx.lineTo(x + 16, 56);
      ctx.lineTo(x + 2, 32);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#f4e4c1';
      ctx.beginPath();
      ctx.arc(x + 16, 32, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#e9b23a';
    ctx.fillRect(0, 0, w, 4);
    ctx.fillRect(0, h - 4, w, 4);
  });
}

/** Wood planks. */
export function woodTexture(base = '#7a4a2a') {
  return make(`wood:${base}`, 256, 256, (ctx, w, h) => {
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 32) {
      ctx.fillStyle = 'rgba(0,0,0,0.25)';
      ctx.fillRect(0, y, w, 2);
      for (let k = 0; k < 6; k++) {
        ctx.fillStyle = `rgba(255,220,180,${0.03 + Math.random() * 0.05})`;
        ctx.fillRect(0, y + 4 + Math.random() * 24, w, 1);
      }
    }
  });
}

/** Glowing hologram text on a transparent background (use with additive blending). */
export function holoTextTexture(text: string, color: string, sub?: string) {
  return make(`holo:${text}:${color}:${sub ?? ''}`, 1024, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `700 ${sub ? 112 : 132}px ${FONT}`;
    // dark backing stroke keeps the glow legible on bright daytime backgrounds
    ctx.lineJoin = 'round';
    ctx.lineWidth = 14;
    ctx.strokeStyle = 'rgba(10,18,30,0.55)';
    ctx.strokeText(text, w / 2, sub ? h * 0.4 : h / 2, w - 40);
    ctx.fillStyle = color;
    ctx.shadowColor = color;
    ctx.shadowBlur = 24;
    ctx.fillText(text, w / 2, sub ? h * 0.4 : h / 2, w - 40);
    if (sub) {
      ctx.shadowBlur = 10;
      ctx.font = `600 44px ${FONT}`;
      ctx.lineWidth = 8;
      ctx.strokeText(sub, w / 2, h * 0.82, w - 40);
      ctx.globalAlpha = 0.95;
      ctx.fillText(sub, w / 2, h * 0.82, w - 40);
      ctx.globalAlpha = 1;
    }
    // scanlines
    ctx.shadowBlur = 0;
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    for (let y = 0; y < h; y += 6) ctx.fillRect(0, y, w, 2);
    ctx.globalCompositeOperation = 'source-over';
  });
}

/** Soft radial glow for fake light pools on the ground. */
export function glowTexture(color = '255,200,120') {
  return make(`glow:${color}`, 128, 128, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    g.addColorStop(0, `rgba(${color},0.9)`);
    g.addColorStop(0.4, `rgba(${color},0.35)`);
    g.addColorStop(1, `rgba(${color},0)`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });
}

/** Side livery for the blue Banda Aceh city bus: an orange Acehnese curl and the route name. */
export function busSideTexture() {
  return make('bus-side', 1024, 256, (ctx, w, h) => {
    ctx.fillStyle = '#1a62c4';
    ctx.fillRect(0, 0, w, h);
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, 'rgba(255,255,255,0.12)');
    g.addColorStop(1, 'rgba(0,0,0,0.18)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#f5a524';
    ctx.lineCap = 'round';
    ctx.lineWidth = 22;
    ctx.beginPath();
    ctx.moveTo(60, 250);
    ctx.bezierCurveTo(70, 120, 150, 40, 240, 60);
    ctx.bezierCurveTo(300, 75, 290, 150, 230, 140);
    ctx.bezierCurveTo(190, 133, 200, 95, 230, 100);
    ctx.stroke();
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(110, 250);
    ctx.bezierCurveTo(120, 190, 160, 150, 205, 170);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'italic 700 92px system-ui, sans-serif';
    ctx.textBaseline = 'middle';
    ctx.fillText('Trans Koetaradja', 300, 140);
    ctx.fillStyle = '#f5a524';
    ctx.fillRect(300, 200, 680, 8);
  });
}

/** Underside of the Baiturrahman courtyard umbrellas: white fabric with the orange-gold geometric star pattern. */
export function umbrellaTexture() {
  return make('umbrella', 512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#fbf8f1';
    ctx.fillRect(0, 0, w, h);
    const c = w / 2;
    // central orange star burst
    ctx.fillStyle = '#ee7a1f';
    ctx.beginPath();
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const r = i % 2 ? 60 : 130;
      ctx.lineTo(c + Math.cos(a) * r, c + Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fill();
    // gold diamond bands along each rib towards the corners
    ctx.strokeStyle = '#e8b52a';
    ctx.lineWidth = 14;
    for (const s of [150, 200]) {
      ctx.beginPath();
      ctx.moveTo(c, c - s);
      ctx.lineTo(c + s, c);
      ctx.lineTo(c, c + s);
      ctx.lineTo(c - s, c);
      ctx.closePath();
      ctx.stroke();
    }
    ctx.strokeStyle = '#ee7a1f';
    ctx.lineWidth = 10;
    ctx.strokeRect(28, 28, w - 56, h - 56);
    ctx.fillStyle = '#e8b52a';
    for (const [x, y] of [
      [c, 70], [c, h - 70], [70, c], [w - 70, c],
    ]) {
      ctx.beginPath();
      ctx.moveTo(x, y - 22);
      ctx.lineTo(x + 22, y);
      ctx.lineTo(x, y + 22);
      ctx.lineTo(x - 22, y);
      ctx.closePath();
      ctx.fill();
    }
  });
}

/** Second AI Lab screen: a fish under a detection box — the fish species & freshness paper. */
export function fishBillboardTexture() {
  return make('fish-billboard', 512, 256, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#0d1b33');
    g.addColorStop(1, '#14304f');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(120,200,255,0.12)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 0; x < w; x += 24) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
    }
    for (let y = 0; y < h; y += 24) {
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
    }
    ctx.stroke();
    ctx.fillStyle = '#9ec9e6';
    ctx.beginPath();
    ctx.ellipse(230, 135, 110, 52, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(335, 135);
    ctx.lineTo(395, 90);
    ctx.lineTo(395, 180);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(160, 122, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#10233d';
    ctx.beginPath();
    ctx.arc(163, 122, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#46e08a';
    ctx.lineWidth = 5;
    ctx.strokeRect(105, 70, 305, 135);
    ctx.strokeStyle = '#ffcf5a';
    ctx.lineWidth = 4;
    ctx.strokeRect(138, 100, 46, 46);
    ctx.font = "700 22px 'JetBrains Mono', monospace";
    ctx.fillStyle = '#46e08a';
    ctx.fillRect(105, 40, 228, 30);
    ctx.fillStyle = '#0d1b33';
    ctx.fillText('fish · fresh 0.97', 113, 63);
    ctx.fillStyle = '#ffcf5a';
    ctx.fillText('eye', 138, 92);
  });
}

/** Warkop TV: a live F1 broadcast — track, two cars, timing tower, LIVE bug. */
export function f1TvTexture() {
  return make('f1-tv', 512, 288, (ctx, w, h) => {
    ctx.fillStyle = '#3f8a3a';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#7fb6e0';
    ctx.fillRect(0, 0, w, 70);
    ctx.fillStyle = '#d8d8d8';
    for (let i = 0; i < 8; i++) ctx.fillRect(i * 70 + 10, 52, 46, 18);
    // track sweeping across
    ctx.fillStyle = '#4a4d52';
    ctx.beginPath();
    ctx.moveTo(0, 150);
    ctx.lineTo(w, 110);
    ctx.lineTo(w, 230);
    ctx.lineTo(0, 270);
    ctx.closePath();
    ctx.fill();
    for (let i = 0; i < 16; i++) {
      ctx.fillStyle = i % 2 ? '#e2402f' : '#ffffff';
      const x = i * 34;
      ctx.fillRect(x, 150 - (x / w) * 40 - 8, 34, 8);
    }
    const car = (x: number, y: number, body: string, nose: string) => {
      ctx.fillStyle = '#111';
      ctx.fillRect(x + 6, y - 6, 22, 30);
      ctx.fillRect(x + 76, y - 4, 20, 26);
      ctx.fillStyle = body;
      ctx.fillRect(x, y + 4, 110, 14);
      ctx.fillRect(x + 30, y - 6, 40, 12);
      ctx.fillStyle = nose;
      ctx.fillRect(x + 100, y + 6, 22, 8);
      ctx.fillRect(x - 10, y - 4, 10, 14);
    };
    car(250, 165, '#d62a1e', '#f2f2f2');
    car(80, 190, '#1f2a6b', '#f2c230');
    // timing tower
    ctx.fillStyle = 'rgba(10,10,16,0.85)';
    ctx.fillRect(10, 10, 110, 112);
    ctx.font = "700 17px 'Space Grotesk', sans-serif";
    ['1  RED', '2  BLU', '3  ORG', '4  GRN'].forEach((t, i) => {
      ctx.fillStyle = ['#d62a1e', '#3d6fd8', '#f08a24', '#2f9a5a'][i];
      ctx.fillRect(14, 38 + i * 21, 4, 17);
      ctx.fillStyle = '#ffffff';
      ctx.fillText(t, 24, 53 + i * 21);
    });
    ctx.fillStyle = '#e10600';
    ctx.fillRect(10, 10, 110, 24);
    ctx.fillStyle = '#ffffff';
    ctx.fillText('LAP 42/57', 18, 28);
    ctx.fillStyle = '#e10600';
    ctx.fillRect(w - 86, 12, 74, 28);
    ctx.fillStyle = '#ffffff';
    ctx.font = "800 20px 'Space Grotesk', sans-serif";
    ctx.fillText('● LIVE', w - 80, 33);
    ctx.font = "italic 800 30px 'Space Grotesk', sans-serif";
    ctx.fillStyle = '#ffffff';
    ctx.fillText('GRAND PRIX', w - 196, h - 16);
  });
}
