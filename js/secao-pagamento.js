const SecaoPagamento = {
  montar() {
    const p = dadosQuanta.prestador;

    const modos = [
      { valor: "pos", titulo: "Paga no local", desc: "A cliente só reserva e paga depois. Tradicional." },
      { valor: "sinal", titulo: "Sinal antecipado", desc: "Garante a vaga com um Pix parcial. Acaba com o calote." },
      { valor: "integral", titulo: "Pagamento integral", desc: "100% antecipado para garantir a reserva." }
    ].map(m => `
      <label class="opcao-modo">
        <input type="radio" name="modoPagamento" value="${m.valor}" ${p.modoPagamento === m.valor ? "checked" : ""} />
        <span class="opcao-modo__marca"><svg viewBox="0 0 24 24" width="14" height="14"><path d="m5 12 5 5 9-11" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></span>
        <span class="opcao-modo__titulo">${m.titulo}</span>
        <span class="opcao-modo__descricao">${m.desc}</span>
      </label>`).join("");

    const optionsPct = [10,20,30,40,50,60,70,80,90,100].map(v => `<option value="${v}" ${p.percentualSinal===v?'selected':''}>${v}%</option>`).join("");

    const divSinal = `
      <div id="blocoSinal" style="display: ${p.modoPagamento==='sinal' ? 'block' : 'none'}; margin-top:var(--espaco-3); padding-top:var(--espaco-3); border-top:1px solid var(--cor-borda)">
        <div style="display:flex; gap:16px; margin-bottom:12px">
          <label style="display:flex; align-items:center; gap:8px; cursor:pointer"><input type="radio" name="modoCalculoSinal" value="percentual" ${p.modoCalculoSinal==='percentual'?'checked':''}> Por percentual</label>
          <label style="display:flex; align-items:center; gap:8px; cursor:pointer"><input type="radio" name="modoCalculoSinal" value="valorFixo" ${p.modoCalculoSinal==='valorFixo'?'checked':''}> Por valor fixo (R$)</label>
        </div>
        <div style="margin-bottom:16px">
          <select id="inputPct" class="campo__entrada" style="display: ${p.modoCalculoSinal==='percentual' ? 'block' : 'none'}; max-width:200px">${optionsPct}</select>
          <input type="number" id="inputFixo" class="campo__entrada" style="display: ${p.modoCalculoSinal==='valorFixo' ? 'block' : 'none'}; max-width:200px" placeholder="R$ 0,00" value="${p.valorFixoSinal}">
        </div>
      </div>
    `;

    const linhasRelatorio = dadosQuanta.sinaisRecebidos.map(r => `
      <tr>
        <td style="white-space:nowrap">${formatarDataCurta(r.data)}</td>
        <td style="font-weight:600">${r.cliente}</td>
        <td class="celula-secundaria">${r.servico}</td>
        <td class="valor-tabular">${formatarDinheiroCurto(r.valorBruto)}</td>
        <td class="valor-tabular" style="color:var(--cor-negativo)">-R$ 1,99</td>
        <td class="valor-tabular" style="font-weight:600; color:var(--cor-positivo)">${formatarDinheiroCurto(r.valorLiquido)}</td>
      </tr>
    `).join("");

    const totBruto = dadosQuanta.sinaisRecebidos.reduce((acc, r) => acc + r.valorBruto, 0);
    const totLiq = dadosQuanta.sinaisRecebidos.reduce((acc, r) => acc + r.valorLiquido, 0);

    return `
      <section class="secao secao--ativa" data-secao-conteudo="pagamento">
        <div class="colunas">
          <div class="colunas__principal">
            <div class="cartao">
              <h3 class="cartao__titulo" style="margin-bottom: var(--espaco-3)">Como cobrar o sinal</h3>
              <div class="opcoes-modo">${modos}</div>
              ${divSinal}
              <div id="containerCalculo" style="margin-top:var(--espaco-3)"></div>
            </div>
            <div class="cartao">
              <h3 class="cartao__titulo" style="margin-bottom: 6px">Como a taxa funciona</h3>
              <p class="texto-apoio">A cliente faz o pagamento do sinal via Pix no momento em que agenda pelo link.</p>
              <p class="texto-apoio">O nosso parceiro financeiro (Asaas) cobra uma taxa fixa de <strong>R$ 1,99 por transação</strong>, independentemente do valor do sinal. A Quanta não cobra comissão.</p>
              <p class="texto-apoio">Exemplo: num serviço de R$ 60 com sinal de 30% (R$ 18 bruto), é descontado R$ 1,99, e você recebe R$ 16,01 líquidos direto na sua conta.</p>
            </div>
          </div>
          <div class="colunas__lateral" style="flex: 1 1 50%">
            <div class="cartao">
              <h3 class="cartao__titulo" style="margin-bottom: var(--espaco-3)">Sinais recebidos este mês</h3>
              <div class="grade-indicadores-mini" style="margin-bottom: var(--espaco-4)">
                <div class="indicador"><span class="indicador__rotulo">Transações</span><span class="indicador__valor">${dadosQuanta.sinaisRecebidos.length}</span></div>
                <div class="indicador"><span class="indicador__rotulo">Total bruto</span><span class="indicador__valor">${formatarDinheiroCurto(totBruto)}</span></div>
                <div class="indicador"><span class="indicador__rotulo">Total líquido</span><span class="indicador__valor" style="color:var(--cor-positivo)">${formatarDinheiroCurto(totLiq)}</span></div>
              </div>
              <div style="overflow-x:auto">
                <table class="tabela tabela-historico" style="min-width:400px">
                  <thead><tr><th>Data</th><th>Cliente</th><th>Serviço</th><th>Bruto</th><th>Taxa</th><th>Líquido</th></tr></thead>
                  <tbody>${linhasRelatorio}</tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </section>
    `;
  },

  ativar() {
    this._renderizarCalculo();

    const radiosModo = document.querySelectorAll('input[name="modoPagamento"]');
    radiosModo.forEach(r => r.addEventListener('change', () => {
      dadosQuanta.prestador.modoPagamento = r.value;
      document.getElementById('blocoSinal').style.display = r.value === 'sinal' ? 'block' : 'none';
      this._renderizarCalculo();
      mostrarAviso("Modo de pagamento salvo");
    }));

    const radiosCalc = document.querySelectorAll('input[name="modoCalculoSinal"]');
    radiosCalc.forEach(r => r.addEventListener('change', () => {
      dadosQuanta.prestador.modoCalculoSinal = r.value;
      document.getElementById('inputPct').style.display = r.value === 'percentual' ? 'block' : 'none';
      document.getElementById('inputFixo').style.display = r.value === 'valorFixo' ? 'block' : 'none';
      this._renderizarCalculo();
    }));

    document.getElementById('inputPct').addEventListener('change', (e) => {
      dadosQuanta.prestador.percentualSinal = Number(e.target.value);
      this._renderizarCalculo();
      mostrarAviso("Percentual salvo");
    });

    document.getElementById('inputFixo').addEventListener('input', (e) => {
      dadosQuanta.prestador.valorFixoSinal = Number(e.target.value) || 0;
      this._renderizarCalculo();
    });
  },

  _renderizarCalculo() {
    const cont = document.getElementById('containerCalculo');
    const p = dadosQuanta.prestador;
    
    if(p.modoPagamento === 'pos') {
      cont.innerHTML = `<div class="calculo-taxa"><div class="calculo-taxa__linha">Nenhuma cobrança antecipada. A cliente paga 100% no local.</div></div>`;
      return;
    }
    
    const servicoExemplo = dadosQuanta.servicos[0] || { nome: "Exemplo", preco: 100 };
    let valorBrutoSinal = 0;
    
    if(p.modoPagamento === 'integral') valorBrutoSinal = servicoExemplo.preco;
    else valorBrutoSinal = calcularValorSinal(servicoExemplo.preco, p);

    const calc = calcularTaxaAsaas(valorBrutoSinal);

    cont.innerHTML = `
      <div class="calculo-taxa">
        <div style="font-weight:600; margin-bottom:4px; font-size:13px">Simulação para: ${servicoExemplo.nome} (${formatarDinheiroCurto(servicoExemplo.preco)})</div>
        <div class="calculo-taxa__linha"><span>Sinal gerado para a cliente</span><span>${formatarDinheiro(calc.bruto)}</span></div>
        <div class="calculo-taxa__linha"><span style="color:var(--cor-negativo)">Taxa fixa bancária (Asaas)</span><span style="color:var(--cor-negativo)">- R$ 1,99</span></div>
        <div class="calculo-taxa__linha calculo-taxa__destaque"><span>Você recebe na conta</span><span>${formatarDinheiro(calc.liquido)}</span></div>
      </div>
    `;
  }
};