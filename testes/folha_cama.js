function renderAt(T) { X = G0; X.setTransform(1, 0, 0, 1, 0, 0); X.fillStyle = '#f3efe8'; X.fillRect(0, 0, W, H);
  const ts = [0.3, 1.3, 2.0, 2.5, 3.2, 3.7, 4.2, 4.9, 5.4, 5.8, 6.1, 6.4];
  ts.forEach((t, i) => { const cx = 190 + (i % 3) * 350, cy = 420 + Math.floor(i / 3) * 470; X.save(); X.translate(cx, cy); X.scale(.42, .42);
    X.fillStyle = '#d8cfc0'; X.fillRect(-700, 0, 1400, 10); rr(-560, -170, 620, 170, 16, '#7a5a3a', 4); rr(-560, -194, 620, 34, 14, '#f4f1ea', 4); rr(-540, -230, 150, 50, 20, '#ffffff', 4);
    const p = acordarLevantar(t); pessoa(DAVI, { x: 0, y: 0, s: 1, yaw: .85, dir: 1, t, ...p, ex: EXP[p.ex] || EXP.neutro, piscar: p.piscar || 0 });
    X.restore(); txt(t.toFixed(1) + ' s · ' + (p.estado || ''), cx, cy + 40, 24, '#3a2f4a', { font: 'Inter,sans-serif', weight: '800' }) });
}
window.STUDIO = { renderAt, duration: () => 1 };
