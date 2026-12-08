/* Telas clicáveis · abre a captura real do GRV MAX ampliada, no tamanho original (sem esticar) */
(function () {
  const lb = document.createElement("div");
  lb.className = "lb";
  lb.setAttribute("role", "dialog");
  lb.setAttribute("aria-modal", "true");
  lb.innerHTML = '<button class="fechar" aria-label="Fechar">×</button>' +
    '<figure><div class="jan"><div class="barra"><i style="background:#FF5F57"></i><i style="background:#FEBC2E"></i>' +
    '<i style="background:#28C840"></i><b></b></div><img alt=""></div>' +
    '<figcaption>Tela real do GRV MAX na base de demonstração · clique fora ou Esc para fechar</figcaption></figure>';
  document.body.appendChild(lb);
  const img = lb.querySelector("img"), tit = lb.querySelector(".barra b"), fig = lb.querySelector("figure"), jan = lb.querySelector(".jan");
  const leg = lb.querySelector("figcaption"), LEG = leg.textContent;
  let palco = null, trilho = null;
  let origem = null;
  function abrir(b) {
    origem = b;
    // telas do bloco 07: amplia a própria demo animada; as outras abrem a captura parada
    const key = (b.dataset.src.match(/telas\/([a-z]+)@2x/) || [])[1];
    if (key && document.querySelector(`.demo[data-key="${key}"]`) && window.DemoGRV) {
      palco = document.createElement("div"); palco.className = "palco";
      const box = document.createElement("div"); box.className = "demo"; box.dataset.key = key;
      palco.append(box); img.style.display = "none"; jan.append(palco);
      trilho = document.createElement("ol"); trilho.className = "etapas"; jan.after(trilho);
      tit.textContent = "GRV MAX  ·  " + b.dataset.titulo;
      fig.style.width = Math.min(1600, innerWidth * 0.94, (innerHeight - 150) * 2032 / 1278) + "px";
      leg.textContent = "Demonstração com a tela real do GRV MAX · clique fora ou Esc para fechar";
      window.DemoGRV(box, key, trilho);
      lb.classList.add("on");
      document.documentElement.style.overflow = "hidden";
      lb.querySelector(".fechar").focus();
      return;
    }
    img.style.display = ""; leg.textContent = LEG;
    img.src = b.dataset.src;
    img.alt = "Tela " + b.dataset.titulo;
    tit.textContent = "GRV MAX  ·  " + b.dataset.titulo;
    img.onload = () => { const r = img.naturalWidth / img.naturalHeight; fig.style.width = Math.min(1600, img.naturalWidth, innerWidth * 0.94, (innerHeight - 110) * r) + "px"; };
    lb.classList.add("on");
    document.documentElement.style.overflow = "hidden";
    lb.querySelector(".fechar").focus();
  }
  function fechar() {
    lb.classList.remove("on");
    if (palco) { palco.remove(); trilho.remove(); palco = trilho = null; }   // a demo para sozinha ao sair do DOM
    document.documentElement.style.overflow = "";
    if (origem) origem.focus();
  }
  document.querySelectorAll(".amplia").forEach(b => b.addEventListener("click", () => abrir(b)));
  lb.addEventListener("click", fechar);
  addEventListener("keydown", e => { if (e.key === "Escape" && lb.classList.contains("on")) fechar(); });
})();
