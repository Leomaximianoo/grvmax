/* Céu da fábrica · fundo animado da landing GRV MAX
 *
 * Mesma ideia do fundo de agentes.chat (um <canvas> fixo atrás da página cuja hora do dia muda
 * com a rolagem), mas com desenho suave, sem pixel, e voltado para a indústria metal mecânica: o
 * horizonte é um parque fabril (galpões de usinagem com telhado em serra e portão com solda,
 * fundição com chaminé, pórtico rolante sobre o pátio de aço, galpão com engrenagem no topo, rack de
 * tubos, cilindros de gás e ciclone de exaustão). Chaminés soltam fumaça, o pórtico leva uma viga I,
 * os portões piscam com faíscas de solda; à noite as janelas acendem. A página atravessa um turno: madrugada
 * e amanhecer no hero, dia nas seções claras, pôr do sol e noite nos agentes ("trabalham enquanto
 * você dorme"), novo dia e pôr do sol no CTA.
 *
 * Uso: CeuDoTurno(canvas, {secoes: [{y, h, h0, h1}], largura: 1440, alvo: elementoDaPagina, fabricas: [y]})
 * y/h em px do layout (1440 de largura); h0/h1 em horas (podem passar de 24); fabricas = y onde o
 * parque fabril de primeiro plano assenta (rola com a página).
 */
