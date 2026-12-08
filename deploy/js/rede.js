/* Rede de perguntas → MIA (sentido por rota: "saida": true = da IA para o bloco) · animação do bloco 03 da landing GRV MAX
 *
 * Mesma ideia da rede de integrações de agentes.chat: pacotes de dados correm pelas curvas de cada
 * pergunta até a MIA no centro. A pergunta que "dispara" ganha contorno
 * laranja, a curva acende, três pacotes seguem por ela e,
 * quando chegam, a MIA pulsa. O rosto é o vídeo dela acenando (no HTML do pip; o canvas não desenha rosto).
 * Várias perguntas se sobrepõem, como dados chegando o tempo todo.
 *
 * Bloco 12: o CEO no topo dá a ordem (cfg.ordens) e ela desce ao mesmo tempo para GPT, MIA e Claude;
 * a frase do cartão (.ceo-ordem, se existir) troca a cada ordem.
 *
 * Uso: RedeMIA(canvas, {largura, altura, mia: [x, y], raio, rotas: [{p: [4 pontos da curva], rect}],
 *                       ordens?: {c: [x, y], r, rotas: [{p, alvo}], frases}, recortes?: [[x, y, w, h]]})
 * Coordenadas em px do bloco "Rede" do FigCraft (1200 × 450); o canvas cobre esse bloco.
 */
