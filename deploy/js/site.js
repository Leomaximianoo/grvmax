/* GRV MAX · ligações da landing responsiva
 * - menu do celular/tablet e CTA fixo no rodapé da tela (celular)
 * - céu do turno (ceu.js) medido na página real: refaz quando a altura muda (fontes, imagens, troca de faixa)
 * - redes animadas dos blocos 03 e 12 (rede.js) num "palco" de 1200 px escalado à largura do container (desktop)
 * - no tablet e no celular, os chips das redes acendem um por vez
 */
(function () {
  const reduz = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ic = n => `<svg class="i" aria-hidden="true"><use href="#i-${n}"/></svg>`;

  // ---------- menu ----------
  const topo = document.querySelector(".topo"), botao = document.querySelector(".abre-menu");
  if (botao) {
    const fecha = () => { topo.classList.remove("aberto"); botao.setAttribute("aria-expanded", "false"); botao.setAttribute("aria-label", "Abrir menu"); };
    botao.addEventListener("click", () => {
      const abre = !topo.classList.contains("aberto");
      topo.classList.toggle("aberto", abre);
      botao.setAttribute("aria-expanded", abre); botao.setAttribute("aria-label", abre ? "Fechar menu" : "Abrir menu");
    });
    document.querySelectorAll(".menu a").forEach(a => a.addEventListener("click", fecha));
    addEventListener("keydown", e => { if (e.key === "Escape") fecha(); });
  }

  // ---------- CTA fixo (celular): aparece depois do hero e some perto do CTA final ----------
  const fixo = document.querySelector(".cta-fixo"), hero = document.querySelector(".hero"), final = document.querySelector(".cta-final");
  if (fixo && hero && final && "IntersectionObserver" in window) {
    let passouHero = false, vendoFinal = false;
    const aplica = () => {
      const on = passouHero && !vendoFinal;
      fixo.classList.toggle("on", on);
      fixo.setAttribute("aria-hidden", !on);
      fixo.querySelector("a").tabIndex = on ? 0 : -1;
    };
    new IntersectionObserver(([e]) => { passouHero = !e.isIntersecting && e.boundingClientRect.top < 0; aplica(); }).observe(hero);
    new IntersectionObserver(([e]) => { vendoFinal = e.isIntersecting; aplica(); }, { rootMargin: "0px 0px -10% 0px" }).observe(final);
  }

  // ---------- céu do turno ----------
  const main = document.querySelector("main"), canvas = document.querySelector(".ceu");
  if (main && canvas && window.CeuDoTurno && !reduz) {
    document.documentElement.classList.add("ceu-on");
    let parar = null, alturaAnt = 0, larguraAnt = 0, timer = 0;
    const monta = () => {
      const w = main.offsetWidth, h = main.offsetHeight;
      if (w === larguraAnt && h === alturaAnt) return;
      larguraAnt = w; alturaAnt = h;
      const esc = Math.min(1, Math.max(0.55, w / 1440));          // desenho do parque fabril cabe no celular sem sumir
      const secoes = [...main.querySelectorAll(":scope > [data-ceu]")].map(s => {
        const [h0, h1] = s.dataset.ceu.split(",").map(Number);
        return { y: s.offsetTop / esc, h: s.offsetHeight / esc, h0, h1 };
      });
      const fabricas = [...main.querySelectorAll(":scope > [data-fabrica]")].map(s => (s.offsetTop + s.offsetHeight - 30) / esc);
      if (parar) parar();
      parar = window.CeuDoTurno(canvas, { secoes, largura: w / esc, alvo: main, fabricas });
    };
    monta();
    new ResizeObserver(() => { clearTimeout(timer); timer = setTimeout(monta, 150); }).observe(main);
  }

  // ---------- redes animadas (desktop) ----------
  const PIPS = {
    perguntas: cfg => [{ nome: "MIA", c: cfg.mia, r: cfg.raio, img: "assets/animacoes/mia-acena-poster.png?v=2", video: "assets/animacoes/mia-acena" }],
    fundacao: cfg => cfg.centros.map((c, i) => ({ nome: ["GPT", "MIA", "Claude"][i], c: c.c, r: c.r,
      img: ["assets/ia/logo-gpt.png", "assets/animacoes/mia-acena-poster.png?v=2", "assets/ia/logo-claude.png"][i], logo: i !== 1, rotulo: true,
      video: i === 1 ? "assets/animacoes/mia-acena" : null })),
  };
  function rede(caixa) {
    const tipo = caixa.dataset.rede, fonte = document.getElementById("rede-" + tipo);
    if (!fonte || !window.RedeMIA) return;
    const cfg = JSON.parse(fonte.textContent), palco = caixa.querySelector(".palco");
    const L = cfg.largura, A = cfg.altura;
    palco.style.width = L + "px"; palco.style.height = A + "px";

    // ligações fixas (as curvas cinza); no bloco 12 também as retas entre GPT · MIA · Claude
    let d = cfg.rotas.map(r => `M${r.p[0]} C${r.p[1]} ${r.p[2]} ${r.p[3]}`).join(" ");
    const pips = PIPS[tipo](cfg);
    for (let i = 1; i < pips.length; i++) d += ` M${pips[i - 1].c[0] + pips[i - 1].r} ${pips[i].c[1]} L${pips[i].c[0] - pips[i].r} ${pips[i].c[1]}`;
    if (cfg.ordens) for (const o of cfg.ordens.rotas) {         // bloco 12: do CEO para as três IAs (a da MIA abre um vão no rótulo)
      const [a, b, c, e] = o.p;
      d += o.vao ? ` M${a[0]} ${a[1]} L${a[0]} ${o.vao[0]} M${a[0]} ${o.vao[1]} L${e[0]} ${e[1]}` : ` M${a[0]} ${a[1]} C${b} ${c} ${e}`;
    }
    let html = `<svg class="lig" viewBox="0 0 ${L} ${A}" width="${L}" height="${A}"><path d="${d}"/></svg>`;
    const [hx, hy] = cfg.mia, hw = tipo === "fundacao" ? 640 : 320, hh = tipo === "fundacao" ? 300 : 320;
    html += `<span class="halo" style="left:${hx - hw / 2}px;top:${hy - hh / 2}px;width:${hw}px;height:${hh}px;` +
            `background:radial-gradient(closest-side,#F8511C${tipo === "fundacao" ? "2E" : "33"},#F8511C00)"></span>`;
    for (const p of pips) {
      html += `<span class="pip${p.logo ? " logo" : ""}" style="left:${p.c[0] - p.r}px;top:${p.c[1] - p.r}px;width:${p.r * 2}px;height:${p.r * 2}px">` +
              (p.video // bloco 03: a MIA acenando em loop no lugar da foto
                ? `<video autoplay muted loop playsinline preload="metadata" poster="${p.video}-poster.png?v=2" aria-label="MIA acenando">` +
                  `<source src="${p.video}-web.webm?v=2" type="video/webm"><source src="${p.video}-web.mp4?v=2" type="video/mp4"></video></span>`
                : `<img src="${p.img}" alt=""></span>`);
      if (p.rotulo) html += `<span class="nome${p.logo ? "" : " forte"}" style="left:${p.c[0] - 60}px;top:${p.c[1] - p.r - 42}px">${p.nome}</span>`;
    }
    if (cfg.ordens) {
      const { c: [x, y], r, balao: [bx, by] } = cfg.ordens;    // o CEO: pip com o rosto + balão com a ordem
      html += `<span class="pip ceo-pip" style="left:${x - r}px;top:${y - r}px;width:${r * 2}px;height:${r * 2}px">` +
              `<img src="assets/ceo/ceo.jpg" alt=""></span>` +
              `<span class="nome forte" style="left:${x - 60}px;top:${y - r - 28}px">CEO</span>` +
              `<span class="ceo-balao" style="left:${bx}px;top:${by}px"><b class="ceo-ordem">${cfg.ordens.frases[0]}</b></span>`;
    }
    if (tipo === "perguntas") {
      html += `<span class="selo-mia" style="left:${hx}px;top:${hy + cfg.raio + 22}px;transform:translateX(-50%)"><i></i><b>MIA</b>consultando seu ERP em tempo real</span>`;
    }
    cfg.rotas.forEach((r, i) => {
      const [x, y] = r.c, k = tipo === "perguntas" ? "busca" : r.k;
      const marca = k ? ic(k) : '<i class="pt"></i>';
      const pos = r.lado === "esq" ? `right:${L - x}px;top:${y}px;transform:translateY(-50%)`
                : r.lado === "dir" ? `left:${x}px;top:${y}px;transform:translateY(-50%)`
                : `left:${x}px;top:${y}px;transform:translateX(-50%)`;
      html += `<span class="chip" data-i="${i}" style="${pos}${tipo === "fundacao" ? ";padding:9px 14px 9px 12px" : ""}">${marca}${r.q}</span>`;
    });
    palco.innerHTML = html + "<canvas></canvas>";

    let k = 1;
    const escala = () => {
      k = caixa.clientWidth / L;
      palco.style.transform = `scale(${k})`;
      caixa.style.height = A * k + "px";
    };
    escala();
    new ResizeObserver(escala).observe(caixa);

    // retângulos dos chips (px do palco) para o recorte e o contorno laranja do rede.js
    const comeca = () => {
      const b0 = palco.getBoundingClientRect();
      palco.querySelectorAll(".chip").forEach(ch => {
        const b = ch.getBoundingClientRect();
        cfg.rotas[ch.dataset.i].rect = [(b.left - b0.left) / k, (b.top - b0.top) / k, b.width / k, b.height / k];
      });
      cfg.centros = pips.map(p => ({ c: p.c, r: p.r }));
      if (tipo === "perguntas") delete cfg.centros;   // o bloco 03 usa só a MIA (cfg.mia)
      window.RedeMIA(palco.querySelector("canvas"), cfg);
    };
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => requestAnimationFrame(comeca));
  }
  const redes = document.querySelectorAll(".rede[data-rede]");
  const desk = matchMedia("(min-width: 1024px)");
  let redesProntas = false;
  const ligaRedes = () => { if (desk.matches && !redesProntas) { redesProntas = true; redes.forEach(rede); } };
  ligaRedes();
  desk.addEventListener("change", ligaRedes);

  // ---------- chips das redes no tablet e no celular: acendem um por vez ----------
  if (!reduz) document.querySelectorAll(".rede-movel").forEach(rm => {
    const chips = [...rm.querySelectorAll(".chip")];
    let i = -1;
    setInterval(() => {
      if (desk.matches) return;
      const b = rm.getBoundingClientRect();
      if (b.bottom < 0 || b.top > innerHeight) return;
      chips.forEach(c => c.classList.remove("on"));
      i = (i + 1 + Math.floor(Math.random() * (chips.length - 1))) % chips.length;
      chips[i].classList.add("on");
    }, 1500);
  });
  // ---------- cenas em vídeo (bloco 10): tocam em sequência, mudas; o botão liga e desliga o som ----------
  document.querySelectorAll("[data-cenas]").forEach(box => {
    const vids = [...box.querySelectorAll(".cv-v")], abas = [...box.querySelectorAll(".cv-aba")], som = box.querySelector(".cv-som");
    let atual = 0, visivel = false, comSom = false, raf = 0;
    const barra = () => {
      const v = vids[atual], i = abas[atual].querySelector("i");
      i.style.width = (v.duration ? Math.min(100, v.currentTime / v.duration * 100) : 0) + "%";
      raf = requestAnimationFrame(barra);
    };
    const toca = () => {
      const v = vids[atual];
      v.muted = !comSom;
      v.play().catch(() => { if (!v.muted) { v.muted = true; v.play().catch(() => {}); } });
      cancelAnimationFrame(raf); raf = requestAnimationFrame(barra);
    };
    const vai = n => {
      vids[atual].pause();
      atual = (n + vids.length) % vids.length;
      vids.forEach((v, i) => { v.classList.toggle("on", i === atual); if (i !== atual) { v.pause(); v.currentTime = 0; } });
      abas.forEach((a, i) => {
        a.classList.toggle("on", i === atual); a.classList.toggle("feita", i < atual);
        a.setAttribute("aria-selected", i === atual);
        if (i >= atual) a.querySelector("i").style.width = "0%";
      });
      vids[atual].preload = "auto";
      vids[(atual + 1) % vids.length].preload = "auto";            // a próxima já vai carregando
      if (visivel && !reduz) toca();
    };
    vids.forEach(v => v.addEventListener("ended", () => vai(atual + 1)));
    abas.forEach((a, i) => a.addEventListener("click", () => { vai(i); if (reduz) toca(); }));
    som.addEventListener("click", () => {
      comSom = !comSom;
      som.setAttribute("aria-pressed", comSom); som.setAttribute("aria-label", comSom ? "Desativar som" : "Ativar som");
      vids[atual].muted = !comSom;
      if (vids[atual].paused) toca();
    });
    if ("IntersectionObserver" in window) new IntersectionObserver(([e]) => {
      visivel = e.isIntersecting;
      if (visivel && !reduz) toca(); else if (!visivel) { vids[atual].pause(); cancelAnimationFrame(raf); }
    }, { threshold: 0.35 }).observe(box);
  });

  // ---------- depoimento em vídeo: trecho mudo ao passar o mouse (ou na tela, no celular); clique abre o vídeo com som ----------
  const modal = document.querySelector(".dv-modal");
  document.querySelectorAll(".depo-video").forEach(card => {
    const previa = card.querySelector(".dv-previa");
    const liga = () => { if (reduz) return; previa.preload = "auto"; card.classList.add("tocando"); previa.play().catch(() => {}); };
    const desliga = () => { card.classList.remove("tocando"); previa.pause(); };
    if (matchMedia("(hover: none)").matches && "IntersectionObserver" in window) {
      new IntersectionObserver(([e]) => e.isIntersecting ? liga() : desliga(), { threshold: 0.6 }).observe(card);
    } else {
      card.addEventListener("mouseenter", liga); card.addEventListener("mouseleave", desliga);
      card.addEventListener("focus", liga); card.addEventListener("blur", desliga);
    }
    const abre = () => {
      if (!modal) return;
      const v = modal.querySelector("video");
      v.poster = card.dataset.depoPoster || ""; v.src = card.dataset.depoVideo; v.muted = false;
      desliga();
      modal.showModal(); document.documentElement.classList.add("form-aberto");
      v.play().catch(() => {});
    };
    card.addEventListener("click", abre);
    card.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); abre(); } });
  });
  if (modal) {
    const v = modal.querySelector("video");
    const fecha = () => modal.close();
    modal.querySelector(".dv-fecha").addEventListener("click", fecha);
    modal.addEventListener("click", e => { if (e.target === modal) fecha(); });   // clique fora do vídeo
    modal.addEventListener("close", () => { v.pause(); v.removeAttribute("src"); v.load(); document.documentElement.classList.remove("form-aberto"); });
  }

  // ---------- vídeos em loop (MIA acenando, demos): voltam a tocar sempre que aparecem ----------
  // Ao mudar o tamanho da janela um vídeo pode passar de escondido (display:none) para visível já pausado,
  // ou ser recriado (redes do desktop). Aqui todo vídeo com autoplay recomeça quando entra na tela.
  if ("IntersectionObserver" in window) {
    const toca = v => {
      if (v.readyState === 0 && v.networkState !== HTMLMediaElement.NETWORK_LOADING) v.load();
      if (v.paused) v.play().catch(() => {});
    };
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) toca(e.target); }));
    const olha = raiz => raiz.querySelectorAll?.("video[autoplay]").forEach(v => io.observe(v));
    olha(document);
    new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => {
      if (n.nodeType !== 1) return;
      if (n.matches("video[autoplay]")) io.observe(n); else olha(n);
    }))).observe(document.body, { childList: true, subtree: true });
    let t;
    addEventListener("resize", () => {
      clearTimeout(t);
      t = setTimeout(() => document.querySelectorAll("video[autoplay]").forEach(v => {
        const r = v.getBoundingClientRect();
        if (r.width && r.bottom > 0 && r.top < innerHeight) toca(v);
      }), 200);
    });
  }
})();