(function () {
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));

  // Paleta por hora: topo, meio, base do céu, nuvem, (sem uso), estrelas, silhueta
  const PAL = [
    [0.0,  "#070606", "#0E0C0B", "#1A1310", "#2A2320", "#141110", 1.0, "#050404"],
    [4.2,  "#080707", "#110D0B", "#24150E", "#2C221D", "#151110", 0.9, "#060505"],
    [5.2,  "#0B0909", "#26140C", "#7A2E12", "#4E2A1E", "#24140E", 0.5, "#0A0706"],
    [6.0,  "#1C120D", "#7E3014", "#E8662C", "#C25A2E", "#5E2611", 0.1, "#1A0D08"],
    [6.9,  "#F4DCCB", "#F9E8DA", "#FFF2E6", "#FFFFFF", "#F1D3BE", 0.0, "#E6C3AA"],
    [9.0,  "#F6EDE5", "#FAF6F2", "#FDFBF8", "#FFFFFF", "#EEE5DD", 0.0, "#E9DDD2"],
    [12.0, "#F2EFEC", "#F8F7F5", "#FCFBF9", "#FFFFFF", "#E8E4E0", 0.0, "#E5E0DB"],
    [15.5, "#F8EBDF", "#FBF4EE", "#FDF9F5", "#FFFFFF", "#F0E0D2", 0.0, "#EADACB"],
    [17.2, "#EBA57B", "#F27C46", "#F8511C", "#FFC6A3", "#C64A1C", 0.0, "#7A2A0E"],
    [18.4, "#2C1812", "#6E2B14", "#C9481A", "#8C3C1C", "#3E1A0E", 0.3, "#160B07"],
    [19.8, "#080707", "#120E0C", "#1F1611", "#2A2320", "#15110F", 0.9, "#050404"],
    [24.0, "#070606", "#0E0C0B", "#1A1310", "#2A2320", "#141110", 1.0, "#050404"],
  ].map(([h, a, b, c, d, , s, k]) => ({ h, top: hex(a), mid: hex(b), bot: hex(c), nuv: hex(d), estrela: s, silhueta: hex(k) }));

  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const cor = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${Math.max(0, Math.min(1, a)).toFixed(3)})`;
  const suave = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const gerador = seed => { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; };

  function paleta(hora) {
    const h = ((hora % 24) + 24) % 24;
    let i = 0;
    while (i < PAL.length - 2 && PAL[i + 1].h <= h) i++;
    const A = PAL[i], B = PAL[i + 1], t = (h - A.h) / (B.h - A.h);
    return { top: mix(A.top, B.top, t), mid: mix(A.mid, B.mid, t), bot: mix(A.bot, B.bot, t), nuv: mix(A.nuv, B.nuv, t),
             estrela: A.estrela + (B.estrela - A.estrela) * t, silhueta: mix(A.silhueta, B.silhueta, t) };
  }

  // engrenagem (n dentes) com furo no meio: o furo vai no sentido contrário (regra nonzero = vazado)
  function engrenagem(P, cx, cy, R, n) {
    const r0 = R * 0.78;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2, d = Math.PI / n;
      const pts = [[r0, a - d * 0.5], [R, a - d * 0.3], [R, a + d * 0.3], [r0, a + d * 0.5], [r0, a + d * 1.5]];
      pts.forEach(([rr, aa], k) => { const x = cx + rr * Math.cos(aa), y = cy + rr * Math.sin(aa); (i || k) ? P.lineTo(x, y) : P.moveTo(x, y); });
    }
    P.closePath();
    P.moveTo(cx + R * 0.32, cy); P.arc(cx, cy, R * 0.32, 0, Math.PI * 2, true); P.closePath();
  }

  // Parque fabril metal mecânico em vetor (px do layout, base em y = 0, cresce para cima). Repete na horizontal.
  function parque(largura, seed) {
    const r = gerador(seed);
    const corpo = new Path2D(), linhas = new Path2D();
    const janelas = [], chamines = [], luzes = [], gruas = [], torres = [], faiscas = [];
    const caixa = (x, y, w, h) => corpo.rect(x, y, w, h);
    let x = 30 + r() * 40;
    for (;;) {
      const t = r();
      let w;
      if (t < 0.27) {                                         // galpão de usinagem / caldeiraria: telhado em serra e portão com solda
        w = 140 + r() * 140; const h = 40 + r() * 20, dente = 26, alt = 16;
        if (x + w > largura - 40) break;
        corpo.moveTo(x, 0); corpo.lineTo(x, -h);
        for (let d = 0; d < w - 4; d += dente) {
          const dd = Math.min(dente, w - d);
          corpo.lineTo(x + d, -h - alt * dd / dente); corpo.lineTo(x + d + dd, -h);
        }
        corpo.lineTo(x + w, 0); corpo.closePath();
        for (let jx = x + 9; jx < x + w - 14; jx += 16) janelas.push({ x: jx, y: -h * 0.68, w: 9, h: 5, f: r() });
        const px = x + w * (0.25 + r() * 0.5);
        janelas.push({ x: px - 11, y: -26, w: 22, h: 24, f: 0.9, porta: true });
        faiscas.push({ x: px, y: -6, fase: r() * 10 });
      } else if (t < 0.43) {                                  // fundição / forja com chaminé
        w = 60 + r() * 34; const h = 62 + r() * 38, cw = 13, ch = 96 + r() * 70, cx = x + w * (0.3 + r() * 0.4);
        if (x + w > largura - 40) break;
        caixa(x, -h, w, h);
        corpo.moveTo(x - 4, -h); corpo.lineTo(x + w / 2, -h - 14); corpo.lineTo(x + w + 4, -h); corpo.closePath();
        corpo.moveTo(cx - cw / 2, -h); corpo.lineTo(cx - cw * 0.38, -h - ch); corpo.lineTo(cx + cw * 0.38, -h - ch);
        corpo.lineTo(cx + cw / 2, -h); corpo.closePath();
        caixa(cx - cw * 0.5, -h - ch - 4, cw, 5);
        for (let k = 1; k <= 2; k++) caixa(cx - cw * 0.44, -h - ch * (0.3 * k), cw * 0.88, 3);
        chamines.push({ x: cx, y: -h - ch - 4, fase: r() * 10 });
        luzes.push({ x: cx, y: -h - ch - 8, fase: r() * 6 });
        for (let jy = -h + 12; jy < -12; jy += 15) for (let jx = x + 8; jx < x + w - 10; jx += 13) janelas.push({ x: jx, y: jy, w: 6, h: 7, f: r() });
      } else if (t < 0.58) {                                  // pórtico rolante sobre o pátio de aço
        w = 190 + r() * 60; const h = 96 + r() * 26;
        if (x + w > largura - 40) break;
        for (const lx of [x + 6, x + w - 6]) {                // pernas em A
          corpo.moveTo(lx - 12, 0); corpo.lineTo(lx - 3, -h); corpo.lineTo(lx + 3, -h); corpo.lineTo(lx + 12, 0);
          corpo.lineTo(lx + 7, 0); corpo.lineTo(lx, -h + 22); corpo.lineTo(lx - 7, 0); corpo.closePath();
          caixa(lx - 14, -6, 28, 6);
        }
        caixa(x - 10, -h - 9, w + 20, 9);                     // viga do pórtico
        for (let k = 0, sx = x + 28; k < 3; k++, sx += (w - 70) / 3) {   // pilhas de perfis e chapas
          const camadas = 2 + Math.floor(r() * 3), lw = 34 + r() * 18;
          for (let c = 0; c < camadas; c++) caixa(sx, -8 - (c + 1) * 6, lw, 4.5);
        }
        gruas.push({ x0: x + 30, x1: x + w - 30, y: -h, fase: r() * 6 });
        luzes.push({ x: x + w / 2, y: -h - 12, fase: r() * 6 });
      } else if (t < 0.72) {                                  // galpão alto com a engrenagem no topo
        w = 96 + r() * 30; const h = 70 + r() * 22, R = 26 + r() * 6;
        if (x + w > largura - 40) break;
        caixa(x, -h, w, h);
        corpo.moveTo(x - 5, -h); corpo.lineTo(x + w / 2, -h - 18); corpo.lineTo(x + w + 5, -h); corpo.closePath();
        const gx = x + w / 2, gy = -h - 18 - R - 4;
        caixa(gx - 11, gy + R * 0.7, 3, R * 0.3 + 6); caixa(gx + 8, gy + R * 0.7, 3, R * 0.3 + 6);   // suportes
        engrenagem(corpo, gx, gy, R, 10);
        luzes.push({ x: gx, y: gy - R - 5, fase: r() * 6 });
        for (const jy of [-h + 12, -h + 34]) for (let jx = x + 10; jx < x + w - 12; jx += 15) janelas.push({ x: jx, y: jy, w: 8, h: 10, f: r() });
      } else if (t < 0.83) {                                  // rack cantilever com tubos
        w = 96 + r() * 30; const h = 58 + r() * 14;
        if (x + w > largura - 40) break;
        for (const px of [x + 6, x + w / 2, x + w - 6]) {
          caixa(px - 3, -h, 6, h); caixa(px - 12, -4, 24, 4);
        }
        for (let ay = -14; ay > -h + 6; ay -= 16) {
          caixa(x + 3, ay - 3, w - 6 + 0, 3);                 // braços
          for (let tx = x + 10; tx < x + w - 6; tx += 7.5) {  // tubos deitados (vistos de topo)
            corpo.moveTo(tx + 3.2, ay - 6.4); corpo.arc(tx, ay - 6.4, 3.2, 0, Math.PI * 2); corpo.closePath();
          }
        }
      } else if (t < 0.92) {                                  // cilindros de gás (oxigênio, argônio) num abrigo
        const n = 3 + Math.floor(r() * 3), cw = 11; w = n * (cw + 5) + 14; const h = 44 + r() * 10;
        if (x + w > largura - 40) break;
        corpo.moveTo(x - 4, -h - 4); corpo.lineTo(x + w + 4, -h - 12); corpo.lineTo(x + w + 4, -h - 8); corpo.lineTo(x - 4, 0 - h); corpo.closePath();
        caixa(x, -h - 2, 3, h + 2); caixa(x + w - 3, -h - 10, 3, h + 10);
        for (let i = 0; i < n; i++) {
          const cx = x + 9 + i * (cw + 5), ch = h - 14 - r() * 6;
          caixa(cx, -ch, cw, ch);
          corpo.moveTo(cx + cw, -ch); corpo.arc(cx + cw / 2, -ch, cw / 2, 0, Math.PI, true); corpo.closePath();
          caixa(cx + cw / 2 - 2, -ch - cw / 2 - 4, 4, 5);    // válvula
        }
        linhas.moveTo(x, -h * 0.45); linhas.lineTo(x + w, -h * 0.45);   // corrente
      } else {                                                // ciclone de exaustão (jateamento / pintura)
        w = 66; const h = 112 + r() * 20, cx = x + 22, cr = 15;
        if (x + w > largura - 40) break;
        caixa(cx - cr, -h, cr * 2, h * 0.3);                  // corpo do ciclone
        corpo.moveTo(cx - cr, -h * 0.7); corpo.lineTo(cx - 3, -h * 0.4); corpo.lineTo(cx + 3, -h * 0.4); corpo.lineTo(cx + cr, -h * 0.7); corpo.closePath();
        caixa(cx - 2, -h * 0.4, 4, 8);
        caixa(cx - cr - 1, -h * 0.72, 3, h * 0.72); caixa(cx + cr - 2, -h * 0.72, 3, h * 0.72);   // pernas
        linhas.moveTo(cx - cr, -6); linhas.lineTo(cx + cr, -h * 0.4); linhas.moveTo(cx + cr, -6); linhas.lineTo(cx - cr, -h * 0.4);
        caixa(cx - 4, -h - 20, 8, 20);                        // saída
        caixa(cx - 4, -h - 20, 40, 7); caixa(cx + 30, -h - 20, 7, h * 0.86);   // duto até o exaustor
        caixa(cx + 22, -h * 0.2, 24, h * 0.2);                // exaustor / filtro
      }
      x += w + 8 + r() * 30;
    }
    caixa(0, -8, largura, 8);                                  // muro / pátio
    return { corpo, linhas, janelas, chamines, luzes, gruas, torres, faiscas, largura };
  }

  window.CeuDoTurno = function (canvas, opts) {
    const secoes = opts.secoes, LARG = opts.largura || 1440, alvo = opts.alvo;
    const fixos = opts.fabricas || [];
    const ctx = canvas.getContext("2d");
    const PERTO = parque(1900, 11), LONGE = parque(2300, 29), FUNDO = parque(2100, 47);
    let Wc = 0, Hc = 0, dpr = 1, estrelas = [], nuvens = [], grao = null, lua = null;

    // Pontos de controle hora(y): dentro da seção vai de h0 a h1; na fronteira mistura em ±B px
    const B = 110, pts = [];
    secoes.forEach((s, i) => {
      const ini = i ? s.y + B : s.y, fim = i < secoes.length - 1 ? s.y + s.h - B : s.y + s.h;
      pts.push([ini, s.h0 + (s.h1 - s.h0) * (ini - s.y) / s.h], [fim, s.h0 + (s.h1 - s.h0) * (fim - s.y) / s.h]);
    });
    const horaEm = y => {
      if (y <= pts[0][0]) return pts[0][1];
      for (let i = 1; i < pts.length; i++) if (y <= pts[i][0]) {
        const [y0, h0] = pts[i - 1], [y1, h1] = pts[i], t = (y - y0) / Math.max(1, y1 - y0);
        return h0 + (h1 - h0) * t * t * (3 - 2 * t);
      }
      return pts[pts.length - 1][1];
    };

    function medir() {
      dpr = Math.min(devicePixelRatio || 1, 1.5);
      Wc = innerWidth; Hc = innerHeight;
      canvas.width = Math.round(Wc * dpr); canvas.height = Math.round(Hc * dpr);
      const r = gerador(99);
      estrelas = Array.from({ length: Math.round(Wc * Hc / 2600) }, () => ({ x: r(), y: r() * 0.75, b: 0.3 + r() * 0.7, t: 0.6 + r() * 1.1, f: r() * 6.28 }));
      nuvens = Array.from({ length: 9 }, () => {
        const n = 4 + Math.floor(r() * 4), w = 160 + r() * 260;
        return { x: r(), y: r(), vel: 3 + r() * 7, puffs: Array.from({ length: n }, (_, i) => {
          const u = i / (n - 1);
          return { dx: (u - 0.5) * w, dy: (r() - 0.5) * w * 0.1 - Math.sin(u * Math.PI) * w * 0.1, raio: w * (0.16 + r() * 0.14) };
        }) };
      });
      if (!grao) {                                             // grão de filme bem leve (anti-banding)
        grao = document.createElement("canvas"); grao.width = grao.height = 180;
        const g = grao.getContext("2d"), im = g.createImageData(180, 180);
        for (let i = 0; i < im.data.length; i += 4) { const v = r() * 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = r() * 12; }
        g.putImageData(im, 0, 0);
      }
      if (!lua) {                                              // lua crescente
        lua = document.createElement("canvas"); lua.width = lua.height = 64;
        const g = lua.getContext("2d");
        g.fillStyle = "#F4E6D8"; g.beginPath(); g.arc(32, 32, 16, 0, 7); g.fill();
        g.globalCompositeOperation = "destination-out"; g.beginPath(); g.arc(41, 27, 14, 0, 7); g.fill();
      }
    }
    medir(); addEventListener("resize", medir);

    const brilho = (x, y, raio, c, a) => {
      const g = ctx.createRadialGradient(x, y, 0, x, y, raio);
      g.addColorStop(0, cor(c, a)); g.addColorStop(0.45, cor(c, a * 0.45)); g.addColorStop(1, cor(c, 0));
      ctx.fillStyle = g; ctx.fillRect(x - raio, y - raio, raio * 2, raio * 2);
    };

    // desenha um parque fabril com base em baseY (px de tela), escala e deslocamento horizontal
    function desenhaParque(P, baseY, esc, desloc, s, p, corCorpo, alfa, forte) {
      const per = P.largura * esc, noite = p.estrela;
      const fumaca = mix(mix(p.nuv, p.silhueta, 0.35), [150, 138, 128], noite * 0.45);
      const vapor = mix(p.nuv, [210, 200, 192], noite * 0.3);
      ctx.save(); ctx.globalAlpha = alfa;
      for (let ox = -(((desloc % per) + per) % per); ox < Wc; ox += per) {
        ctx.save(); ctx.translate(ox, baseY); ctx.scale(esc, esc);
        for (const c of P.chamines) for (let k = 0; k < 8; k++) {       // fumaça
          const vida = (s / 14 + c.fase + k / 8) % 1;
          const x = c.x + vida * 110 + Math.sin(vida * 4 + c.fase) * 8, y = c.y - vida * 150;
          brilho(x, y, 8 + vida * 44, fumaca, (1 - vida) ** 1.4 * suave(0, 0.08, vida) * (forte ? 0.55 : 0.4));
        }
        for (const c of P.torres) for (let k = 0; k < 6; k++) {         // vapor da torre
          const vida = (s / 18 + c.fase + k / 6) % 1;
          const x = c.x + vida * 70 + Math.sin(vida * 3 + c.fase) * 10, y = c.y - 6 - vida * 130;
          brilho(x, y, c.w * 0.4 + vida * 80, vapor, (1 - vida) ** 1.6 * suave(0, 0.1, vida) * (forte ? 0.6 : 0.45));
        }
        ctx.fillStyle = cor(corCorpo); ctx.fill(P.corpo);
        ctx.strokeStyle = cor(corCorpo); ctx.lineWidth = 1.6; ctx.stroke(P.linhas);
        for (const g of P.gruas) {                                         // carro do pórtico levando uma viga I
          const u = 0.5 + 0.5 * Math.sin(s * 0.16 + g.fase), tx = g.x0 + (g.x1 - g.x0) * u;
          const cabo = 18 + 26 * (0.5 + 0.5 * Math.sin(s * 0.11 + g.fase * 2)), yc = g.y + 6 + cabo;
          ctx.fillRect(tx - 9, g.y, 18, 6);
          ctx.beginPath(); ctx.moveTo(tx, g.y + 6); ctx.lineTo(tx, yc);
          ctx.lineTo(tx - 18, yc + 8); ctx.moveTo(tx, yc); ctx.lineTo(tx + 18, yc + 8);    // lingas
          ctx.lineWidth = 1.2; ctx.stroke();
          ctx.fillRect(tx - 28, yc + 8, 56, 2.5); ctx.fillRect(tx - 1.5, yc + 8, 3, 9); ctx.fillRect(tx - 28, yc + 15, 56, 2.5);   // perfil I
        }
        for (const f of P.faiscas) {                                       // solda: clarão e faíscas no portão
          const ciclo = (s * 0.3 + f.fase) % 1;
          if (ciclo > 0.62) continue;                                      // pausa entre um cordão e outro
          const forca = (0.3 + 0.7 * noite) * (forte ? 1 : 0.6) * suave(0, 0.03, ciclo) * (1 - suave(0.58, 0.62, ciclo));
          const pisca = 0.65 + 0.35 * Math.sin(s * 41 + f.fase * 13);
          brilho(f.x, f.y - 6, 30, [255, 196, 120], 0.5 * forca * pisca);
          for (let k = 0; k < 12; k++) {
            const vida = (s * 1.6 + k / 12 + f.fase) % 1, ang = -Math.PI / 2 + (((k * 0.618) % 1) - 0.5) * 2.6;
            const v = 18 + (k % 4) * 5;
            const px = f.x + Math.cos(ang) * v * vida, py = f.y + Math.sin(ang) * v * vida + 26 * vida * vida;
            ctx.fillStyle = cor([255, 220 - vida * 90, 150 - vida * 110], forca * (1 - vida));
            ctx.fillRect(px - 0.9, py - 0.9, 1.8, 1.8);
          }
          ctx.fillStyle = cor(corCorpo);
        }
        if (noite > 0.05) for (const j of P.janelas) {                    // janelas acesas
          if (j.f < 0.18) continue;
          const liga = Math.sin(s * 0.25 + j.f * 50) > -0.85 ? 1 : 0.15;
          const c = j.porta ? [255, 172, 96] : j.f > 0.65 ? [255, 196, 120] : [255, 138, 70], a = noite * liga * (forte ? 1 : 0.6);
          ctx.fillStyle = cor(c, a * 0.18); ctx.fillRect(j.x - 4, j.y - 4, j.w + 8, j.h + 8);
          ctx.fillStyle = cor(c, a); ctx.fillRect(j.x, j.y, j.w, j.h);
        }
        for (const l of P.luzes) {                                         // balizamento vermelho
          const liga = ((s * 0.9 + l.fase) % 2) < 0.9 ? 1 : 0.12, a = liga * (0.35 + 0.65 * noite);
          brilho(l.x, l.y, 14, [255, 70, 40], a * 0.5);
          ctx.fillStyle = cor([255, 90, 50], a); ctx.beginPath(); ctx.arc(l.x, l.y, 2.2, 0, 7); ctx.fill();
        }
        ctx.restore();
      }
      ctx.restore();
    }

    let ultimo = 0, rodando = true;
    const reduz = matchMedia("(prefers-reduced-motion: reduce)").matches;
    function quadro(t) {
      if (!rodando) return;
      requestAnimationFrame(quadro);
      if (t - ultimo < 33) return;                       // ~30 qps
      ultimo = t;
      const s = reduz ? 0 : t / 1000;
      const r = alvo.getBoundingClientRect(), esc = r.width / LARG;
      const docY = sy => (sy - r.top) / esc;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // céu: gradiente vertical; cada faixa pega a hora do trecho da página atrás dela
      const N = 28, ceu = ctx.createLinearGradient(0, 0, 0, Hc);
      for (let i = 0; i <= N; i++) {
        const f = i / N, p = paleta(horaEm(docY(f * Hc)));
        ceu.addColorStop(f, cor(f < 0.5 ? mix(p.top, p.mid, f * 2) : mix(p.mid, p.bot, f * 2 - 1)));
      }
      ctx.fillStyle = ceu; ctx.fillRect(0, 0, Wc, Hc);

      const hMeio = horaEm(docY(Hc / 2)), meio = paleta(hMeio), hm = ((hMeio % 24) + 24) % 24;

      // estrelas e a constelação em forma de gráfico (à noite)
      if (meio.estrela > 0.05) {
        for (const e of estrelas) {
          const a = meio.estrela * e.b * (0.55 + 0.45 * Math.sin(s * 1.6 + e.f));
          ctx.fillStyle = `rgba(255,238,224,${a.toFixed(3)})`;
          ctx.beginPath(); ctx.arc(e.x * Wc, e.y * Hc, e.t, 0, 7); ctx.fill();
        }
        const g = [[0.025, 0.3], [0.06, 0.25], [0.095, 0.27], [0.13, 0.18], [0.165, 0.2], [0.2, 0.11]].map(([u, v]) => [u * Wc, v * Hc]);
        ctx.strokeStyle = `rgba(248,81,28,${(0.22 * meio.estrela).toFixed(3)})`; ctx.lineWidth = 1.2;
        ctx.beginPath(); g.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke();
        for (const [x, y] of g) {
          brilho(x, y, 8, [255, 180, 140], 0.3 * meio.estrela);
          ctx.fillStyle = `rgba(255,226,206,${(0.7 * meio.estrela).toFixed(3)})`; ctx.beginPath(); ctx.arc(x, y, 1.6, 0, 7); ctx.fill();
        }
      }

      // sol (dia) ou lua (noite), num arco conforme a hora do meio da tela
      if (hm > 5.6 && hm < 18.8) {
        const u = (hm - 5.6) / 13.2, cx = Wc * (0.04 + 0.92 * u), cy = Hc * (0.6 - 0.48 * Math.sin(Math.PI * u));
        const quente = 1 - suave(7.2, 9, hm) * (1 - suave(15.5, 17.2, hm));
        const c = mix([255, 236, 214], [255, 128, 64], quente);
        brilho(cx, cy, Hc * (0.35 + 0.25 * quente), c, 0.18 + 0.3 * quente);
        ctx.fillStyle = cor(mix([255, 250, 242], [255, 150, 90], quente), 0.5);
        ctx.beginPath(); ctx.arc(cx, cy, 17, 0, 7); ctx.fill();
      } else if (hMeio >= 12) {                                 // lua só na noite dos agentes; no hero (madrugada) não
        const hn = hm >= 18.8 ? hm - 18.8 : hm + 5.2, u = hn / 10.8;
        const cx = Wc * (0.95 - 0.12 * u), cy = Hc * (0.24 - 0.1 * Math.sin(Math.PI * u));   // na borda, longe do texto
        brilho(cx, cy, 90, [244, 230, 216], 0.08);
        ctx.globalAlpha = 0.75; ctx.drawImage(lua, cx - 32, cy - 32); ctx.globalAlpha = 1;
      }

      // nuvens macias: derivam com o tempo e sobem devagar com a rolagem
      const T = Wc + 700, faixa = Hc * 1.5;
      for (const n of nuvens) {
        const cx = ((n.x * T + s * n.vel) % T) - 350;
        const cy = (((n.y * faixa + r.top * 0.06) % faixa) + faixa) % faixa - Hc * 0.25;
        const p = paleta(horaEm(docY(cy))), a = 0.5 * (1 - 0.7 * p.estrela);
        for (const q of n.puffs) brilho(cx + q.dx, cy + q.dy, q.raio, p.nuv, a);
      }

      // horizonte industrial distante, sempre no pé da tela; some quando o parque da frente aparece
      let frente = 0;
      for (const fy of fixos) { const by = fy * esc + r.top; frente = Math.max(frente, suave(-250, -40, by) * (1 - suave(Hc + 60, Hc + 360, by))); }
      if (frente < 0.99) {
        const p = paleta(horaEm(docY(Hc - 30)));
        desenhaParque(FUNDO, Hc + 2, 0.55 * Math.max(esc, 0.6), -r.top * 0.05, s, p, mix(p.silhueta, p.bot, 0.5), 1 - frente, false);
      }

      // parque fabril de primeiro plano, assentado no fim das seções escuras (rola com a página)
      for (const fy of fixos) {
        const by = fy * esc + r.top;
        if (by < -40 || by > Hc + 420 * esc) continue;
        const p = paleta(horaEm(fy - 20));
        desenhaParque(LONGE, by - 4 * esc, 0.68 * esc, 420 * esc, s, p, mix(p.silhueta, p.bot, 0.35), 1, false);
        desenhaParque(PERTO, by, esc, 0, s, p, p.silhueta, 1, true);
      }

      ctx.fillStyle = ctx.createPattern(grao, "repeat"); ctx.fillRect(0, 0, Wc, Hc);
    }
    requestAnimationFrame(quadro);
    return () => { rodando = false; removeEventListener("resize", medir); };
  };
})();
