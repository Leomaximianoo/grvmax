/* GRV MAX · rabisco vermelho feito "à mão" em volta de uma frase (bloco 04: "A IA já mora dentro dos seus dados.")
 *
 * O traço é desenhado no tamanho real da frase (sem esticar o SVG), como uma caneta:
 * começa fino ao encostar no papel, engrossa, varia um pouco a pressão e afina ao sair,
 * dando um pouco mais de uma volta (a ponta passa do começo, um pouco mais para dentro, como quem circula rápido).
 * A tinta (.rb-tinta) é uma forma cheia de espessura variável; a máscara (.rb-guia) é a linha do meio,
 * que o animacoes.js revela com GSAP (strokeDashoffset 1 → 0) no ritmo da mão.
 * A mesma geometria está em assets/rabisco/rabisco.py (PNG do FigCraft): mude os dois juntos.
 */
(function () {
  const GEO = {
    inicio: -2.5,          // ângulo onde a caneta encosta (rad, sentido horário na tela): em cima, à esquerda
    voltas: 1.13,          // um pouco mais de uma volta
    rx: 0.985, ry: 0.84,   // raios em fração da metade da caixa
    fimRx: 0.965, fimRy: 0.9,  // a segunda passada fica um pouco mais para dentro
    desce: 0.05,           // e um pouco mais baixa (fração da altura)
    inclina: -0.022,       // leve inclinação (rad)
    quadrado: 2.7,         // superelipse: >2 deixa a volta mais "retangular arredondada" e não corta os cantos da frase
  };

  function geometria(W, H) {
    const N = 240, cx = W / 2, cy = H / 2, pts = [];
    const cos = Math.cos(GEO.inclina), sin = Math.sin(GEO.inclina);
    for (let i = 0; i <= N; i++) {
      const s = i / N, a = GEO.inicio + s * GEO.voltas * Math.PI * 2;
      const tremor = 1 + 0.016 * Math.sin(3 * a + 0.7) + 0.01 * Math.sin(5 * a + 2.1);
      const rx = (W / 2) * (GEO.rx + (GEO.fimRx - GEO.rx) * s) * tremor;
      const ry = (H / 2) * (GEO.ry + (GEO.fimRy - GEO.ry) * s) * tremor;
      const c = Math.cos(a), sn = Math.sin(a), e = 2 / GEO.quadrado;
      const x = rx * Math.sign(c) * Math.abs(c) ** e, y = ry * Math.sign(sn) * Math.abs(sn) ** e + H * GEO.desce * s;
      pts.push([cx + x * cos - y * sin, cy + x * sin + y * cos]);
    }
    return pts;
  }

  const suave = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  function largura(s, base) {
    const entra = 0.3 + 0.7 * suave(0, 0.07, s);            // encosta fino
    const sai = 1 - 0.8 * suave(0.8, 1, s);                  // levanta afinando
    const pressao = 0.86 + 0.14 * Math.sin(s * Math.PI * 2.6 + 0.5);
    return base * entra * sai * pressao;
  }

  const f = n => n.toFixed(1);
  function desenha(svg) {
    const b = svg.getBoundingClientRect();
    const W = b.width, H = b.height;
    if (!W || !H) return;
    const pts = geometria(W, H), N = pts.length - 1;
    const base = Math.min(3.6, Math.max(2.4, H * 0.034));
    const esq = [], dir = [];
    pts.forEach((p, i) => {
      const a = pts[Math.max(0, i - 1)], c = pts[Math.min(N, i + 1)];
      let dx = c[0] - a[0], dy = c[1] - a[1];
      const L = Math.hypot(dx, dy) || 1; dx /= L; dy /= L;
      const w = largura(i / N, base) / 2;
      esq.push([p[0] - dy * w, p[1] + dx * w]);
      dir.push([p[0] + dy * w, p[1] - dx * w]);
    });
    const contorno = esq.concat(dir.reverse());
    svg.setAttribute("viewBox", `0 0 ${f(W)} ${f(H)}`);
    svg.querySelector(".rb-tinta").setAttribute("d", "M" + contorno.map(p => f(p[0]) + " " + f(p[1])).join("L") + "Z");
    // guia (máscara): o Chrome ignora pathLength dentro de <mask>, então o tracejado usa o comprimento real.
    // --rb-l guarda esse comprimento; o animacoes.js anima --rb-p de 1 (escondido) a 0 (inteiro)
    const guia = svg.querySelector(".rb-guia");
    guia.setAttribute("d", "M" + pts.map(p => f(p[0]) + " " + f(p[1])).join("L"));
    guia.setAttribute("stroke-width", f(base * 1.7));    // só cobre a tinta: a 2ª passada não aparece antes da hora
    guia.style.setProperty("--rb-l", f(guia.getTotalLength() + 2));
    const m = svg.querySelector("mask");
    m.setAttribute("x", -50); m.setAttribute("y", -50); m.setAttribute("width", f(W + 100)); m.setAttribute("height", f(H + 100));
  }

  const svgs = [...document.querySelectorAll(".rabisco svg")];
  svgs.forEach(desenha);
  if (window.ResizeObserver) {
    const ro = new ResizeObserver(es => es.forEach(e => desenha(e.target)));
    svgs.forEach(s => ro.observe(s));
  }
  document.fonts?.ready.then(() => svgs.forEach(desenha));
})();
