// ===== Física reutilizável (determinística) =====
// Mundo simula corpos rígidos 2D (caixas/círculos) com gravidade, arrasto aerodinâmico pelo vento,
// turbulência, colisão com o chão (impulso + atrito) e sistemas de partículas. A simulação roda
// uma vez com passo fixo e semente fixa; cada quadro só LÊ o estado -> o mesmo quadro em qualquer processo.
const FPS_SIM = 60;
class Mundo {
  constructor(o = {}) {
    this.g = o.g ?? 2600; this.chao = o.chao ?? 0; this.vento = o.vento || (() => [0, 0]); this.t0 = o.t0 || 0; this.dur = o.dur || 10;
    this.sub = o.sub || 4; this.corpos = []; this.parts = []; this.emissores = []; this.r = rng(o.semente || 1); this.pronto = false; this.escalaTempo = o.escalaTempo || (t => 1);
  }
  // corpo: {x,y,w,h (meia largura/altura), a, vx, vy, va, m, cd (arrasto), solto: t (antes disso fica preso), r (restituição), mu (atrito), forma}
  corpo(c) { c = Object.assign({ a: 0, vx: 0, vy: 0, va: 0, m: 1, cd: 1, solto: 0, r: .25, mu: .6, forma: 'caixa', lim: Infinity }, c); c.I = c.m * (c.w * c.w + c.h * c.h) / 3; c.est = []; this.corpos.push(c); return c }
  // emissor: {t0,t1,taxa, nasce(r,t)->{x,y,vx,vy,vida,tam,cor,tipo,giro,arrasto,peso}}
  emissor(e) { this.emissores.push(e); return e }
  simular() {
    if (this.pronto) return; this.pronto = true;
    const n = Math.ceil(this.dur * FPS_SIM) + 2, dt = 1 / FPS_SIM / this.sub;
    // partículas: nascem pelo emissor e evoluem pelo próprio caminho
    for (const e of this.emissores) { const r = rng(e.semente || 7); let acc = 0;
      for (let f = 0; f < n; f++) { const t = this.t0 + f / FPS_SIM; if (t < e.t0 || t > e.t1) continue; acc += (typeof e.taxa === 'function' ? e.taxa(t) : e.taxa) / FPS_SIM;
        while (acc >= 1) { acc -= 1; const p = Object.assign({ vida: 2, tam: 20, cor: '#ccc', tipo: 'poeira', giro: 0, arrasto: 1.5, peso: .3, a: 0 }, e.nasce(r, t)); p.t = t; p.traj = this._traj(p, t); this.parts.push(p) } } }
    let t = this.t0; for (const c of this.corpos) c.est.push([c.x, c.y, c.a]);
    for (let f = 1; f < n; f++) {
      for (let s = 0; s < this.sub; s++) { const dts = dt * this.escalaTempo(t); for (const c of this.corpos) this._passo(c, t, dts); t += dt }
      for (const c of this.corpos) c.est.push([c.x, c.y, c.a]);
    }
  }
  _traj(p, t) {
    const st = [], n = Math.ceil(p.vida * FPS_SIM); let x = p.x, y = p.y, vx = p.vx, vy = p.vy, a = p.a, dt = 1 / FPS_SIM;
    for (let i = 0; i <= n; i++) { st.push([x, y, a]); const tt = t + i * dt; const [wx, wy] = this.vento(tt, x, y); vx += ((wx - vx) * p.arrasto) * dt; vy += ((wy - vy) * p.arrasto + this.g * p.peso) * dt;
      x += vx * dt; y += vy * dt; a += p.giro * dt; if (y > this.chao && p.quica) { y = this.chao; vy *= -.35; vx *= .8 } }
    return st;
  }
  _passo(c, t, dt) {
    if (t < c.solto) return;
    const [wx, wy] = this.vento(t, c.x, c.y), rx = wx - c.vx, ry = wy - c.vy, sp = Math.hypot(rx, ry);
    const area = (c.w + c.h) * 2 / 100, k = .0009 * c.cd * area * sp / c.m;  // arrasto ~ v²
    let ax = rx * k, ay = ry * k + this.g;
    const turb = noise1(t * 3 + c.x * .01) * sp * .0006 * c.cd / c.m; c.va += turb * dt * 60;
    c.vx += ax * dt; c.vy += ay * dt; c.va *= Math.pow(.6, dt); c.x += c.vx * dt; c.y += c.vy * dt; c.a += c.va * dt;
    // velocidade limite (ex.: objetos que "saem" do quadro)
    const v = Math.hypot(c.vx, c.vy); if (v > c.lim) { c.vx *= c.lim / v; c.vy *= c.lim / v }
    // colisão com o chão
    const pts = c.forma === 'circulo' ? [[0, c.h]] : [[-c.w, -c.h], [c.w, -c.h], [c.w, c.h], [-c.w, c.h]];
    for (const [px, py] of pts) {
      const co = Math.cos(c.a), si = Math.sin(c.a), qx = c.forma === 'circulo' ? 0 : px * co - py * si, qy = c.forma === 'circulo' ? c.h : px * si + py * co, wyp = c.y + qy;
      if (wyp > this.chao) { c.y -= (wyp - this.chao);
        const vxp = c.vx - c.va * qy, vyp = c.vy + c.va * qx;
        if (vyp > 0) { const jn = -(1 + c.r) * vyp / (1 / c.m + (qx * qx) / c.I); c.vy += jn / c.m; c.va += qx * jn / c.I;
          const jt = cl(-vxp / (1 / c.m + (qy * qy) / c.I), -c.mu * Math.abs(jn), c.mu * Math.abs(jn)); c.vx += jt / c.m; c.va -= qy * jt / c.I }
        if (c.forma === 'circulo') c.va = c.vx / c.h;
      }
    }
  }
  estado(c, T) { this.simular(); const f = (T - this.t0) * FPS_SIM; if (f <= 0) return c.est[0]; const i = Math.min(Math.floor(f), c.est.length - 2), u = f - i, a = c.est[i], b = c.est[i + 1]; return [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)] }
  // desenha partículas vivas no instante T
  particulas(T, filtro) {
    this.simular();
    for (const p of this.parts) { if (filtro && !filtro(p)) continue; const d = T - p.t; if (d < 0 || d > p.vida) continue; const f = d * FPS_SIM, i = Math.min(Math.floor(f), p.traj.length - 1), s = p.traj[i], u = d / p.vida;
      const a = p.alfa ? p.alfa(u) : (u < .15 ? u / .15 : 1 - (u - .15) / .85);
      if (p.tipo === 'poeira' || p.tipo === 'fumaca') { const tam = p.tam * (1 + u * (p.cresce ?? 2)); X.globalAlpha = a * (p.op ?? .6); X.drawImage(blob(p.cor), s[0] - tam, s[1] - tam, tam * 2, tam * 2) }
      else if (p.tipo === 'folha') { X.save(); X.translate(s[0], s[1]); X.rotate(s[2]); X.globalAlpha = a; el(0, 0, p.tam, p.tam * .45, p.cor, 2.5); line(-p.tam, 0, p.tam, 0, 2, shade(p.cor, -.3)); X.restore() }
      else if (p.tipo === 'gota') { const v = p.traj[Math.min(i + 1, p.traj.length - 1)]; X.globalAlpha = a; line(s[0], s[1], s[0] - (v[0] - s[0]) * 2, s[1] - (v[1] - s[1]) * 2, p.tam, p.cor) }
      else if (p.tipo === 'detrito') { X.save(); X.translate(s[0], s[1]); X.rotate(s[2]); X.globalAlpha = a; rr(-p.tam, -p.tam * .5, p.tam * 2, p.tam, 2, p.cor, 3); X.restore() }
      else if (p.tipo === 'brilho') { X.globalAlpha = a; ci(s[0], s[1], p.tam, p.cor, 0) }
    }
    X.globalAlpha = 1;
  }
}
// campo de vento com rajadas: base(t) px/s para o leste (+x) e turbulência
function campoVento(base, rajada = .35, sem = 3) { return (t, x, y) => { const b = base(t); return [b * (1 + rajada * noise1(t * 1.7 + x * .002 + sem)), b * .08 * noise1(t * 2.3 + y * .003 + sem * 2) - Math.abs(b) * .02] } }
// chuva analítica (sem simulação): gotas inclinadas pelo vento
function chuva(T, n, intensidade, inclin, cor = 'rgba(200,215,235,.55)') { X.setTransform(1, 0, 0, 1, 0, 0); X.strokeStyle = cor; X.lineWidth = 3; X.beginPath(); for (let i = 0; i < n * intensidade; i++) { const vel = 2200 + hash(i) * 900, y = ((hash(i * 3) * H + T * vel) % (H + 200)) - 100, x = ((hash(i * 7) * (W + 600) + T * vel * inclin) % (W + 600)) - 300, l = 40 + hash(i * 5) * 40; X.moveTo(x, y); X.lineTo(x - inclin * l, y - l) } X.stroke() }
