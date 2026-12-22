// Kalıcı kayıt, görevler, günlük hediye
const YOYOS = [ // yoyo yüzleri: desen, renkler, fiyat
  { k: 'ring', c: ['#e8534f', '#fff3d6'], price: 0 }, { k: 'half', c: ['#ffd166', '#3f8fc4'], price: 800 }, { k: 'dots', c: ['#5bb8a6', '#ffffff'], price: 1800 }, { k: 'melon', c: ['#3f9a63', '#ff5f6d'], price: 3200 }, { k: 'pie', c: ['#ff8a3d', '#ffe9b0'], price: 5000 },
  { k: 'swirl', c: ['#ff8fc7', '#ffffff'], price: 7500 }, { k: 'star', c: ['#3f6fd0', '#ffd166'], price: 11000 }, { k: 'swirl', c: ['#2f9a6a', '#c8f56a'], price: 16000 }, { k: 'pie', c: ['#7a4fb0', '#ffb3e0'], price: 24000 }, { k: 'space', c: ['#2a1f66', '#ffffff'], price: 36000 }];
const GOALS = { dist: [60, 150, 300, 500, 800, 1200, 1800], corn: [80, 400, 1200, 3000, 7000, 15000], dog: [20, 80, 250, 600, 1500], lates: [3, 15, 40, 100, 250], fevers: [1, 5, 15, 40, 100] };

class Store {
  constructor() {
    this.d = { best: 0, corn: 0, own: [0], skin: 0, sound: true, level: {}, prog: {}, day: '', streak: 0, runs: 0 };
    try { Object.assign(this.d, JSON.parse(localStorage.getItem('vuyyo') || '{}')); } catch (e) {}
  }
  save() { try { localStorage.setItem('vuyyo', JSON.stringify(this.d)); } catch (e) {} }
  add(n) { this.d.corn += n; this.save(); }
  pick(i) { // sahipse takar, değilse satın alır
    const d = this.d; if (!d.own.includes(i)) { if (d.corn < YOYOS[i].price) return false; d.corn -= YOYOS[i].price; d.own.push(i); }
    d.skin = i; this.save(); return true;
  }
  goals() { return Object.keys(GOALS).map(k => { const l = this.d.level[k] || 0, a = GOALS[k], need = l < a.length ? a[l] : Math.round(a[a.length - 1] * Math.pow(1.5, l - a.length + 1)); return { k, need, have: Math.min(need, this.d.prog[k] || 0), prize: 100 * (l + 1) }; }); }
  finish(run) { // tur bitti: rekor, mısır, görevler; dönen: {record, done[]}
    const d = this.d, p = d.prog, record = run.metres > d.best; d.runs++; if (record) d.best = run.metres;
    p.dist = Math.max(p.dist || 0, run.metres); p.corn = (p.corn || 0) + run.got; p.dog = Math.round((p.dog || 0) + run.dog); p.lates = (p.lates || 0) + run.lates; p.fevers = (p.fevers || 0) + run.fevers;
    const done = this.goals().filter(g => g.have >= g.need); done.forEach(g => { d.level[g.k] = (d.level[g.k] || 0) + 1; d.corn += g.prize; });
    d.corn += run.got; this.save(); return { record: record && d.runs > 1, done };
  }
  gift() { // bugün alınmadıysa {day, n}
    const day = new Date().toDateString(); if (this.d.day === day) return null;
    const s = this.d.day === new Date(Date.now() - 864e5).toDateString() ? this.d.streak + 1 : 1; return { day: s, n: 100 * Math.min(s, 7) };
  }
  takeGift(g) { this.d.day = new Date().toDateString(); this.d.streak = g.day; this.add(g.n); }
}
