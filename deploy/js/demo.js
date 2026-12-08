/* Demos do bloco 07 (Quatro superpoderes) · prévia da landing GRV MAX
 *
 * Mesma ideia da demo "Theo's computer" de agentes.chat: a câmera aproxima e passeia pela tela real,
 * um cursor com o nome de quem age (a MIA ou "Você") clica e digita, avisos aparecem e o trilho
 * de etapas embaixo da tela mostra o progresso. Tudo roda por cima das capturas 2x (2032 × 1278),
 * então as coordenadas dos roteiros estão em px dessa imagem.
 */
(function () {
  const IW = 2032, IH = 1278;
  // rosto da MIA: o vídeo dela acenando em loop (mesmo dos pips)
  const ROSTO = '<video autoplay muted loop playsinline preload="metadata" poster="assets/animacoes/mia-acena-poster.png?v=2" aria-hidden="true">' +
    '<source src="assets/animacoes/mia-acena-web.webm?v=2" type="video/webm"><source src="assets/animacoes/mia-acena-web.mp4?v=2" type="video/mp4"></video>';
  const SETA = '<svg viewBox="0 0 16 20"><path d="M1 1v15.5l4.2-4 2.9 6.6 2.6-1.1-2.9-6.5H14z" fill="#151311" stroke="#fff" stroke-width="1.4" stroke-linejoin="round"/></svg>';
  const reduz = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // roteiros: cada etapa é uma lista de passos
  // cam [x, y, zoom] · vai [x, y] (cursor) · quem "mia"|"voce" · clica · hl [x, y, w, h] · campo {r, t, fs} · aviso texto · espera s
  const ROTEIROS = {
    assistente: [
      [{ cam: [1016, 639, 1] }, { quem: "voce", de: [1500, 760] }, { espera: 0.5 }, { vai: [1010, 1172] }, { clica: 1 },
       { cam: [1240, 1172, 2] }, { campo: { r: [826, 1146, 1048, 52], t: "Quais clientes devem atrasar o pagamento este mês?", fs: 24 } },
       { vai: [1842, 1172] }, { clica: 1 }, { campo: null }, { espera: 0.3 }],
      [{ cam: [1180, 200, 1.9] }, { quem: "mia", de: [1700, 420] }, { vai: [1000, 264] }, { hl: [878, 236, 996, 56] },
       { aviso: ["A MIA consultou o ERP", "max_risco_de_atraso · resposta em 560 ms"] }, { espera: 1.6 }],
      [{ hl: null }, { cam: [1370, 560, 1.3] }, { vai: [1300, 316] }, { hl: [876, 298, 964, 38] },
       { aviso: ["8 clientes em risco alto", "R$ 75.206,67 a vencer este mês"] }, { espera: 1.2 }, { hl: [876, 345, 1000, 640] },
       { vai: [1500, 700] }, { espera: 1.4 }],
      [{ hl: null }, { cam: [1300, 1030, 1.7] }, { vai: [1200, 1040] }, { hl: [876, 975, 1000, 150] },
       { aviso: ["Você decide com o número na mão", "Os dois vencimentos desta semana vêm primeiro"] }, { espera: 2 }, { hl: null },
       { cam: [1016, 639, 1] }, { espera: 0.8 }],
    ],
    financeiro: [
      [{ cam: [1016, 639, 1] }, { quem: "mia", de: [1500, 700] }, { vai: [1960, 104] }, { clica: 1 }, { hl: [1906, 84, 106, 40] },
       { aviso: ["Painel atualizado agora", "Direto do ERP, sem planilha"] }, { espera: 1.2 }, { hl: null }],
      [{ cam: [1164, 305, 1.55] }, { vai: [540, 300] }, { hl: [330, 232, 408, 147] }, { aviso: ["Posição líquida", "R$ 2.497.324,02 hoje"] },
       { espera: 1 }, { vai: [960, 300] }, { hl: [751, 232, 407, 147] }, { espera: 0.8 }, { vai: [1380, 300] }, { hl: [1172, 232, 407, 147] },
       { espera: 0.8 }, { vai: [1800, 300] }, { hl: [1593, 232, 406, 147] }, { aviso: ["Atrasados nos últimos 30 dias", "R$ 539.069,30 entre pagar e receber"] },
       { espera: 1.2 }, { hl: null }],
      [{ cam: [1164, 600, 1.5] }, { vai: [700, 600] }, { hl: [330, 495, 830, 163] },
       { aviso: ["Atenção no Bradesco", "R$ 173.949,00 a receber vencido"] }, { vai: [612, 627] }, { espera: 1.6 }, { hl: null }],
      [{ cam: [1164, 1060, 1.45] }, { vai: [900, 990] }, { hl: [786, 965, 1205, 70] },
       { aviso: ["Composição do caixa", "70,5% está no Bradesco Conta Cobrança"] }, { espera: 1.4 }, { hl: null }, { cam: [1016, 639, 1] },
       { espera: 0.6 }],
    ],
    producao: [
      [{ cam: [1165, 425, 1.5] }, { quem: "mia", de: [1200, 640] }, { vai: [570, 430] }, { hl: [496, 346, 152, 158] },
       { aviso: ["15 máquinas paradas agora", "Status da máquina em tempo real"] }, { espera: 1.6 }, { hl: null }],
      [{ vai: [1410, 430] }, { hl: [1336, 346, 152, 158] }, { aviso: ["12 recursos em gargalo", "16 ordens alimentando o gargalo"] },
       { espera: 0.9 }, { vai: [1750, 430] }, { hl: [1678, 346, 154, 158] }, { espera: 1.2 }, { hl: null }],
      [{ cam: [745, 720, 1.6] }, { vai: [600, 678] }, { hl: [350, 654, 786, 46] },
       { aviso: ["OP-000229 · Chassi", "Parada há 113,1 dias na BANCADA 01"] }, { espera: 2 }, { hl: null }],
      [{ cam: [1170, 1160, 1.45] }, { vai: [900, 1194] }, { hl: [350, 1172, 1640, 44] },
       { aviso: ["Chamado urgente", "TORNO CNC aberto há 73 dias"] }, { espera: 1.8 }, { hl: null }, { cam: [1016, 639, 1] }, { espera: 0.6 }],
    ],
    orcamentos: [
      [{ cam: [1016, 639, 1] }, { quem: "mia", de: [1400, 700] }, { vai: [1126, 101] }, { clica: 1 }, { hl: [1036, 82, 180, 40] },
       { aviso: ["Últimos 12 meses", "225 orçamentos no período"] }, { espera: 1.2 }, { hl: null }],
      [{ cam: [1160, 356, 1.7] }, { vai: [1150, 360] }, { hl: [984, 278, 353, 156] },
       { aviso: ["Desvio do custo", "R$ 45,1 mi abaixo do orçado"] }, { espera: 1.8 }, { hl: null }],
      [{ cam: [1300, 520, 1.7] }, { vai: [1200, 501] }, { clica: 1 }, { campo: { r: [1035, 480, 535, 42], t: "Parrilla 800", fs: 22 } },
       { espera: 0.4 }, { campo: null }, { cam: [1160, 740, 1.3] }, { vai: [700, 720] }, { hl: [348, 692, 1640, 56] },
       { aviso: ["ORV-00272 encontrado", "Parrilla 800 · kit completo"] }, { espera: 1.2 }],
      [{ vai: [1878, 720] }, { clica: 1 }, { hl: [1829, 700, 100, 40] }, { aviso: ["A MIA abriu a análise", "Custo orçado x realizado do ORV-00272"] },
       { espera: 1.8 }, { hl: null }, { cam: [1016, 639, 1] }, { espera: 0.6 }],
    ],
  };

  const suave = u => u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; return e; };

  function Demo(box, key, rail) {
    const roteiro = ROTEIROS[key];
    if (!roteiro) return;
    const mundo = el("div", "mundo");
    const img = new Image(); img.src = (window.DEMO_IMG || "").replace("{k}", key); img.alt = "";
    mundo.style.width = IW + "px"; mundo.style.height = IH + "px";
    const hl = el("div", "hl"), campo = el("div", "campo");
    mundo.append(img, hl, campo);
    const cursor = el("div", "cursor", SETA + `<b>${ROSTO}MIA</b>`);
    const clique = el("div", "clique");
    const aviso = el("div", "aviso", `${ROSTO}<span><strong></strong><em></em></span>`);
    aviso.querySelector("em").style.fontStyle = "normal";
    box.append(mundo, clique, cursor, aviso);

    // trilho de etapas
    const etapas = (window.DEMO_ETAPAS || {})[key] || [];
    const lis = etapas.map(t => { const li = el("li", "", "<i></i>"); li.append(t); rail && rail.append(li); return li; });

    const cam = { x: IW / 2, y: IH / 2, z: 1 }, cur = { x: IW * 0.7, y: IH * 0.6, vis: 0 };
    let tw = [];   // animações em andamento
    function anima(obj, alvo, dur) {
      return new Promise(res => tw.push({ obj, de: { ...obj }, alvo, t0: performance.now(), dur: dur * 1000, res }));
    }
    function aplica() {
      const W = box.clientWidth, H = box.clientHeight, k = W / IW, s = k * cam.z;
      let tx = W / 2 - cam.x * s, ty = H / 2 - cam.y * s;
      tx = Math.min(0, Math.max(W - IW * s, tx)); ty = Math.min(0, Math.max(H - IH * s, ty));   // não mostra fora da tela
      mundo.style.transform = `translate(${tx}px,${ty}px) scale(${s})`;
      const cx = tx + cur.x * s, cy = ty + cur.y * s;
      cursor.style.transform = `translate(${cx}px,${cy}px)`;
      cursor.style.opacity = cur.vis;
      clique.style.left = cx + "px"; clique.style.top = cy + "px";
    }
    function quadro(t) {
      if (!box.isConnected) return;   // demo ampliada fechada
      requestAnimationFrame(quadro);
      tw = tw.filter(a => {
        const u = Math.min(1, (t - a.t0) / a.dur), e = suave(u);
        for (const k in a.alvo) a.obj[k] = a.de[k] + (a.alvo[k] - a.de[k]) * e;
        if (u >= 1) { a.res(); return false; }
        return true;
      });
      aplica();
    }
    requestAnimationFrame(quadro);

    const visivel = () => { const b = box.getBoundingClientRect(); return b.bottom > 0 && b.top < innerHeight; };
    const dorme = s => new Promise(r => setTimeout(r, s * 1000));
    async function espera(s) { await dorme(s); while (!visivel()) await dorme(0.4); }
    const caixa = (e, r) => { e.style.left = r[0] + "px"; e.style.top = r[1] + "px"; e.style.width = r[2] + "px"; e.style.height = r[3] + "px"; };

    async function passo(p) {
      if (p.cam) await anima(cam, { x: p.cam[0], y: p.cam[1], z: p.cam[2] }, 1.1);
      if (p.quem) {
        cursor.classList.toggle("voce", p.quem === "voce");
        cursor.querySelector("b").lastChild.textContent = p.quem === "voce" ? "Você" : "MIA";
        if (p.de) { cur.x = p.de[0]; cur.y = p.de[1]; }
        await anima(cur, { vis: 1 }, 0.3);
      }
      if (p.vai) { const d = Math.hypot(p.vai[0] - cur.x, p.vai[1] - cur.y); await anima(cur, { x: p.vai[0], y: p.vai[1] }, Math.min(1.1, 0.35 + d / 1800)); }
      if (p.clica) { clique.classList.remove("on"); void clique.offsetWidth; clique.classList.add("on"); await espera(0.35); }
      if ("hl" in p) { if (p.hl) { caixa(hl, p.hl); hl.style.opacity = 1; } else hl.style.opacity = 0; await espera(0.25); }
      if ("campo" in p) {
        if (!p.campo) { campo.style.opacity = 0; await espera(0.2); }
        else {
          caixa(campo, p.campo.r); campo.style.fontSize = (p.campo.fs || 24) + "px"; campo.innerHTML = "<span></span><i></i>"; campo.style.opacity = 1;
          const sp = campo.firstChild;
          for (const ch of p.campo.t) { sp.textContent += ch; await dorme(ch === " " ? 0.05 : 0.03 + Math.random() * 0.05); }
          await espera(0.4);
        }
      }
      if (p.aviso) {
        aviso.classList.remove("on"); await dorme(0.15);
        aviso.querySelector("strong").textContent = p.aviso[0]; aviso.querySelector("em").textContent = p.aviso[1];
        aviso.classList.add("on");
      }
      if (p.espera) await espera(p.espera);
    }

    async function roda() {
      while (!visivel()) await dorme(0.4);
      for (;;) {
        for (let e = 0; e < roteiro.length; e++) {
          if (!box.isConnected) return;
          lis.forEach((li, i) => { li.classList.toggle("on", i === e); li.querySelector("i").style.setProperty("--p", i < e ? 1 : 0); });
          const t0 = performance.now(), barra = lis[e] && lis[e].querySelector("i");
          let vivo = true;
          (function enche() { if (!vivo || !barra) return; barra.style.setProperty("--p", Math.min(0.95, (performance.now() - t0) / 7000)); requestAnimationFrame(enche); })();
          for (const p of roteiro[e]) { if (!box.isConnected) return; await passo(p); }
          vivo = false; if (barra) barra.style.setProperty("--p", 1);
          aviso.classList.remove("on");
        }
        await anima(cur, { vis: 0 }, 0.3);
        await espera(1.2);
      }
    }
    if (reduz) { lis[0] && lis[0].classList.add("on"); aplica(); return; }
    roda();
  }

  window.DemoGRV = (box, key, rail) => ROTEIROS[key] && (Demo(box, key, rail), true);   // usado pelo ampliar (amplia.js)

  document.querySelectorAll(".demo").forEach((box, i) => {
    const key = box.dataset.key;
    const rail = document.querySelector(`.etapas[data-key="${key}"]`);
    setTimeout(() => Demo(box, key, rail), i * 900);   // começam defasadas, como pessoas diferentes trabalhando
  });
})();
