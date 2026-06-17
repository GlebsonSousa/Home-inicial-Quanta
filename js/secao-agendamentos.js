const SecaoAgendamentos = {
  _periodoAtivo: "mes",
  _statusAtivo: "todos",

  montar() {
    return `
      <section class="secao secao--ativa" data-secao-conteudo="agendamentos">
        <div class="cartao" style="margin-bottom: var(--espaco-3)">
          <div style="display:flex; gap: var(--espaco-3); flex-wrap:wrap; align-items:center; justify-content:space-between">
            <div class="seletor-periodo" id="filtroPeriodoAgendamentos">
              <button data-periodo="hoje">Hoje</button>
              <button data-periodo="semana">Semana</button>
              <button data-periodo="mes" class="seletor-periodo__botao--ativo">Mês</button>
              <button data-periodo="personalizado">Personalizado</button>
            </div>
            <div class="seletor-periodo" id="filtroStatusAgendamentos">
              <button data-status="todos" class="seletor-periodo__botao--ativo">Todos</button>
              <button data-status="concluido">Concluídos</button>
              <button data-status="cancelado">Cancelados</button>
              <button data-status="falta">Faltas</button>
            </div>
          </div>
        </div>
        <div class="cartao">
          <div id="conteudoHistorico"></div>
        </div>
      </section>
    `;
  },

  ativar() {
    this._renderizarTabela();

    document.querySelectorAll('#filtroPeriodoAgendamentos button').forEach(b => {
      b.addEventListener('click', () => {
        document.querySelectorAll('#filtroPeriodoAgendamentos button').forEach(x => x.classList.remove('seletor-periodo__botao--ativo'));
        b.classList.add('seletor-periodo__botao--ativo');
        this._periodoAtivo = b.getAttribute('data-periodo');
        this._renderizarTabela();
      });
    });

    document.querySelectorAll('#filtroStatusAgendamentos button').forEach(b => {
      b.addEventListener('click', () => {
        document.querySelectorAll('#filtroStatusAgendamentos button').forEach(x => x.classList.remove('seletor-periodo__botao--ativo'));
        b.classList.add('seletor-periodo__botao--ativo');
        this._statusAtivo = b.getAttribute('data-status');
        this._renderizarTabela();
      });
    });
  },

  _filtrarRegistros() {
    let filtrados = dadosQuanta.historicoAgendamentos;
    if (this._statusAtivo !== "todos") {
      filtrados = filtrados.filter(r => r.situacao === this._statusAtivo);
    }
    return filtrados;
  },

  _renderizarTabela() {
    const dados = this._filtrarRegistros();
    const cont = document.getElementById('conteudoHistorico');
    
    if(dados.length === 0) {
      cont.innerHTML = `<div class="vazio"><span class="vazio__titulo">Nenhum registro encontrado</span><span>Tente ajustar os filtros acima.</span></div>`;
      return;
    }

    const linhas = dados.map(r => `
      <tr>
        <td style="white-space:nowrap">${formatarDataCurta(r.data)}</td>
        <td class="valor-tabular">${r.hora}</td>
        <td style="font-weight:600">${r.cliente}</td>
        <td class="celula-secundaria">${r.servico}</td>
        <td class="valor-tabular">${formatarDinheiroCurto(r.valor)}</td>
        <td class="celula-secundaria">${r.formaPagamento}</td>
        <td>${etiquetaSituacao(r.situacao)}</td>
      </tr>
    `).join("");

    const totalValor = dados.reduce((acc, r) => acc + (r.situacao === 'concluido' ? r.valor : 0), 0);
    const totalFaltas = dados.filter(r => r.situacao === 'falta').length;

    cont.innerHTML = `
      <table class="tabela tabela-historico">
        <thead><tr><th>Data</th><th>Hora</th><th>Cliente</th><th>Serviço</th><th>Valor</th><th>Pagamento</th><th>Situação</th></tr></thead>
        <tbody>${linhas}</tbody>
        <tfoot>
          <tr>
            <td colspan="4" style="text-align:right; font-weight:600; padding-top:16px;">Totais do período:</td>
            <td class="valor-tabular" style="font-weight:600; padding-top:16px; color:var(--cor-positivo)">${formatarDinheiroCurto(totalValor)}</td>
            <td colspan="2" style="padding-top:16px; color:var(--cor-texto-suave)">${dados.length} atendimentos • ${totalFaltas} faltas</td>
          </tr>
        </tfoot>
      </table>
    `;
  }
};