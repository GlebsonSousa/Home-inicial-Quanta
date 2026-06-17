const SecaoDashboard = {
  montar() {
    const i = dadosQuanta.indicadores;
    const p = dadosQuanta.prestador;
    
    const pctMeta = Math.min(Math.round((i.faturadoMes / p.metaMensal) * 100), 100);

    const indicadores = `
      <div class="grade-indicadores">
        ${this._indicador({ icone: this._icone("carteira"), rotulo: "Faturado hoje", valor: formatarDinheiroCurto(i.faturadoHoje), variacao: `+${i.variacaoHoje}% vs. ontem`, tipo: "alta" })}
        ${this._indicador({ icone: this._icone("calendario"), rotulo: "Faturado na semana", valor: formatarDinheiroCurto(i.faturadoSemana), variacao: `+${i.variacaoSemana}% vs. semana passada`, tipo: "alta" })}
        ${this._indicador({ icone: this._icone("etiqueta"), rotulo: "Ticket médio", valor: formatarDinheiroCurto(i.ticketMedio), variacao: `+${formatarDinheiroCurto(i.variacaoTicket)} no mês`, tipo: "alta" })}
        ${this._indicador({ icone: this._icone("escudo"), rotulo: "Calotes evitados no mês", valor: String(i.calotesEvitados), variacao: `${formatarDinheiroCurto(i.valorCalotesEvitados)} garantidos via Pix`, tipo: "neutra", destaque: true })}
        
        ${this._indicador({ icone: this._icone("raio"), rotulo: "Recebido antecipado", valor: formatarDinheiroCurto(i.receitaAntecipadaMes), variacao: "via Pix antes do atendimento", tipo: "neutra", destaque: true })}
        ${this._indicador({ icone: this._icone("alvo"), rotulo: "Meta mensal", valor: formatarDinheiroCurto(i.faturadoMes), htmlExtra: `<div class="barra-progresso"><div class="barra-progresso__preenchimento" style="width: ${pctMeta}%"></div></div>`, variacao: `${pctMeta}% da meta atingida`, tipo: "neutra" })}
      </div>
    `;

    const grafico = `
      <div class="cartao">
        <div class="cartao__cabecalho" style="margin-bottom:0">
          <div>
            <h3 class="cartao__titulo">Faturamento</h3>
            <span class="cartao__legenda">Passe o mouse nas barras para ver o valor</span>
          </div>
          <div class="seletor-periodo" id="graficoSeletor">
            <button class="seletor-periodo__botao--ativo" data-periodo="semana">Semana</button>
            <button data-periodo="mes">Mês</button>
            <button data-periodo="trimestre">Trimestre</button>
          </div>
        </div>
        <div class="grafico-barras" id="graficoContainer">
          ${this._gerarBarras(dadosQuanta.faturamentoSemanal)}
        </div>
      </div>
    `;

    const ranking = dadosQuanta.servicosLucrativos.map(s => `
        <div class="ranking__item">
          <div class="ranking__topo">
            <span class="ranking__nome">${s.nome}</span>
            <span class="ranking__valor">${formatarDinheiroCurto(s.total)}</span>
          </div>
          <div class="ranking__trilho"><div class="ranking__preenchimento" style="width: ${s.percentual}%"></div></div>
        </div>`).join("");

    const cartaoRanking = `<div class="cartao"><div class="cartao__cabecalho"><h3 class="cartao__titulo">Serviços mais lucrativos</h3><span class="cartao__legenda">no mês</span></div><div class="ranking">${ranking}</div></div>`;

    const cartaoReceber = `
      <div class="cartao">
        <h3 class="cartao__titulo" style="margin-bottom: var(--espaco-3)">Resumo do dia</h3>
        <div class="calculo-taxa" style="background: transparent; padding: 0;">
          <div class="calculo-taxa__linha"><span>Já garantido (sinais)</span><span>R$ 180</span></div>
          <div class="calculo-taxa__linha"><span>A receber no local</span><span>R$ 210</span></div>
          <div class="calculo-taxa__linha calculo-taxa__destaque"><span>Projeção total do dia</span><span>R$ 390</span></div>
        </div>
      </div>
    `;

    return `<section class="secao secao--ativa" data-secao-conteudo="dashboard">${indicadores}<div class="colunas" style="margin-top: var(--espaco-3)"><div class="colunas__principal">${grafico}${cartaoRanking}</div><div class="colunas__lateral">${cartaoReceber}</div></div></section>`;
  },

  ativar() {
    this._animarBarras();
    document.querySelectorAll('#graficoSeletor button').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#graficoSeletor button').forEach(b => b.classList.remove('seletor-periodo__botao--ativo'));
        btn.classList.add('seletor-periodo__botao--ativo');
        const p = btn.getAttribute('data-periodo');
        const dados = p === 'semana' ? dadosQuanta.faturamentoSemanal : (p === 'mes' ? dadosQuanta.faturamentoMensal : dadosQuanta.faturamentoTrimestral);
        document.getElementById('graficoContainer').innerHTML = this._gerarBarras(dados);
        this._animarBarras();
      });
    });
  },

  _animarBarras() {
    document.querySelectorAll(".grafico-barras__barra").forEach((barra, i) => {
      const alvo = barra.style.height;
      barra.style.height = "0%";
      setTimeout(() => { barra.style.height = alvo; }, 40 * i + 40);
    });
  },

  _gerarBarras(dados) {
    const maior = Math.max(...dados.map(d => d.valor), 1);
    return dados.map(d => {
      const altura = Math.round((d.valor / maior) * 100);
      return `<div class="grafico-barras__coluna"><div class="grafico-barras__barra" style="height: ${Math.max(altura, 4)}%"><span class="grafico-barras__valor">${formatarDinheiroCurto(d.valor)}</span></div><span class="grafico-barras__rotulo" style="${dados.length > 10 ? 'font-size:10px' : ''}">${d.dia}</span></div>`;
    }).join("");
  },

  _indicador({ icone, rotulo, valor, variacao, tipo, destaque, htmlExtra = "" }) {
    const classeVar = { alta: "variacao--alta", baixa: "variacao--baixa", neutra: "variacao--neutra" }[tipo] || "variacao--neutra";
    return `<div class="indicador ${destaque ? "indicador--destaque" : ""}">
        <span class="indicador__rotulo"><span class="indicador__icone">${icone}</span>${rotulo}</span>
        <span class="indicador__valor">${valor}</span>
        ${htmlExtra}
        <span class="indicador__variacao ${classeVar}">${variacao}</span>
      </div>`;
  },

  _icone(nome) {
    const icones = {
      carteira:   '<svg viewBox="0 0 24 24" width="16" height="16"><path d="M4 7h16v11H4zM4 7V5.5A1.5 1.5 0 0 1 5.5 4H17M16 12.5h2" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
      calendario: '<svg viewBox="0 0 24 24" width="16" height="16"><path d="M7 3v2m10-2v2M4 8h16M5 5h14v15H5z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
      etiqueta:   '<svg viewBox="0 0 24 24" width="16" height="16"><path d="M4 4h7l9 9-7 7-9-9zM8 8h.01" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
      escudo:     '<svg viewBox="0 0 24 24" width="16" height="16"><path d="M12 3 5 6v5c0 4 3 7 7 9 4-2 7-5 7-9V6zM9 12l2 2 4-4" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
      raio:       '<svg viewBox="0 0 24 24" width="16" height="16"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>',
      alvo:       '<svg viewBox="0 0 24 24" width="16" height="16"><circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="12" cy="12" r="6" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="12" cy="12" r="2" fill="currentColor"/></svg>',
    };
    return icones[nome] || "";
  }
};