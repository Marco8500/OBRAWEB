/* Banderes que onegen (només franges), dibuixades en canvas 2D */

const FLAGS = {
  // Tricolor republicana: roig, groc i morat (franges iguals)
  republicana: { colors: ['#b8262b', '#e3b23c', '#6b3a87'], ratios: [1, 1, 1] },
  // Roig-groc-roig (la franja central, doble)
  franquista: { colors: ['#b8262b', '#e3b23c', '#b8262b'], ratios: [1, 2, 1] }
};

export function initFlags({ reduced, mobile }) {
  const canvases = [...document.querySelectorAll('canvas[data-flag]')];
  canvases.forEach((cv) => {
    const def = FLAGS[cv.dataset.flag] || FLAGS.republicana;
    const ctx = cv.getContext('2d');
    let W = 0, H = 0, dpr = 1, running = false, raf = 0, t0 = performance.now();
    const total = def.ratios.reduce((a, b) => a + b, 0);

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2);
      const r = cv.getBoundingClientRect();
      W = Math.max(1, Math.round(r.width * dpr));
      H = Math.max(1, Math.round(r.height * dpr));
      cv.width = W; cv.height = H;
      draw(reduced ? 0.8 : (performance.now() - t0) / 1000);
    };

    const draw = (t) => {
      ctx.clearRect(0, 0, W, H);
      const poleW = Math.max(4, 5 * dpr);
      const poleX = 6 * dpr;
      // Màstil
      const g = ctx.createLinearGradient(poleX, 0, poleX + poleW, 0);
      g.addColorStop(0, '#6d5526'); g.addColorStop(0.5, '#e8c873'); g.addColorStop(1, '#5b461e');
      ctx.fillStyle = g;
      ctx.fillRect(poleX, 6 * dpr, poleW, H - 6 * dpr);
      ctx.beginPath();
      ctx.arc(poleX + poleW / 2, 6 * dpr, poleW * 0.9, 0, Math.PI * 2);
      ctx.fill();

      const fx = poleX + poleW;
      const fw = W - fx - 10 * dpr;
      const fh = Math.min(H * 0.78, fw * 0.66);
      const top = 12 * dpr;
      const step = Math.max(1, Math.round((mobile ? 3 : 2) * dpr));
      const amp = fh * 0.075;

      for (let x = 0; x < fw; x += step) {
        const k = x / fw;
        const ph = (x / dpr) * 0.028 - t * 3.1;
        const wave = Math.sin(ph) + 0.35 * Math.sin(ph * 0.47 + 1.7);
        const dy = wave * amp * (0.15 + k);
        const shrink = 1 - 0.04 * k * (1 + Math.cos(ph));
        const h = fh * shrink;
        const y0 = top + dy + (fh - h) / 2;
        let acc = 0;
        for (let i = 0; i < def.colors.length; i++) {
          const sh = (def.ratios[i] / total) * h;
          ctx.fillStyle = def.colors[i];
          ctx.fillRect(fx + x, y0 + acc, step + 0.6, sh + 0.6);
          acc += sh;
        }
        // Ombres i llums de la tela
        const shade = Math.cos(ph) * (0.25 + k * 0.75);
        ctx.fillStyle = shade > 0 ? `rgba(255,240,220,${shade * 0.16})` : `rgba(10,5,8,${-shade * 0.42})`;
        ctx.fillRect(fx + x, y0, step + 0.6, h + 0.6);
      }
      // Ombra del màstil sobre la tela
      const sg = ctx.createLinearGradient(fx, 0, fx + 18 * dpr, 0);
      sg.addColorStop(0, 'rgba(0,0,0,.35)'); sg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = sg;
      ctx.fillRect(fx, top - amp, 18 * dpr, fh + amp * 2);
    };

    const loop = (now) => {
      if (!running) return;
      draw((now - t0) / 1000);
      raf = requestAnimationFrame(loop);
    };

    new ResizeObserver(resize).observe(cv);
    if (!reduced) {
      new IntersectionObserver(([e]) => {
        if (e.isIntersecting && !running) { running = true; raf = requestAnimationFrame(loop); }
        else if (!e.isIntersecting) { running = false; cancelAnimationFrame(raf); }
      }, { rootMargin: '100px' }).observe(cv);
    }
  });
}
