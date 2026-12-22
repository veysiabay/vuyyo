// Phaser sahnesi: Run'ı çizer, girdiyi iletir
class Face { // iki göz, ağız ve kaşlar
  constructor(scene, layer) { const a = k => { const o = scene.add.image(0, 0, k); layer.add(o); return o; }; this.e = [a('eye'), a('eye')]; this.p = [a('pupil'), a('pupil')]; this.m = a('smile'); }
  show(v) { [...this.e, ...this.p, this.m].forEach(o => o.setVisible(v)); return this; }
  draw(x, y, r, lx, ly, scared, blink) {
    this.show(true); const s = r / 46; [-1, 1].forEach((k, i) => { const ex = x + k * r * 0.36, ey = y - r * 0.1, big = scared ? 1.05 : 0.9; this.e[i].setPosition(ex, ey).setScale(s * big, s * big * blink); this.p[i].setPosition(ex + lx * r * 0.13, ey + ly * r * 0.13).setScale(s * 0.85).setVisible(blink > 0.5); });
    this.m.setTexture(scared ? 'oh' : 'smile').setPosition(x, y + r * 0.45).setScale(s * 0.75);
  }
}
class GameScene extends Phaser.Scene {
  constructor() { super('game'); }
  create() {
    this.art = new Art(this); const H = this.H = this.scale.height; this.hy = 290 + (H - 1180) * 0.37; this.y0 = this.hy + 46; this.fy = this.y0 + DEPTH + R; this.art.build(); this.art.zone(0);
    this.sets = [0, 1].map(() => { const s = { sky: this.add.image(0, 0, 'sky0').setOrigin(0).setDisplaySize(W, H), far: this.add.tileSprite(0, this.fy, W, 512, 'far0').setOrigin(0, 1), near: this.add.tileSprite(0, this.fy, W, 512, 'near0').setOrigin(0, 1), ground: this.add.tileSprite(0, this.fy, W, 512, 'ground0').setOrigin(0) }; s.all = [s.sky, s.far, s.near, s.ground]; return s; });
    this.clouds = [0, 1, 2].map(i => this.add.image(0, this.hy + 90 + i * 130, 'cloud').setScale(0.7 + 0.25 * i).setAlpha(0.8));
    this.g = this.add.graphics(); this.pool = {}; this.layer = {}; ['back', 'crate', 'corn', 'letter', 'bee', 'blade', 'goose', 'me', 'face', 'fx'].forEach(k => { this.layer[k] = this.add.container(); if (k === 'goose') { this.str = this.add.graphics(); this.layer.goose.add(this.str); } });
    this.body = this.add.image(HX - 44, this.hy + 4, 'goose').setOrigin(112 / 180, 112 / 120); this.head = this.add.image(0, 0, 'head').setOrigin(36 / 130, 138 / 150); this.layer.goose.add([this.body, this.head]);
    this.meImg = this.add.image(0, 0, 'yo0'); this.layer.me.add(this.meImg); this.myFace = new Face(this, this.layer.face); this.low = this.add.rectangle(0, 0, W, H, 0xff3b3b, 1).setOrigin(0).setAlpha(0);
    this.spray = this.add.particles(0, 0, 'dot', { speed: { min: 80, max: 420 }, lifespan: 560, scale: { start: 1, end: 0.1 }, gravityY: 800, emitting: false }); this.puff = this.add.particles(0, 0, 'puff', { speedX: { min: -240, max: -60 }, speedY: { min: -90, max: 0 }, lifespan: 380, scale: { start: 0.5, end: 0.05 }, emitting: false }); this.layer.fx.add([this.puff, this.spray]);
    this.keys = false; const key = v => e => { if (/^(Space|ArrowDown|KeyS)$/.test(e.code)) { this.keys = v; if (e.target === document.body) e.preventDefault(); } }; window.addEventListener('keydown', key(true)); window.addEventListener('keyup', key(false)); window.addEventListener('blur', () => { this.keys = this.down = false; });
    this.input.on('pointerdown', () => { this.down = true; if (this.app) this.app.sound.wake(); }); ['pointerup', 'pointerupoutside', 'gameout'].forEach(e => this.input.on(e, () => { this.down = false; }));
    this.game.events.emit('vuyyo-ready', this);
  }
  reset(demo) { this.mode = demo ? 'demo' : 'play'; this.down = this.keys = false; this.run = new Run((e, a) => this.on(e, a)); this.shown = -1; this.rot = 0; this.squash = 0; this.tilt = 0; this.cutY = 0; this.fall = 0; if (demo) { this.run.things = []; this.run.next = 1e9; for (let i = 0; i < 80; i++) this.run.arc(700 + i * 640, 9, 40, 300 + hash(i) * 380); } }
  on(e, a) {
    if (this.mode === 'demo') return; const s = this.app.sound, r = this.run, my = this.y0 + r.len;
    if (e === 'corn') { s.bead(r.combo, a.kind === 'cob'); this.spray.emitParticleAt(HX, this.y0 + a.y, a.kind === 'cob' ? 14 : 2); this.squash = 0.6; if (a.kind === 'cob' || r.combo % 12 === 0) this.pop('+' + a.g, '#ffd166'); }
    if (e === 'catch') { s.snap(); this.squash = 1; this.tilt = 0.25; if (a.late) { s.near(); this.pop(Lang.t('late') + ' +10', '#ffffff'); this.app.buzz(25); } }
    if (e === 'dog') { this.puff.emitParticleAt(HX - 10, this.fy - 4, 2); s.roll(); }
    if (e === 'near') { s.near(); this.pop(Lang.t('near'), '#ffffff'); }
    if (e === 'letter') { s.letter(r.letters.filter(Boolean).length); this.pop(WORD[a.i], '#ffd166', 90); }
    if (e === 'spool') { s.buy(); this.pop(Lang.t('mend'), '#a9ecff'); }
    if (e === 'fever') { s.fever(); this.pop(Lang.t('fever'), '#ffd166', 80); this.cameras.main.flash(240, 255, 245, 200); this.app.buzz(40); }
    if (e === 'smash') { s.thud(); this.spray.emitParticleAt(HX + 30, my, 14); this.cameras.main.shake(100, 0.007); this.app.buzz(15); }
    if (e === 'hurt') { s.thud(); this.pop(Lang.t('knot'), '#ffb3a8'); this.cameras.main.shake(180, 0.013); this.app.buzz(70); }
    if (e === 'zone') { this.pop(Lang.t('w' + a.n % ZONES.length), '#ffffff', 60); s.near(); }
    if (e === 'dead') { if (a.why === 'scissors') s.snip(); s.dead(); this.cutY = a.why === 'scissors' ? Math.min(this.y0 + a.o.y - 20, my - 30) : 0; this.cameras.main.shake(240, 0.014); this.app.buzz(120); this.mode = 'dead'; this.time.delayedCall(950, () => this.app.over(a.why)); }
  }
  pop(txt, col, size) { const t = this.add.text(W / 2 + 70, this.hy + 210, txt, { fontFamily: 'Rubik, sans-serif', fontStyle: '900', fontSize: (size || 46) + 'px', color: col, stroke: INK, strokeThickness: 12, rtl: Lang.code === 'ar', padding: { x: 8, y: 8 } }).setOrigin(0.5).setScale(0.4); if (t.width > W - 60) t.setFontSize((size || 46) * (W - 60) / t.width); this.layer.fx.add(t); this.tweens.add({ targets: t, scale: 1, duration: 180, ease: 'Back.out' }); this.tweens.add({ targets: t, y: t.y - 80, alpha: 0, delay: 480, duration: 320, onComplete: () => t.destroy() }); }
  get(k, tex) { const p = this.pool[k] || (this.pool[k] = { a: [], n: 0 }); let o = p.a[p.n++]; if (!o) { o = this.add.image(0, 0, tex); p.a.push(o); this.layer[k].add(o); } if (o.texture.key !== tex) o.setTexture(tex); return o.setVisible(true).setAlpha(1).setScale(1).setRotation(0).setFlipX(false).setOrigin(0.5); }
  update(_, ms) {
    const dt = Math.min(0.04, ms / 1000), r = this.run; if (!this.app) return;
    if (this.mode === 'demo') { r.spin = 1; const c = r.things.find(o => o.d > r.pos - 10); r.hold = !!c && r.len + r.v * 0.07 < c.y; r.step(dt * 0.7); }
    if (this.mode === 'play') { r.hold = this.down || this.keys; r.step(dt); this.app.hud(r); this.app.sound.music(r.fever ? 1.35 : 1 + r.hard * 0.25); }
    this.draw(dt);
  }
  paint(s, n) { s.n = n; s.sky.setTexture('sky' + n).setDisplaySize(W, this.H); s.far.setTexture('far' + n); s.near.setTexture('near' + n); s.ground.setTexture('ground' + n); }
  draw(dt) {
    const r = this.run, H = this.H, g = this.g, st = this.str, y0 = this.y0, X = d => HX + d - r.pos; Object.values(this.pool).forEach(p => { p.n = 0; });
    const into = r.pos % ZONE, z = Math.floor(r.pos / ZONE); if (this.shown !== z) { this.paint(this.sets[0], this.art.zone(z)); this.paint(this.sets[1], this.art.zone(Math.max(0, z - 1))); this.shown = z; } // yeni diyar eskisinin altından belirir
    const old = z ? clamp(1 - into / 500, 0, 1) : 0; this.sets[1].all.forEach(o => o.setVisible(old > 0).setAlpha(old)); this.sets.forEach(s => { s.far.tilePositionX = r.pos * 0.12; s.near.tilePositionX = r.pos * 0.4; s.ground.tilePositionX = r.pos; }); this.clouds.forEach((c, i) => c.setX(((i * 330 - r.pos * 0.06 * (i + 1)) % 1000 + 1000) % 1000 - 140));
    g.clear(); st.clear(); g.lineStyle(7, 0x1d2347, 1).lineBetween(0, this.hy + 6, W, this.hy + 6); for (let x = 300 - r.pos % 900; x < W + 60; x += 900) { g.fillStyle(0x1d2347, 0.16).fillRect(x - 8, this.hy - 34, 16, this.fy - this.hy + 32).fillRect(x - 34, this.hy - 18, 68, 9); }
    const best = this.mode !== 'demo' && this.app.store.d.best * 100; if (best > 3000 && Math.abs(best - r.pos) < W) { const x = X(best); g.fillStyle(0xffffff, 0.8); for (let y = this.hy + 20; y < this.fy; y += 40) g.fillRect(x - 3, y, 6, 22); }
    let danger = null;
    for (const o of r.things) { const x = X(o.d), y = y0 + o.y; if (o.gone || x < -260 || x > W + 260) continue; if (!danger && o.d > r.pos && o.d < r.pos + 330 && /bee|scissors|crate|wash/.test(o.kind)) danger = o;
      if (o.kind === 'corn' || o.kind === 'cob') this.get('corn', o.kind).setPosition(x, y + 4 * Math.sin(r.t * 5 + o.d * 0.02)).setScale(o.kind === 'cob' ? 1 + 0.08 * Math.sin(r.t * 8) : 1);
      if (o.kind === 'letter') this.get('letter', 'let' + o.i).setPosition(x, y).setRotation(0.12 * Math.sin(r.t * 4)); if (o.kind === 'spool') this.get('letter', 'spool').setPosition(x, y + 6 * Math.sin(r.t * 4)).setRotation(0.2);
      if (o.kind === 'bee') this.get('bee', 'bee' + (Math.floor(o.t * 22) % 2)).setPosition(x, y).setRotation(0.08 * Math.sin(o.t * 9));
      if (o.kind === 'scissors') { const a = 0.32 + 0.24 * Math.sin(o.t * 9); [-1, 1].forEach(k => this.get('blade', 'blade').setPosition(x, y + 20).setFlipX(k < 0).setRotation(k * a)); g.lineStyle(5, 0xe8534f, 0.8); for (let q = y + 80; q < this.fy; q += 34) g.lineBetween(x, q, x, q + 16); }
      if (o.kind === 'crate') { const n = Math.max(1, Math.round(o.h / 92)), s = o.h / n; for (let k = 0; k < n; k++) this.get('crate', 'crate').setPosition(x + (hash(o.d + k) - 0.5) * 10, this.fy - s * (k + 0.5)).setDisplaySize(o.w + 6, s + 4); }
      if (o.kind === 'wash') { const n = Math.round(o.w / 110); for (let k = 0; k < n; k++) { const xx = x - o.w / 2 + (k + 0.5) * o.w / n, sw = 0.03 * Math.sin(r.t * 3 + k); this.get('back', 'wash' + (o.look + k) % 4).setOrigin(0.5, 0).setPosition(xx, this.hy + 6).setDisplaySize(o.w / n - 6, o.h + 4).setRotation(sw); this.get('back', 'peg').setPosition(xx - 24, this.hy + 8); this.get('back', 'peg').setPosition(xx + 24, this.hy + 8); } } }
    Object.values(this.pool).forEach(p => { for (let k = p.n; k < p.a.length; k++) p.a[k].setVisible(false); });
    // kaz: yürür, ipin gerginliğine göre başını eğer
    const walk = r.pos / 34, gone = r.dead; this.tilt += ((r.hold ? 0.1 : 0) + r.len / DEPTH * 0.16 - this.tilt) * Math.min(1, dt * 10); const bob = gone ? 0 : 3 * Math.abs(Math.sin(walk)), gx = HX - 44, by = this.hy + 4 - bob; this.body.setPosition(gx, by); this.head.setPosition(gx + 34, by - 66).setRotation(this.tilt);
    [0, Math.PI].forEach(p => { const a = gone ? 0 : Math.sin(walk + p), fx = gx - 14 + a * 24, up = Math.max(0, Math.cos(walk + p)) * 9 * (gone ? 0 : 1); st.lineStyle(12, 0x1d2347).lineBetween(gx - 14, by - 18, fx, this.hy + 1 - up); st.lineStyle(6, 0xff9a2e).lineBetween(gx - 14, by - 18, fx, this.hy + 1 - up); st.fillStyle(0x1d2347).fillEllipse(fx + 8, this.hy + 1 - up, 32, 13); st.fillStyle(0xff9a2e).fillEllipse(fx + 8, this.hy + 1 - up, 23, 6); });
    const c = Math.cos(this.tilt), s = Math.sin(this.tilt), bx = gx + 34 + 74 * c + 92 * s, byy = by - 66 + 74 * s - 92 * c; // gaganın ucu
    if (gone && r.why !== 'tired') this.fall += dt; const drop = this.cutY ? 900 * this.fall * this.fall : 0, my = Math.min(y0 + r.len + drop, this.fy - R), rr = r.r, mx = HX + (this.cutY ? this.fall * 90 : 0), end = this.cutY || my;
    if (this.cutY) { st.lineStyle(9, 0x1d2347).lineBetween(bx, byy, HX, end); st.lineStyle(4, 0xffffff).lineBetween(bx, byy, HX, end); st.lineStyle(9, 0x1d2347).lineBetween(mx, my, mx - 20, my - 90); st.lineStyle(4, 0xffffff).lineBetween(mx, my, mx - 20, my - 90); }
    else { const knots = Math.round((1 - r.cap) / 0.34), wob = r.spin < 0.25 && r.len > 200 ? 5 * Math.sin(r.t * 40) : 0, pts = []; for (let i = 0; i <= 14; i++) { const q = i / 14; pts.push({ x: bx + (HX - bx) * Phaser.Math.SmoothStep(q * (my - byy), 0, 260) - Math.sin(q * Math.PI) * r.len * 0.035 + wob * Math.sin(q * 9), y: byy + (my - byy) * q }); } st.lineStyle(9, 0x1d2347).strokePoints(pts); st.lineStyle(4, 0xffffff).strokePoints(pts); for (let k = 0; k < knots; k++) { const p = pts[5 + k * 3]; st.fillStyle(0x1d2347).fillCircle(p.x, p.y, 12); st.fillStyle(0xe8534f).fillCircle(p.x, p.y, 7); } }
    // yoyo
    this.squash *= Math.exp(-dt * 9); this.rot += (gone ? 1 : 7 + 16 * r.spin) * dt; const wb = 0.14 * this.squash * Math.cos(r.t * 32), a = r.safe > 0 && !gone && !r.fever ? 0.6 + 0.4 * Math.sin(r.t * 26) : 1, tex = 'yo' + this.app.store.d.skin; if (this.meImg.texture.key !== tex) this.meImg.setTexture(tex);
    if (r.fever > 0) { for (let k = 6; k > 0; k--) st.fillStyle([0xe8534f, 0xffd166, 0x5bb8a6][k % 3], 0.5).fillCircle(mx - k * 24, my + 10 * Math.sin(r.t * 14 + k), rr * (1 - k * 0.1)); if (this.mode === 'play') this.spray.emitParticleAt(mx - 20, my, 1); }
    this.meImg.setPosition(mx, my).setRotation(this.rot).setScale(rr / 42 * (1 + wb), rr / 42 * (1 - wb)).setAlpha(a); this.layer.face.setAlpha(a);
    this.myFace.draw(mx, my, rr, danger ? 0.9 : 0.4, danger ? clamp((danger.y - r.len) / 150, -1, 1) : clamp(r.v / 900, -1, 1), gone || r.tired > 0.3 || (!!danger && !r.fever), (r.t + 1) % 3.1 < 0.12 ? 0.12 : 1);
    this.low.setAlpha(this.mode === 'play' && !r.fever ? r.tired * (0.12 + 0.08 * Math.sin(r.t * 14)) : 0);
  }
}
