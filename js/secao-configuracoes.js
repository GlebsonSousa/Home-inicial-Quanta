const SecaoConfiguracoes = {
  montar() {
    const p = dadosQuanta.prestador;

    const cartaoPerfil = `
      <div class="cartao">
        <h3 class="cartao__titulo" style="margin-bottom: var(--espaco-3)">Perfil e Metas</h3>
        <form class="formulario" id="formularioPerfil">
          <label class="campo"><span class="campo__rotulo">Nome</span><input class="campo__entrada" type="text" name="nome" value="${p.nome}" /></label>
          <label class="campo"><span class="campo__rotulo">Profissão</span><input class="campo__entrada" type="text" name="profissao" value="${p.profissao}" /></label>
          <label class="campo">
            <span class="campo__rotulo">Endereço do link</span>
            <input class="campo__entrada" type="text" name="endereco" value="${p.enderecoLink}" />
          </label>
          <label class="campo">
            <span class="campo__rotulo">Meta de faturamento mensal</span>
            <input class="campo__entrada" type="number" name="metaMensal" value="${p.metaMensal}" />
          </label>
          <div class="formulario__acoes"><button class="botao botao--principal" type="submit">Salvar perfil</button></div>
        </form>
      </div>
    `;

    const cartaoPix = `
      <div class="cartao">
        <h3 class="cartao__titulo" style="margin-bottom: 6px">Recebimento de Sinais</h3>
        <p class="texto-apoio" style="margin-bottom: var(--espaco-3)">A Quanta não cobra comissões. Apenas R$ 1,99 por Pix da operadora bancária.</p>
        <form class="formulario" id="formularioPix">
          <label class="campo"><span class="campo__rotulo">Sua chave Pix</span><input class="campo__entrada" type="text" name="chavePix" value="${p.chavePix}" /></label>
          <div class="formulario__acoes"><button class="botao botao--principal" type="submit">Salvar Pix</button></div>
        </form>
      </div>
    `;

    const cartaoPlano = `
      <div class="cartao" style="border: 2px solid var(--cor-acento); position:relative; overflow:hidden">
        <span class="etiqueta etiqueta--sinal" style="position:absolute; top:16px; right:16px">Período de teste</span>
        <h3 class="cartao__titulo" style="margin-bottom: 6px">Seu plano atual</h3>
        <p class="indicador__valor" style="font-size: 32px; margin: 12px 0 4px; color:var(--cor-acento)">${p.diasRestantesTeste} dias restantes</p>
        <p class="texto-apoio" style="margin-bottom: 24px">Você tem acesso completo à plataforma.</p>
        
        <ul style="padding-left: 20px; color:var(--cor-texto-suave); font-size:14px; line-height:1.8; margin-bottom: 24px">
          <li>Agendamentos ilimitados</li>
          <li>Pix antecipado integrado</li>
          <li>Lembretes automáticos via WhatsApp</li>
        </ul>
        
        <hr class="separador" style="margin: 0 -26px 20px"/>
        
        <div style="text-align:center; margin-bottom: 16px">
          <div style="font-weight:600; font-size:16px">Profissional</div>
          <div style="font-size:18px; font-weight:600; color:var(--cor-texto)">R$ 39,90<span style="font-size:13px; font-weight:normal; color:var(--cor-texto-suave)">/mês</span></div>
        </div>
        
        <button class="botao botao--principal botao--bloco" type="button" onclick="mostrarAviso('Página de pagamento em breve')">Assinar agora</button>
      </div>
    `;

    return `<section class="secao secao--ativa" data-secao-conteudo="configuracoes"><div class="colunas"><div class="colunas__principal">${cartaoPerfil}${cartaoPix}</div><div class="colunas__lateral">${cartaoPlano}</div></div></section>`;
  },

  ativar() {
    document.getElementById("formularioPerfil").addEventListener("submit", (e) => {
      e.preventDefault();
      const dados = new FormData(e.target);
      dadosQuanta.prestador.nome = dados.get("nome");
      dadosQuanta.prestador.profissao = dados.get("profissao");
      dadosQuanta.prestador.enderecoLink = dados.get("endereco");
      dadosQuanta.prestador.metaMensal = Number(dados.get("metaMensal")) || 8000;
      mostrarAviso("Perfil e meta salvos");
    });

    document.getElementById("formularioPix").addEventListener("submit", (e) => {
      e.preventDefault();
      dadosQuanta.prestador.chavePix = new FormData(e.target).get("chavePix");
      mostrarAviso("Chave Pix salva");
    });
  }
};