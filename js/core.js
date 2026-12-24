// Oyun kuralları: çizimden bağımsız, tek başına adımlanabilir (test botu da bunu kullanır)
const W = 720, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), hash = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
const HX = 190, DEPTH = 700, R = 36, WORD = 'VUYYO', ZONE = 9000, LONG = 85000, KNOT = 0.25; // yoyonun ekrandaki x'i · ipin en uzun hâli · yoyo yarıçapı · yazılacak kelime · bir diyarın boyu · zorluğun doruğa çıktığı yol · çarpınca giden güç

class Thing { // yol üstündeki her şey: d = dünya x'i, y = telden aşağı derinlik
  constructor(kind, d, y, r) { Object.assign(this, { kind, d, y, r, t: Math.random() * 9 }); }
  step(dt) { this.t += dt; }
  hit(p) { return Math.hypot(this.d - p.pos, this.y - p.len) < this.r + p.r; }
}
class Bee extends Thing { // yalnız yoyoya çarpar, ipe dokunmaz
  constructor(d, y, hard) { super('bee', d, y, 26); this.y0 = y; this.amp = 24 + 70 * hard * Math.random(); this.v = 30 + 70 * hard; }
  step(dt) { super.step(dt); this.d -= this.v * dt; this.y = clamp(this.y0 + this.amp * Math.sin(this.t * 2.2), 0, DEPTH); }
  hit(p) { return Math.hypot(this.d - p.pos, this.y - p.len) < (this.r + p.r) * 0.85; }
}
class Scissors extends Thing { // altına inen ipi keser: yalnız üstünden geçilir
  constructor(d, y, hard) { super('scissors', d, y, 40); this.y0 = y; this.amp = 50 * hard; }
  step(dt) { super.step(dt); this.y = this.y0 + this.amp * Math.sin(this.t * 1.6); }
  hit(p) { return Math.abs(this.d - p.pos) < 30 && p.len + p.r * 0.5 > this.y - 12; }
}
class Block extends Thing { // yerden yükselen sandıklar (up) ya da telden sarkan çamaşır
  constructor(kind, d, w, h) { super(kind, d, kind === 'crate' ? DEPTH + R - h : 0, 0); this.w = w; this.h = h; this.look = Math.floor(Math.random() * 4); }
  hit(p) { return Math.abs(this.d - p.pos) < this.w / 2 + p.r * 0.6 && (this.kind === 'crate' ? p.len + p.r * 0.8 > this.y : p.len - p.r * 0.8 < this.h - 55); }
}