(function () {
  const LARANJA = [248, 81, 28];
  const cor = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${Math.max(0, Math.min(1, a)).toFixed(3)})`;

  window.RedeMIA = function (canvas, cfg) {
    const ctx = canvas.getContext("2d");
    const [mx, my] = cfg.mia, R = cfg.raio;
    const centros = cfg.centros || [{ c: cfg.mia, r: cfg.raio }];   // pips que recebem os dados (bloco 12: GPT, MIA, Claude)
    const amostra = r => {                             // curva cúbica amostrada em polilinha
      const [p0, p1, p2, p3] = r.p, pts = [];
      for (let i = 0; i <= 48; i++) {
        const u = i / 48, v = 1 - u;
        pts.push([v * v * v * p0[0] + 3 * v * v * u * p1[0] + 3 * v * u * u * p2[0] + u * u * u * p3[0],
                  v * v * v * p0[1] + 3 * v * v * u * p1[1] + 3 * v * u * u * p2[1] + u * u * u * p3[1]]);
      }
      const seg = [];
      let L = 0;
      for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(l); L += l; }
      return { pts, seg, L, rect: r.rect, alvo: r.alvo || 0, saida: r.saida ?? !!cfg.saida };
    };
    const rotas = cfg.rotas.map(amostra);
    const ordens = cfg.ordens ? cfg.ordens.rotas.map(amostra) : [];
    const recortes = cfg.recortes || [];
    const frase = canvas.parentNode && canvas.parentNode.querySelector(".ceo-ordem");
    const ponto = (r, d) => {
      d = Math.max(0, Math.min(r.L, d));
      for (let i = 0; i < r.seg.length; i++) {
        if (d <= r.seg[i] || i === r.seg.length - 1) {
          const t = r.seg[i] ? d / r.seg[i] : 0, a = r.pts[i], b = r.pts[i + 1];
          return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
        }
        d -= r.seg[i];
      }
    };
    const caixa = (x, y, w, h, r) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); };

    let k = 1, dpr = 1;
    function medir() {
      dpr = Math.min(devicePixelRatio || 1, 2);
      const b = canvas.getBoundingClientRect();
      canvas.width = Math.round(b.width * dpr); canvas.height = Math.round(b.height * dpr);
      k = b.width / cfg.largura;
    }
    medir(); addEventListener("resize", medir);

    const VEL = 230;                 // px do layout por segundo
    const eventos = [], pulsos = [];
    let proximo = 0, ultimaRota = -1, proximaOrdem = 0.6, nOrdem = 0, ordemT = -99;
    function ordenar(t) {                            // o CEO manda: a ordem desce para as três IAs juntas
      ordemT = t;
      if (frase && nOrdem) {
        frase.classList.add("troca");
        setTimeout(() => { frase.textContent = cfg.ordens.frases[nOrdem % cfg.ordens.frases.length]; frase.classList.remove("troca"); }, 220);
      }
      nOrdem++;
      for (const o of ordens) eventos.push({ r: o, t0: t + 0.35, sai: false, ordem: true });
    }
    function disparar(t) {
      let i;
      do { i = Math.floor(Math.random() * rotas.length); } while (i === ultimaRota && rotas.length > 1);
      ultimaRota = i;
      // "alterna": conversa nos dois sentidos (bloco 10: o gestor manda e recebe)
      const sai = rotas[i].saida === "alterna" ? Math.random() < 0.5 : !!rotas[i].saida;
      eventos.push({ r: rotas[i], t0: t, sai });
      if (sai && cfg.pulso !== false) pulsos.push({ t, alvo: rotas[i].alvo });   // a IA pulsa ao enviar
    }

    const reduz = matchMedia("(prefers-reduced-motion: reduce)").matches;
    function quadro(ms) {
      requestAnimationFrame(quadro);
      const b = canvas.getBoundingClientRect();
      if (b.bottom < -50 || b.top > innerHeight + 50) return;        // fora da tela: não desenha
      if (Math.abs(b.width / cfg.largura - k) > 0.001) medir();
      const t = reduz ? 0 : ms / 1000;
      if (!reduz && t >= proximo) { disparar(t); proximo = t + 0.75 + Math.random() * 0.6; }
      if (!reduz && ordens.length && t >= proximaOrdem) { ordenar(t); proximaOrdem = t + 4.6; }

      ctx.setTransform(dpr * k, 0, 0, dpr * k, 0, 0);
      ctx.clearRect(0, 0, cfg.largura, cfg.altura);

      // recorte: nada passa por cima das perguntas nem do rosto da MIA
      ctx.save();
      ctx.beginPath(); ctx.rect(-50, -50, cfg.largura + 100, cfg.altura + 100);
      for (const r of rotas) { const [x, y, w, h] = r.rect; ctx.roundRect(x, y, w, h, h / 2); }
      for (const { c: [cx, cy], r: cr } of centros) { ctx.moveTo(cx + cr, cy); ctx.arc(cx, cy, cr, 0, Math.PI * 2); }
      if (cfg.ordens) { const [x, y] = cfg.ordens.c; ctx.moveTo(x + cfg.ordens.r, y); ctx.arc(x, y, cfg.ordens.r, 0, Math.PI * 2); }
      for (const [x, y, w, h] of recortes) ctx.rect(x, y, w, h);
      ctx.clip("evenodd");

      for (let n = eventos.length - 1; n >= 0; n--) {
        const e = eventos[n], s = t - e.t0, dur = e.r.L / VEL;
        if (s < 0) continue;
        if (s > dur + 1.5) { eventos.splice(n, 1); continue; }
        const vida = Math.min(1, s / 0.25) * (1 - Math.max(0, (s - dur) / 1.2));
        // caminho aceso com o tracejado correndo até a MIA
        ctx.lineWidth = 1.8; ctx.strokeStyle = cor(LARANJA, 0.55 * vida);
        ctx.beginPath(); e.r.pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke();
        // trem de pacotes
        for (let j = 0; j < 3; j++) {
          const d = (s - j * 0.1) * VEL;
          if (d < 0 || d > e.r.L) continue;
          const [x, y] = ponto(e.r, e.sai ? e.r.L - d : d), a = 1 - j * 0.28;
          const g = ctx.createRadialGradient(x, y, 0, x, y, 12);
          g.addColorStop(0, cor(LARANJA, 0.45 * a)); g.addColorStop(1, cor(LARANJA, 0));
          ctx.fillStyle = g; ctx.fillRect(x - 12, y - 12, 24, 24);
          ctx.fillStyle = cor(j ? LARANJA : [255, 255, 255], a);
          ctx.beginPath(); ctx.arc(x, y, j ? 2.6 : 3.4, 0, Math.PI * 2); ctx.fill();
          if (!j) { ctx.strokeStyle = cor(LARANJA, a); ctx.lineWidth = 1.6; ctx.stroke(); }
        }
        if (!e.sai && !e.chegou && s >= dur) { e.chegou = true; if (cfg.pulso !== false) pulsos.push({ t, alvo: e.r.alvo }); }
      }
      ctx.restore();

      // contorno laranja na pergunta que está sendo feita
      for (const e of eventos) {
        if (e.ordem) continue;                        // o cartão do CEO acende uma vez por ordem (abaixo)
        const s = t - e.t0, dur = e.r.L / VEL;
        const a = e.sai ? Math.min(1, Math.max(0, (s - dur + 0.15) / 0.2)) * (1 - Math.max(0, (s - dur - 0.6) / 0.8))
                        : Math.min(1, s / 0.2) * (1 - Math.max(0, (s - dur * 0.6) / 0.8));
        if (a <= 0) continue;
        const [x, y, w, h] = e.r.rect;
        ctx.lineWidth = 2; ctx.strokeStyle = cor(LARANJA, 0.9 * a);
        caixa(x - 3, y - 3, w + 6, h + 6, (h + 6) / 2); ctx.stroke();
        ctx.lineWidth = 6; ctx.strokeStyle = cor(LARANJA, 0.12 * a);
        caixa(x - 6, y - 6, w + 12, h + 12, (h + 12) / 2); ctx.stroke();
      }

      if (cfg.ordens) {                               // o CEO pulsa quando a ordem sai
        const s = t - ordemT, [x, y] = cfg.ordens.c, pr = cfg.ordens.r;
        if (s >= 0 && s < 1.1) {
          const u = s / 1.1;
          ctx.lineWidth = 2.5 * (1 - u) + 0.5; ctx.strokeStyle = cor(LARANJA, 0.6 * (1 - u));
          ctx.beginPath(); ctx.arc(x, y, pr + 4 + u * 36, 0, Math.PI * 2); ctx.stroke();
        }
      }

      // a MIA pulsa quando os dados chegam
      for (let n = pulsos.length - 1; n >= 0; n--) {
        const s = t - pulsos[n].t, [px, py] = centros[pulsos[n].alvo].c, pr = centros[pulsos[n].alvo].r;
        if (s > 1.1) { pulsos.splice(n, 1); continue; }
        const u = s / 1.1;
        ctx.lineWidth = 2.5 * (1 - u) + 0.5; ctx.strokeStyle = cor(LARANJA, 0.6 * (1 - u));
        ctx.beginPath(); ctx.arc(px, py, pr + 4 + u * 46, 0, Math.PI * 2); ctx.stroke();
      }
      // anel girando: "pensando"
      ctx.lineWidth = 3; ctx.lineCap = "round"; ctx.strokeStyle = cor(LARANJA, 0.9);
      if (cfg.anel !== false) centros.forEach(({ c: [cx, cy], r: cr }, i) => {
        const a = t * 1.6 + i * 2.1;
        ctx.beginPath(); ctx.arc(cx, cy, cr + 10, a, a + 0.9); ctx.stroke();
        ctx.beginPath(); ctx.arc(cx, cy, cr + 10, a + Math.PI, a + Math.PI + 0.9); ctx.stroke();
      });
      ctx.lineCap = "butt";
    }
    requestAnimationFrame(quadro);
  };
})();
