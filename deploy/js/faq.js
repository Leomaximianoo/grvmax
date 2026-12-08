/* Dúvidas (bloco 15) na prévia: perguntas recolhidas; o botão "+" abre a resposta (uma por vez) */
document.querySelectorAll(".faq .q").forEach(b => b.addEventListener("click", () => {
  const item = b.parentElement, abrir = !item.classList.contains("on");
  document.querySelectorAll(".faq .item.on").forEach(o => { o.classList.remove("on"); o.querySelector(".q").setAttribute("aria-expanded", "false"); });
  if (abrir) { item.classList.add("on"); b.setAttribute("aria-expanded", "true"); }
}));