class Run { // bir tur
  constructor(emit) {
    this.emit = emit || (() => {}); Object.assign(this, { t: 0, pos: 0, len: 0, v: 0, hold: false, spin: 1, cap: 1, things: [], next: 1000, letterAt: 2600, spoolAt: 7000, letters: [0, 0, 0, 0, 0], got: 0, combo: 0, chain: 0, fever: 0, safe: 0, dogT: 0, dog: 0, lates: 0, near: 0, fevers: 0, home: 0, dead: false, revived: false, zone: 0 }); this.fill();
  }
  get r() { return this.fever > 0 ? R * 1.35 : R; }
  get hard() { return clamp(this.pos / LONG, 0, 1); }
  get speed() { return this.fever > 0 ? 760 : 280 + 210 * Math.sqrt(this.hard); }
  get metres() { return Math.floor(this.pos / 100); }
  get mult() { return 1 + Math.min(4, Math.floor(this.combo / 12)); }
  get tired() { return clamp(1 - this.spin / 0.38, 0, 1); }
  corn(d, y, big) { this.things.push(new Thing(big ? 'cob' : 'corn', d, clamp(y, 20, DEPTH), big ? 28 : 16)); }
  arc(d, n, from, to) { for (let i = 0; i < n; i++) this.corn(d + i * 52, from + (to - from) * Math.sin(Math.PI * i / (n - 1))); } // in-çık yayı
  fill() { // ekranın sağına yeni bölümler dizer
    const r = Math.random;
    while (this.next < this.pos + 1500) {
      const d = this.next, h = clamp(d / LONG, 0, 1), pace = 280 + 210 * Math.sqrt(h), kinds = d < 2600 ? 2 : d < 5200 ? 4 : d < 9000 ? 6 : 7; let k = Math.floor(r() * kinds), wide = 0; if (k === this.lastK) k = Math.floor(r() * kinds); this.lastK = k;
      if (k === 0) { const n = 7 + Math.floor(r() * 5); this.arc(d, n, 40, 260 + r() * 430); wide = n * 52; }
      else if (k === 1) { const w = 90 + 40 * Math.floor(r() * 2), hh = 150 + r() * (130 + 170 * h); this.things.push(new Block('crate', d + 60, w, hh)); for (let i = -2; i <= 2; i++) this.corn(d + 60 + i * 52, DEPTH - hh - 80 - (4 - i * i) * 12); wide = 160; }
      else if (k === 2) { const y = 60 + r() * 560; this.things.push(new Bee(d + 60, y, h)); if (r() < 0.3 + 0.5 * h) this.things.push(new Bee(d + 190, (y + 330) % 640, h)); this.arc(d - 60, 6, y < 330 ? 640 : 90, y < 330 ? 560 : 150); wide = 240; }
      else if (k === 3) { const n = 2 + Math.floor(r() * 2), hh = 170 + r() * (120 + 150 * h); this.things.push(new Block('wash', d + n * 60, n * 110, hh)); for (let i = 0; i < n * 2; i++) this.corn(d + 20 + i * 56, hh + 90, i === n && r() < 0.5); wide = n * 120; }
      else if (k === 4) { const y = 260 + r() * 260; this.things.push(new Scissors(d + 90, y, h)); for (let i = 0; i < 4; i++) this.corn(d + 12 + i * 52, y - 150 - 20 * h, i === 2 && r() < 0.3); this.arc(d + 330, 5, 300, 640); wide = 500; }
      else if (k === 5) { const n = 8 + Math.floor(r() * 5); for (let i = 0; i < n; i++) this.corn(d + i * 50, DEPTH, i === n - 1); if (r() < 0.6) this.things.push(new Bee(d + n * 25, 200 + r() * 220, h)); wide = n * 50; } // yerde yoyo gezdirme
      else { const gap = 330 - 70 * h, a = 130 + r() * (DEPTH + R - gap - 240); this.things.push(new Block('wash', d + 60, 110, a + 40), new Block('crate', d + 60, 110, DEPTH + R - a - gap)); this.corn(d + 60, a + gap / 2, true); wide = 140; }
      if (d >= this.letterAt) { const miss = [0, 1, 2, 3, 4].filter(i => !this.letters[i] && !this.things.some(t => t.kind === 'letter' && t.i === i)); if (miss.length) { this.things.push(Object.assign(new Thing('letter', d + wide + pace * 0.55, 120 + r() * 500, 38), { i: miss[Math.floor(r() * miss.length)] })); wide += pace * 0.4; } this.letterAt = d + 1700; }
      if (d >= this.spoolAt) { this.things.push(new Thing('spool', d + wide + pace * 0.6, 200 + r() * 420, 34)); wide += pace * 0.4; this.spoolAt = d + 7000; }
      this.next += wide + pace * (1.12 - 0.12 * h);
    }
  }
  step(dt) {
    if (this.dead) return; const f = this.fever > 0;
    this.t += dt; this.safe = Math.max(0, this.safe - dt); if ((this.chain -= dt) <= 0) this.combo = 0; this.pos += this.speed * dt;
    if (f && (this.fever -= dt) <= 0) { this.fever = 0; this.safe = 1.5; this.letters.fill(0); this.emit('feverEnd'); }
    const want = this.hold ? 1050 : -1250; this.v += (want - this.v) * Math.min(1, dt * 9); this.len += this.v * dt;
    if (this.len >= DEPTH) { this.len = DEPTH; this.v = Math.min(0, this.v); }
    const floor = this.len >= DEPTH - 4;
    if (this.len <= 0) { // ele döndü: dönüş gücü tazelenir
      if (this.home < 0) { const late = this.spin < 0.3 && !f; if (late) { this.lates++; this.got += 10; } this.emit('catch', { late }); }
      this.len = 0; this.v = Math.max(0, this.v); this.home = 0.12; this.spin = this.cap;
    } else { if (this.len > 160) this.home = -1; if (!f) this.spin -= (0.12 + 0.05 * this.hard) * (floor ? 1.7 : 1) * dt; else this.spin = this.cap; }
    if (floor && (this.dogT += dt) > 0.16) { this.dogT = 0; this.dog += this.speed * 0.16 / 100; this.got += this.mult; this.emit('dog'); }
    if (this.spin <= 0) return this.die('tired');
    const z = Math.floor(this.pos / ZONE); if (z > this.zone) { this.zone = z; this.got += 10; this.emit('zone', { n: z }); }
    for (const o of this.things) {
      if (o.gone) continue; o.step(dt); if (f && (o.kind === 'corn' || o.kind === 'cob') && o.d - this.pos < 330) { const k = Math.min(1, dt * 9); o.d += (this.pos - o.d) * k; o.y += (this.len - o.y) * k; }
      if (o.hit(this)) { this.touch(o, f); if (this.dead) return; } else if (o.kind === 'bee' && !o.close && !f && Math.abs(o.d - this.pos) < 14 && Math.abs(o.y - this.len) < 95) { o.close = true; this.near++; this.got += 3; this.emit('near', o); }
    }
    this.things = this.things.filter(o => !o.gone && o.d > this.pos - 500); this.fill();
  }
  touch(o, f) {
    if (o.kind === 'corn' || o.kind === 'cob') { o.gone = true; this.combo++; this.chain = 1.6; const g = (o.kind === 'cob' ? 10 : 1) * this.mult; this.got += g; return this.emit('corn', Object.assign(o, { g })); }
    if (o.kind === 'letter') { o.gone = true; this.letters[o.i] = 1; this.emit('letter', o); if (this.letters.every(Boolean) && !f) { this.fever = 5; this.fevers++; this.emit('fever'); } return; }
    if (o.kind === 'spool') { o.gone = true; this.cap = Math.min(1, this.cap + 0.34); this.spin = this.cap; return this.emit('spool', o); }
    if (f) { o.gone = true; this.got += 8; return this.emit('smash', o); }
    if (this.safe > 0) return;
    if (o.kind === 'scissors') return this.die('scissors', o);
    this.cap -= KNOT; this.spin = Math.min(this.spin, this.cap); this.safe = 1.7; this.combo = 0; if (this.cap < 0.2) return this.die(o.kind, o); this.emit('hurt', o); // ip düğümlenir, en yüksek güç azalır
  }
  die(why, o) { this.dead = true; this.why = why; this.emit('dead', { why, o }); }
  revive() { Object.assign(this, { dead: false, revived: true, cap: 1, spin: 1, len: 0, v: 0, safe: 2.4 }); this.things.forEach(o => { if (o.d - this.pos < 620 && !['corn', 'cob', 'letter', 'spool'].includes(o.kind)) o.gone = true; }); }
}
if (typeof module !== 'undefined') module.exports = { Run, W, R, DEPTH };
