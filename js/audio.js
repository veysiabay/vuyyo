// Bütün sesler kodla üretilir (dosya yok)
class Sound {
  constructor(store) { this.store = store; this.acc = 0; this.step = 0; this.nextT = 0; }
  get on() { return this.store.d.sound; }
  wake() { // tarayıcı sesi ilk dokunuştan sonra açar
    if (!this.ctx) {
      const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
      const c = this.ctx = new C(); this.out = c.createGain(); this.out.connect(c.destination); this.level();
      this.noise = c.createBuffer(1, c.sampleRate / 2, c.sampleRate); const a = this.noise.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1;
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
  }
  level() { if (this.out) this.out.gain.value = this.on ? 0.6 : 0; }
  toggle() { this.store.d.sound = !this.on; this.store.save(); this.wake(); this.level(); }
  quiet(m) { if (this.ctx) m ? this.ctx.suspend() : this.ctx.resume(); } // reklam ve arka planda
  tone(f, len, type, vol, at, to) {
    if (!this.ctx || !this.on) return; const c = this.ctx, t = at || c.currentTime, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + len); o.connect(g); g.connect(this.out); o.start(t); o.stop(t + len);
  }
  hiss(f, len, vol, q, at) {
    if (!this.ctx || !this.on) return; const c = this.ctx, t = at || c.currentTime, s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.noise; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q || 1; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + len);
    s.connect(b); b.connect(g); g.connect(this.out); s.start(t, Math.random() * 0.3, len + 0.02);
  }
  bead(combo, gold) { const k = [0, 2, 4, 7, 9], n = combo % 15, f = 440 * Math.pow(2, (k[n % 5] + 12 * Math.floor(n / 5)) / 12); this.tone(f, 0.09, 'sine', 0.3, 0, f * 1.9); if (gold) [1.5, 2, 3].forEach((q, i) => this.tone(f * q, 0.3, 'triangle', 0.14, this.ctx && this.ctx.currentTime + 0.05 + i * 0.06)); }
  snap() { this.hiss(2600, 0.05, 0.4, 2); this.tone(260, 0.09, 'triangle', 0.3, 0, 520); } // avuca tak diye dönüş
  roll() { this.hiss(500, 0.09, 0.22, 3); this.tone(150, 0.07, 'triangle', 0.12); }
  snip() { this.hiss(6500, 0.05, 0.5, 2); this.hiss(4800, 0.08, 0.5, 2, this.ctx && this.ctx.currentTime + 0.07); }
  letter(n) { this.tone(523 * Math.pow(2, [0, 0, 4, 7, 12, 16][n] / 12), 0.45, 'triangle', 0.25); this.hiss(3000, 0.12, 0.1, 6); }
  near() { this.tone(700, 0.16, 'sine', 0.2, 0, 1400); }
  thud() { this.hiss(1400, 0.25, 0.5, 0.6); this.tone(300, 0.2, 'sine', 0.25, 0, 90); }
  dead() { this.hiss(900, 0.5, 0.45, 0.5); [440, 330, 220].forEach((f, i) => this.tone(f, 0.2, 'sine', 0.25, this.ctx && this.ctx.currentTime + i * 0.13, f * 0.6)); }
  fever() { if (this.ctx) { [0, 4, 7, 12, 16, 19].forEach((n, i) => this.tone(392 * Math.pow(2, n / 12), 0.3, 'triangle', 0.16, this.ctx.currentTime + i * 0.055)); this.hiss(200, 0.5, 0.9, 0.4); } }
  click() { this.tone(520, 0.07, 'triangle', 0.18, 0, 760); }
  buy() { if (this.ctx) [0, 7, 12].forEach((n, i) => this.tone(523 * Math.pow(2, n / 12), 0.2, 'triangle', 0.2, this.ctx.currentTime + i * 0.09)); }
  music(tempo) { // tel üstünde yürüyüş: zıplayan bas, el çırpma, ıslık
    if (!this.ctx || !this.on || this.ctx.state !== 'running') return; const now = this.ctx.currentTime; if (this.nextT < now) this.nextT = now + 0.05;
    while (this.nextT < now + 0.15) {
      const i = this.step++ % 64, ch = [[0, 4, 7], [9, 12, 16], [5, 9, 12], [7, 11, 14]][i >> 4], f = n => 196 * Math.pow(2, n / 12), b = i % 8, tune = [12, 0, 16, 14, 12, 0, 7, 0, 9, 0, 12, 0, 16, 0, 14, 0][i % 16];
      if (b === 0) this.tone(f(ch[0] - 12), 0.22, 'triangle', 0.24, this.nextT); if (b === 4) this.tone(f(ch[0] - 5), 0.18, 'triangle', 0.18, this.nextT); if (b === 2 || b === 6) { ch.forEach(n => this.tone(f(n), 0.1, 'triangle', 0.055, this.nextT)); this.hiss(2200, 0.05, b === 6 ? 0.13 : 0.05, 1, this.nextT); }
      if (tune && (this.step >> 6) % 2) this.tone(f(tune + (i >> 4 === 2 ? 5 : 12)), 0.2, 'sine', 0.06, this.nextT); if (i % 2) this.hiss(8000, 0.02, 0.025, 2, this.nextT);
      this.nextT += 0.125 / tempo;
    }
  }
}
