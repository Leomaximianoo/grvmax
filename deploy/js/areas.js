/* Bloco 08 · uma analista para cada cadeira: o destaque passa por cada área (Diretoria → RH) e a conversa gravada
   no claude.ai troca junto: mostra a pergunta e rola devagar pela resposta do Claude (dados do GRV MAX via MCP).
   Clique numa área para ir direto a ela; o ciclo continua dali. Pausa fora da tela.
   No celular as áreas viram chips que rolam na horizontal e a pergunta aparece numa caixa abaixo deles. */
(function () {
  const areas = [...document.querySelectorAll(".area")];
  const convs = [...document.querySelectorAll(".areas-tela .conv")];
  const lista = document.querySelector(".areas-lista");
  const pergunta = document.querySelector(".area-pergunta span");
  if (!areas.length) return;
  const DUR = 9000;                // 1,5 s na pergunta, rola a resposta, 1 s parada no fim
  const ease = u => u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
  const reduz = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let atual = 0, t0 = performance.now(), pausado = 0;

  function rola(c, u) {
    const img = c.firstElementChild, falta = img.offsetHeight - c.offsetHeight;
    const v = Math.min(1, Math.max(0, (u - .17) / .72));
    img.style.transform = `translateY(${-Math.max(0, falta) * ease(v)}px)`;
  }
  function mostra(i, doUsuario) {
    atual = i;
    areas.forEach((a, j) => { a.classList.toggle("ativa", j === i); a.setAttribute("aria-pressed", j === i); });
    convs.forEach(c => { const on = c.dataset.k === areas[i].dataset.k; c.classList.toggle("on", on); if (on) rola(c, 0); });
    if (pergunta) pergunta.textContent = areas[i].dataset.q;
    // no celular, traz o chip ativo para dentro da faixa (sem mexer na rolagem da página)
    if (lista && lista.scrollWidth > lista.clientWidth + 4 && (doUsuario || visivel())) {
      const a = areas[i];
      lista.scrollTo({ left: a.offsetLeft - (lista.clientWidth - a.offsetWidth) / 2, behavior: reduz ? "auto" : "smooth" });
    }
    t0 = performance.now();
  }
  const visivel = () => { const b = (convs[0] || areas[0]).getBoundingClientRect(); return b.bottom > 0 && b.top < innerHeight; };

  function quadro(t) {
    requestAnimationFrame(quadro);
    if (reduz) return;
    if (!visivel() || document.hidden) { if (!pausado) pausado = t; return; }
    if (pausado) { t0 += t - pausado; pausado = 0; }
    const u = (t - t0) / DUR;
    const p = areas[atual].querySelector(".prog");
    if (p) p.style.transform = `scaleX(${Math.min(1, u)})`;
    const c = convs.find(c => c.dataset.k === areas[atual].dataset.k);
    if (c) rola(c, u);
    if (u >= 1) { if (p) p.style.transform = "scaleX(0)"; mostra((atual + 1) % areas.length); }
  }
  areas.forEach((a, i) => a.addEventListener("click", () => {
    const p = areas[atual].querySelector(".prog");
    if (p) p.style.transform = "scaleX(0)";
    mostra(i, true);
  }));
  mostra(0);
  requestAnimationFrame(quadro);
})();
