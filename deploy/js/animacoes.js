/* GRV MAX · animações com GSAP (npm install gsap; o site/montar.py copia gsap e ScrollTrigger para js/vendor)
 * Novas animações entram aqui. Tudo dentro do gsap.matchMedia: com "reduzir movimento" ligado no sistema,
 * nada anima e os elementos ficam na posição final do CSS.
 *
 * - Hero: entra em sequência quando a página abre (título, texto, pergunta, botões, notebook); o notebook flutua sobre a sombra
 * - Seções: o cabeçalho sobe (pílula → título → texto) e depois os cartões/blocos entram em sequência ao rolar
 * - Bloco 08 · teclas 3D do Claude e do ChatGPT: entram quando a seção aparece e depois flutuam sem parar
 * Só y + opacidade nos blocos (sem escala): as redes dos blocos 03 e 12 medem os chips dentro do bloco.
 */
(function () {
  if (!window.gsap) return;
  gsap.registerPlugin(ScrollTrigger);
  const mm = gsap.matchMedia();

  // grupos que entram em sequência ao rolar (cada seletor é um grupo)
  const GRUPOS = [
    ".faixa-perguntas .rede, .faixa-perguntas .rede-movel",
    ".dores > *", "main .fecho",
    ".tabela, .comp-cartao",
    ".antes > *",
    ".bento > *",
    ".areas-lista > *", ".areas-tela",
    ".ag-telas > :not(.ag-lado), .ag-lado > *", ".rotinas > li",
    ".onde > *",
    ".faixa-escura",
    ".pontos > li", ".fundacao, section .rede[data-rede='fundacao']",
    ".depos > *",
    ".passos > li",
    ".faq .item",
    ".cta-bloco",
    ".faixa-cta",
  ];

  mm.add("(prefers-reduced-motion: no-preference)", () => {
    // ---------- hero: sequência na abertura ----------
    const hero = document.querySelector(".hero");
    if (hero) {
      const partes = [".t-hero", ".lead", ".pergunta", ".acoes", ".notebook"]
        .map(s => hero.querySelector(s)).filter(Boolean);
      gsap.from(partes, { y: 36, autoAlpha: 0, duration: 0.9, ease: "power3.out", stagger: 0.12, delay: 0.1 });

      // notebook voando: o corpo sobe e desce devagar; a sombra embaixo encolhe e clareia quando ele sobe
      const corpo = hero.querySelector(".nb-corpo"), sombra = hero.querySelector(".nb-sombra");
      if (corpo && sombra) {
        const voo = gsap.timeline({ repeat: -1, yoyo: true, defaults: { duration: 2.6, ease: "sine.inOut" } })
          .fromTo(corpo, { yPercent: -0.5 }, { yPercent: -3.5 }, 0)
          .fromTo(sombra, { scaleX: 1, opacity: 1 }, { scaleX: 0.82, opacity: 0.55 }, 0);
        ScrollTrigger.create({ trigger: hero, start: "top top", end: "bottom top", onToggle: s => (s.isActive ? voo.play() : voo.pause()) });
      }
      // balão "Oi, eu sou a MIA!": entra com um pulo a partir da ponta e depois balança de leve
      const balao = hero.querySelector(".nb-balao");
      if (balao) {
        gsap.set(balao, { transformOrigin: "72% 120%" });
        gsap.timeline({ delay: 1.2 })
          .from(balao, { scale: 0, autoAlpha: 0, duration: 0.6, ease: "back.out(2.2)" })
          .to(balao, { y: -4, rotation: -2, duration: 1.4, ease: "sine.inOut", repeat: -1, yoyo: true });
      }
    }

    // ---------- cabeçalhos das seções: pílula, título e texto sobem em sequência ----------
    gsap.utils.toArray("main > section:not(.hero) .cab").forEach(cab => {
      const itens = [...cab.children].filter(e => !e.classList.contains("tecla"));
      gsap.from(itens, {
        y: 32, autoAlpha: 0, duration: 0.8, ease: "power3.out", stagger: 0.1,
        scrollTrigger: { trigger: cab, start: "top 85%", once: true },
      });
    });

    // ---------- cartões e blocos: entram em lote, um depois do outro ----------
    const vistos = new Set();
    GRUPOS.forEach(sel => {
      const els = gsap.utils.toArray(sel).filter(e => !vistos.has(e) && !e.closest(".hero"));
      els.forEach(e => vistos.add(e));
      if (!els.length) return;
      gsap.set(els, { y: 48, autoAlpha: 0 });
      ScrollTrigger.batch(els, {
        start: "top 88%", once: true, interval: 0.1,
        onEnter: lote => gsap.to(lote, { y: 0, autoAlpha: 1, duration: 0.85, ease: "power3.out", stagger: 0.09, overwrite: true }),
      });
    });

    // ---------- bloco 04 · rabisco vermelho: a caneta circula a frase quando ela aparece ----------
    // a máscara (.rb-guia) corre pela linha do meio e revela a tinta de espessura variável (rabisco.js),
    // num gesto único e rápido como o de uma mão: sai firme, mantém o ritmo e solta no fim
    gsap.utils.toArray(".rabisco .rb-guia").forEach(r => {
      gsap.fromTo(r, { "--rb-p": 1 }, {
        "--rb-p": 0, duration: 1.05, ease: "power1.inOut", delay: 0.25,
        scrollTrigger: { trigger: r.closest(".rabisco"), start: "top 80%", once: true },
      });
    });

    // ---------- selo "com IA": 3 mini pips entram um a um e depois dão "pulinhos" em onda ----------
    gsap.utils.toArray(".mini-pips").forEach(grupo => {
      const pips = gsap.utils.toArray(".mini-pip", grupo);
      const onda = gsap.timeline({ paused: true, repeat: -1, repeatDelay: 1.6 })
        .to(pips, { y: -5, duration: 0.28, ease: "power2.out", stagger: 0.14 })
        .to(pips, { y: 0, duration: 0.5, ease: "bounce.out", stagger: 0.14 }, 0.28)
        .to(pips[0], { scale: 1.12, duration: 0.25, ease: "power2.out", yoyo: true, repeat: 1 }, 0);
      gsap.from(pips, {
        scale: 0, x: i => -14 * i, autoAlpha: 0, duration: 0.6, ease: "back.out(2)", stagger: 0.12,
        scrollTrigger: { trigger: grupo, start: "top 90%", once: true },
        onComplete: () => onda.play(),
      });
      ScrollTrigger.create({ trigger: grupo, start: "top bottom", end: "bottom top",
        onToggle: s => (s.isActive && onda.progress() > 0 ? onda.play() : !s.isActive && onda.pause()) });
    });

    // ---------- bloco 08 · teclas flutuando ----------
    gsap.utils.toArray(".com-teclas").forEach(cab => {
      const teclas = gsap.utils.toArray(".tecla", cab);
      teclas.forEach((t, i) => {
        const r = parseFloat(getComputedStyle(t).getPropertyValue("--r")) || 0;
        const tk = t.offsetWidth;
        gsap.set(t, { rotation: r, transformOrigin: "50% 50%" });

        // entrada: sobem de baixo, crescendo e girando até a inclinação final
        const entrada = gsap.from(t, {
          y: tk * 0.6, scale: 0.4, rotation: r - (i ? -30 : 30), autoAlpha: 0,
          duration: 1, ease: "back.out(1.7)", delay: i * 0.15,
          scrollTrigger: { trigger: cab, start: "top 85%", once: true },
        });

        // flutuação contínua: sobe e desce com um pouco de giro, as duas teclas fora de sincronia
        const flutua = gsap.to(t, {
          y: -tk * 0.22, rotation: r + (i ? -6 : 6),
          duration: 2.1, ease: "sine.inOut", yoyo: true, repeat: -1, paused: true,
          delay: i * 1.05,
        });
        entrada.eventCallback("onComplete", () => flutua.play());

        // pausa a flutuação fora da tela
        ScrollTrigger.create({
          trigger: cab, start: "top bottom", end: "bottom top",
          onToggle: self => (self.isActive && entrada.progress() === 1 ? flutua.play() : flutua.pause()),
        });
      });
    });
  });
})();
