/* ==========================================================================
   aplicacao.js — orquestra navegação, menu mobile e modal de agendamento.
   ========================================================================== */

(function () {
  "use strict";

  const SECOES = {
    dashboard:    { modulo: SecaoDashboard,    titulo: "Painel financeiro" },
    agenda:       { modulo: SecaoAgenda,       titulo: "Agenda" },
    clientes:     { modulo: SecaoClientes,     titulo: "Clientes" },
    negocio:      { modulo: SecaoNegocio,      titulo: "Meu negócio" },
    lembretes:    { modulo: SecaoLembretes,    titulo: "Lembretes" },
    agendamentos: { modulo: SecaoAgendamentos, titulo: "Agendamentos" },
    pagamento:    { modulo: SecaoPagamento,    titulo: "Pagamento antecipado" },
    link:         { modulo: SecaoLink,         titulo: "Link de agendamento" },
    configuracoes:{ modulo: SecaoConfiguracoes,titulo: "Configurações" },
  };

  const conteudo        = document.getElementById("conteudo");
  const tituloCabecalho = document.getElementById("cabecalhoTitulo");
  const menuLateral     = document.getElementById("menuLateral");
  const coberturaMenu   = document.getElementById("coberturaMenu");

  function abrirSecao(chave) {
    const secao = SECOES[chave];
    if (!secao) return;
    conteudo.innerHTML = secao.modulo.montar();
    if (typeof secao.modulo.ativar === "function") secao.modulo.ativar();
    tituloCabecalho.textContent = secao.titulo;
    document.querySelectorAll(".navegacao__item").forEach(function (item) {
      item.classList.toggle("navegacao__item--ativo", item.getAttribute("data-secao") === chave);
    });
    fecharMenu();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  document.querySelectorAll(".navegacao__item").forEach(function (item) {
    item.addEventListener("click", function () { abrirSecao(item.getAttribute("data-secao")); });
  });
  document.querySelectorAll("[data-ir-para]").forEach(function (botao) {
    botao.addEventListener("click", function () { abrirSecao(botao.getAttribute("data-ir-para")); });
  });

  /* ---- Menu mobile ---- */
  function abrirMenu() { menuLateral.classList.add("menu-lateral--aberto"); coberturaMenu.hidden = false; }
  function fecharMenu() { menuLateral.classList.remove("menu-lateral--aberto"); coberturaMenu.hidden = true; }
  document.getElementById("botaoAbrirMenu").addEventListener("click", abrirMenu);
  document.getElementById("botaoFecharMenu").addEventListener("click", fecharMenu);
  coberturaMenu.addEventListener("click", fecharMenu);

  /* ---- Modal de novo agendamento ---- */
  const janela      = document.getElementById("janelaAgendamento");
  const formulario  = document.getElementById("formularioAgendamento");
  const selServico  = document.getElementById("selecaoServico");

  function preencherServicos(nomePreSelecionado) {
    selServico.innerHTML = dadosQuanta.servicos.map(function (s) {
      return `<option value="${s.id}">${s.nome} — ${formatarDinheiroCurto(s.preco)}</option>`;
    }).join("");
  }

  function abrirJanela(nomeCliente) {
    preencherServicos();
    janela.hidden = false;
    document.body.style.overflow = "hidden";

    if (nomeCliente) {
      const inputCliente = formulario.querySelector('[name="cliente"]');
      if (inputCliente) { inputCliente.value = nomeCliente; inputCliente.dispatchEvent(new Event('input')); }
    }

    const primeiro = formulario.querySelector("input, select");
    if (primeiro) primeiro.focus();

    /* Detector de faltoso em tempo real */
    const inputCliente = formulario.querySelector('[name="cliente"]');
    inputCliente.oninput = function () {
      const cliente = obterClientePorNome(inputCliente.value);
      let aviso = document.getElementById('avisoFaltosoTemp');
      if (cliente && cliente.faltas > 0) {
        if (!aviso) {
          aviso = document.createElement('div');
          aviso.id = 'avisoFaltosoTemp';
          aviso.className = 'aviso-faltoso';
          inputCliente.parentNode.insertAdjacentElement('afterend', aviso);
        }
        aviso.textContent = `⚠ ${cliente.nome} tem ${cliente.faltas} falta(s) registrada(s).`;
      } else if (aviso) {
        aviso.remove();
      }
    };
  }

  function fecharJanela() {
    janela.hidden = true;
    formulario.reset();
    document.body.style.overflow = "";
    const aviso = document.getElementById('avisoFaltosoTemp');
    if (aviso) aviso.remove();
  }

  document.getElementById("botaoNovoAgendamento").addEventListener("click", function () { abrirJanela(); });
  document.querySelectorAll("[data-fechar-janela]").forEach(function (b) { b.addEventListener("click", fecharJanela); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !janela.hidden) fecharJanela(); });

  formulario.addEventListener("submit", function (e) {
    e.preventDefault();
    fecharJanela();
    mostrarAviso("Agendamento salvo");
    const agendaAberta = document.querySelector('[data-secao-conteudo="agenda"]');
    if (agendaAberta) abrirSecao("agenda");
  });

  /* ---- Rodapé: nome e profissão do prestador ---- */
  const rodapeAvatar  = document.querySelector('.cartao-prestador__avatar');
  const rodapeNome    = document.querySelector('.cartao-prestador__nome');
  const rodapeServico = document.querySelector('.cartao-prestador__servico');
  if (rodapeAvatar)  rodapeAvatar.textContent  = dadosQuanta.prestador.iniciais;
  if (rodapeNome)    rodapeNome.textContent     = dadosQuanta.prestador.nome;
  if (rodapeServico) rodapeServico.textContent  = dadosQuanta.prestador.profissao;

  /* ---- Faixa de teste ---- */
  document.getElementById("diasRestantesTeste").textContent =
    `${dadosQuanta.prestador.diasRestantesTeste} dias restantes`;

  /* Expõe abrirJanela para uso externo (ficha de cliente → "Novo agendamento") */
  window._quantaAbrirAgendamento = abrirJanela;

  abrirSecao("dashboard");
})();
