/* GRV MAX · formulário de demonstração em popup
 * Todo botão com data-abre-form abre o <dialog class="form-pop"> com o formulário da agenda.grvmax.com.br.
 * O iframe só carrega no primeiro clique (data-src → src). Sem JS, o botão continua levando ao #demo.
 * A altura do iframe acompanha o formulário pela mensagem "grv-form-height" enviada pela agenda.
 */
(function () {
  const ORIGEM = "https://agenda.grvmax.com.br";
  const dlg = document.querySelector(".form-pop");
  if (!dlg || typeof dlg.showModal !== "function") return;
  const frame = dlg.querySelector("iframe");
  let quemAbriu = null;

  const abre = e => {
    e.preventDefault();
    quemAbriu = e.currentTarget;
    if (!frame.src) frame.src = frame.dataset.src;
    document.querySelector(".topo.aberto .abre-menu")?.click(); // fecha o menu do celular, se aberto
    dlg.showModal();
    document.documentElement.classList.add("form-aberto");
  };
  document.querySelectorAll("[data-abre-form]").forEach(b => b.addEventListener("click", abre));

  const fecha = () => dlg.close();
  dlg.querySelector(".form-pop-x").addEventListener("click", fecha);
  dlg.addEventListener("click", e => { if (e.target === dlg) fecha(); }); // clique fora da caixa
  dlg.addEventListener("close", () => {
    document.documentElement.classList.remove("form-aberto");
    quemAbriu?.focus();
  });

  addEventListener("message", e => {
    if (e.origin !== ORIGEM || !e.data || e.data.type !== "grv-form-height") return;
    document.querySelectorAll(`iframe[data-grv-form="${e.data.id}"]`).forEach(f => { f.style.height = e.data.height + "px"; });
  });
})();
