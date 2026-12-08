/* Barra de pergunta do hero · perguntas sendo digitadas e apagadas (prévia da landing GRV MAX) */
(function () {
  const caixa = document.querySelector(".digita .txt");
  if (!caixa) return;
  const PERGUNTAS = [
    "Quais clientes devem atrasar o pagamento este mês e quanto isso tira do meu caixa?",
    "Onde estou perdendo margem este mês?",
    "Quanto vou ter em caixa no dia 30?",
    "Quais ordens de produção vão atrasar esta semana?",
    "Que itens vão faltar antes da próxima compra?",
    "Qual vendedor mais deu desconto no trimestre?",
    "Compare as vendas de novembro com o mesmo mês do ano passado",
    "Quem são os 10 clientes que mais dão lucro?",
  ];
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) { caixa.textContent = PERGUNTAS[0]; return; }
  const espera = ms => new Promise(r => setTimeout(r, ms));
  (async function () {
    for (let i = 0; ; i = (i + 1) % PERGUNTAS.length) {
      const q = PERGUNTAS[i];
      for (let n = 1; n <= q.length; n++) {                 // digitando, com ritmo humano
        caixa.textContent = q.slice(0, n);
        const c = q[n - 1];
        await espera(c === " " ? 55 : /[,?]/.test(c) ? 160 : 28 + Math.random() * 45);
      }
      await espera(2200);                                   // lê a pergunta
      for (let n = q.length; n >= 0; n--) {                 // apagando, mais rápido
        caixa.textContent = q.slice(0, n);
        await espera(14);
      }
      await espera(450);
    }
  })();
})();
