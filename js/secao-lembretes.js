const SecaoLembretes = {
  montar() {
    const l = dadosQuanta.lembretes;
    const taxaConfirmacao = Math.round((l.confirmadosMes / l.enviadosMes) * 100);

    const interruptores = [
      { chave: "confirmacaoAtiva", titulo: "Confirmação ao agendar", descricao: "Assim que a cliente marca." },
      { chave: "lembrete24hAtivo", titulo: "Lembrete 24h antes", descricao: "Lembra a cliente um dia antes." },
      { chave: "lembrete2hAtivo", titulo: "Lembrete 2h antes", descricao: "Um empurrãozinho no dia." },
      { chave: "posAtendimentoAtivo", titulo: "Mensagem pós-atendimento", descricao: "Agradece e convida a voltar." },
    ].map(item => `
        <div class="linha-agenda" style="padding: 14px var(--espaco-2)">
          <div class="linha-agenda__corpo"><div class="linha-agenda__cliente">${item.titulo}</div><div class="linha-agenda__servico">${item.descricao}</div></div>
          <label class="interruptor"><input type="checkbox" data-lembrete="${item.chave}" ${l[item.chave] ? "checked" : ""} /><span class="interruptor__caixa"></span></label>
        </div>`).join("");

    const cartaoMensagens = `
      <div class="cartao">
        <h3 class="cartao__titulo" style="margin-bottom: var(--espaco-3)">Mensagem de agendamento</h3>
        <textarea id="textoMsgConf" class="campo__entrada" rows="4" style="margin-bottom: 8px">${l.mensagemModelo}</textarea>
        <button class="botao botao--neutro botao--pequeno" id="btnSalvarConf">Salvar mensagem</button>
        <div class="balao-mensagem" id="previewConf" style="margin-top: 16px"></div>
        
        <hr class="separador" />
        
        <h3 class="cartao__titulo" style="margin-bottom: var(--espaco-3)">Mensagem pós-atendimento</h3>
        <textarea id="textoMsgPos" class="campo__entrada" rows="3" style="margin-bottom: 8px">${l.mensagemPosAtendimento}</textarea>
        <button class="botao botao--neutro botao--pequeno" id="btnSalvarPos">Salvar mensagem</button>
        <div class="balao-mensagem" id="previewPos" style="margin-top: 16px"></div>
      </div>
    `;

    return `
      <section class="secao secao--ativa" data-secao-conteudo="lembretes">
        <div class="colunas">
          <div class="colunas__principal">
            <div class="cartao"><div class="cartao__cabecalho"><div><h3 class="cartao__titulo">Gatilhos automáticos</h3></div></div><div>${interruptores}</div></div>
            <div class="grade-indicadores" style="gap: var(--espaco-3)">
              <div class="indicador" style="padding: var(--espaco-3)"><span class="indicador__rotulo">Enviados no mês</span><span class="indicador__valor">${l.enviadosMes}</span></div>
              <div class="indicador indicador--destaque" style="padding: var(--espaco-3)"><span class="indicador__rotulo">Taxa de confirmação</span><span class="indicador__valor">${taxaConfirmacao}%</span></div>
            </div>
          </div>
          <div class="colunas__lateral">${cartaoMensagens}</div>
        </div>
      </section>
    `;
  },

  ativar() {
    document.querySelectorAll("[data-lembrete]").forEach(entrada => {
      entrada.addEventListener("change", () => {
        const chave = entrada.getAttribute("data-lembrete");
        dadosQuanta.lembretes[chave] = entrada.checked;
        mostrarAviso(entrada.checked ? "Lembrete ativado" : "Lembrete desativado");
      });
    });

    const atualizarPreviews = () => {
      const p1 = document.getElementById("textoMsgConf").value.replace("{cliente}", "Marina").replace("{servico}", "Design + Henna").replace("{hora}", "09:00");
      document.getElementById("previewConf").textContent = p1;
      
      const p2 = document.getElementById("textoMsgPos").value.replace("{cliente}", "Marina");
      document.getElementById("previewPos").textContent = p2;
    };

    atualizarPreviews();

    document.getElementById("btnSalvarConf").addEventListener('click', () => {
      dadosQuanta.lembretes.mensagemModelo = document.getElementById("textoMsgConf").value;
      atualizarPreviews();
      mostrarAviso("Mensagem salva");
    });

    document.getElementById("btnSalvarPos").addEventListener('click', () => {
      dadosQuanta.lembretes.mensagemPosAtendimento = document.getElementById("textoMsgPos").value;
      atualizarPreviews();
      mostrarAviso("Mensagem salva");
    });
  }
};