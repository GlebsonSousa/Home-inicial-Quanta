/* ==========================================================================
   secao-agenda.js — Agenda com visões Dia / Semana / Mês.
   Padrão Trinks/EiBarber: timeline do dia, grade semanal e calendário mensal,
   com navegação por período (setas + rótulo). Clicar num agendamento abre
   os detalhes e permite ir direto para a ficha do cliente.
   ========================================================================== */

const SecaoAgenda = {
  visao: "dia",

  /* Datas de referência (em produção viriam do estado real da navegação) */
  _diaRef: new Date(2026, 5, 17), /* 17 jun 2026 */

  montar() {
    return `
      <section class="secao secao--ativa" data-secao-conteudo="agenda">
        <div class="cabecalho-agenda" style="display:flex; align-items:center; justify-content:space-between; gap:12px; margin-bottom:20px; flex-wrap:wrap">
          <div class="seletor-periodo" id="seletorVisao">
            <button data-visao="dia"    class="${this.visao==='dia'    ? 'seletor-periodo__botao--ativo' : ''}">Dia</button>
            <button data-visao="semana" class="${this.visao==='semana' ? 'seletor-periodo__botao--ativo' : ''}">Semana</button>
            <button data-visao="mes"    class="${this.visao==='mes'    ? 'seletor-periodo__botao--ativo' : ''}">Mês</button>
          </div>
          <div style="display:flex; align-items:center; gap:8px">
            <button class="botao botao--neutro botao--pequeno" id="navAnterior" style="padding:7px 10px">
              <svg viewBox="0 0 24 24" width="16" height="16"><path d="M15 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
            </button>
            <span id="rotuloNavData" style="font-weight:600; font-size:14.5px; min-width:160px; text-align:center">${this._rotuloAtual()}</span>
            <button class="botao botao--neutro botao--pequeno" id="navProximo" style="padding:7px 10px">
              <svg viewBox="0 0 24 24" width="16" height="16"><path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
            </button>
            <button class="botao botao--neutro botao--pequeno" id="navHoje">Hoje</button>
          </div>
        </div>
        <div id="corpoAgenda">${this._renderizarVisao()}</div>
      </section>`;
  },

  ativar() {
    const self = this;

    /* Troca de visão */
    document.querySelectorAll('#seletorVisao button').forEach(function (btn) {
      btn.addEventListener('click', function () {
        document.querySelectorAll('#seletorVisao button').forEach(b => b.classList.remove('seletor-periodo__botao--ativo'));
        btn.classList.add('seletor-periodo__botao--ativo');
        self.visao = btn.getAttribute('data-visao');
        self._atualizar();
      });
    });

    /* Navegação de datas */
    document.getElementById('navAnterior').addEventListener('click', function () { self._navegar(-1); });
    document.getElementById('navProximo').addEventListener('click',  function () { self._navegar(+1); });
    document.getElementById('navHoje').addEventListener('click', function () {
      self._diaRef = new Date(2026, 5, 17);
      self._atualizar();
    });

    /* Delegar clique nos agendamentos */
    document.getElementById('corpoAgenda').addEventListener('click', function (e) {
      const linha = e.target.closest('[data-ag-id]');
      if (linha) self._abrirDetalheAgendamento(Number(linha.getAttribute('data-ag-id')));
    });
  },

  /* ---- Navegação ---- */
  _navegar(delta) {
    const d = new Date(this._diaRef);
    if (this.visao === 'dia')    d.setDate(d.getDate() + delta);
    if (this.visao === 'semana') d.setDate(d.getDate() + delta * 7);
    if (this.visao === 'mes')    d.setMonth(d.getMonth() + delta);
    this._diaRef = d;
    this._atualizar();
  },

  _atualizar() {
    document.getElementById('rotuloNavData').textContent = this._rotuloAtual();
    document.getElementById('corpoAgenda').innerHTML = this._renderizarVisao();
    /* re-delegação: o listener está no #corpoAgenda que não mudou, ok */
  },

  _rotuloAtual() {
    const d = this._diaRef;
    if (this.visao === 'dia') {
      return d.toLocaleDateString('pt-BR', { weekday: 'short', day: 'numeric', month: 'short' });
    }
    if (this.visao === 'semana') {
      const inicio = new Date(d);
      inicio.setDate(d.getDate() - d.getDay() + 1); /* segunda */
      const fim = new Date(inicio); fim.setDate(inicio.getDate() + 6);
      return `${inicio.getDate()} – ${fim.toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' })}`;
    }
    return d.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
  },

  _renderizarVisao() {
    if (this.visao === 'dia')    return this._visaoDia();
    if (this.visao === 'semana') return this._visaoSemana();
    return this._visaoMes();
  },

  /* ---- VISÃO DIA ---- */
  _visaoDia() {
    const ehHoje = this._ehHoje(this._diaRef);
    const agenda = ehHoje ? dadosQuanta.agendaHoje : this._agendaParaData(this._diaRef);

    if (!agenda.length) {
      return `<div class="colunas">
        <div class="colunas__principal"><div class="cartao">
          <div class="cartao__cabecalho"><div>
            <h3 class="cartao__titulo">${this._diaRef.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}</h3>
            <span class="cartao__legenda">Nenhum agendamento</span>
          </div>
          <button class="botao botao--contorno botao--pequeno" onclick="document.getElementById('botaoNovoAgendamento').click()">+ Adicionar</button>
          </div>
          <div class="vazio"><span class="vazio__titulo">Dia livre</span><span>Nenhum agendamento para este dia.</span></div>
        </div></div>
        ${this._cartaoProximos()}
      </div>`;
    }

    const atendimentos = agenda.filter(a => a.situacao !== 'bloqueado').length;
    const comPagamento = agenda.filter(a => a.situacao === 'pago' || a.situacao === 'sinal').length;

    const linhas = agenda.map(function (a) {
      const bloqueio = a.situacao === 'bloqueado';
      const clienteObj = a.clienteId ? dadosQuanta.clientes.find(c => c.id === a.clienteId) : null;
      const seloFalta = clienteObj && clienteObj.faltas > 0
        ? `<span style="display:inline-flex;align-items:center;gap:3px;font-size:11.5px;font-weight:600;color:var(--cor-negativo);background:var(--cor-negativo-fraco);padding:2px 7px;border-radius:999px;margin-left:6px">
             <svg viewBox="0 0 24 24" width="11" height="11"><path d="M12 8v4m0 4h.01M12 3l9 16H3L12 3Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
             ${clienteObj.faltas} falta${clienteObj.faltas > 1 ? 's' : ''}
           </span>`
        : '';
      return `<div class="linha-agenda${bloqueio ? ' linha-agenda--bloqueio' : ''}" ${!bloqueio ? `data-ag-id="${a.id}" style="cursor:pointer"` : ''}>
        <span class="linha-agenda__hora">${a.hora}</span>
        <div class="linha-agenda__corpo">
          <div class="linha-agenda__cliente">${a.cliente}${seloFalta}</div>
          <div class="linha-agenda__servico">${a.servico}</div>
        </div>
        ${etiquetaSituacao(a.situacao)}
        ${!bloqueio ? '<svg viewBox="0 0 24 24" width="16" height="16" style="flex-shrink:0;opacity:.35"><path d="M9 18l6-6-6-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>' : ''}
      </div>`;
    }).join('');

    return `<div class="colunas">
      <div class="colunas__principal"><div class="cartao">
        <div class="cartao__cabecalho"><div>
          <h3 class="cartao__titulo">${ehHoje ? 'Hoje' : this._diaRef.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}</h3>
          <span class="cartao__legenda">${atendimentos} atendimento${atendimentos !== 1 ? 's' : ''} · ${comPagamento} já com pagamento</span>
        </div>
        <button class="botao botao--contorno botao--pequeno" onclick="document.getElementById('botaoNovoAgendamento').click()">
          <svg viewBox="0 0 24 24" width="16" height="16"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
          Adicionar
        </button>
        </div>
        <div>${linhas}</div>
      </div></div>
      ${this._cartaoProximos()}
    </div>`;
  },

  /* ---- VISÃO SEMANA ---- */
  _visaoSemana() {
    /* Segunda da semana atual */
    const d = new Date(this._diaRef);
    const diaSemana = d.getDay() === 0 ? 7 : d.getDay();
    d.setDate(d.getDate() - diaSemana + 1);

    const dias = [];
    for (let i = 0; i < 7; i++) {
      const dia = new Date(d); dia.setDate(d.getDate() + i);
      dias.push(dia);
    }

    const horaInicio = 8, horaFim = 20;
    const alturaSlot = 52; /* px por hora */
    const horas = [];
    for (let h = horaInicio; h <= horaFim; h++) horas.push(h);

    /* Eventos reais + sintéticos para semana */
    const eventosPorData = {};
    dias.forEach(function (dia) {
      const chave = dia.toISOString().slice(0, 10);
      const ehHoje = SecaoAgenda._ehHoje(dia);
      eventosPorData[chave] = ehHoje
        ? dadosQuanta.agendaHoje.filter(a => a.situacao !== 'bloqueado')
        : (dadosQuanta.agendaSemana[chave] || []);
    });

    const nomeDias = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
    const cabecalho = dias.map(function (dia) {
      const ehHoje = SecaoAgenda._ehHoje(dia);
      return `<div class="semana-cab__dia${ehHoje ? ' semana-cab__dia--hoje' : ''}">
        <span>${nomeDias[dia.getDay()]}</span>
        <strong>${dia.getDate()}</strong>
      </div>`;
    }).join('');

    const colunas = dias.map(function (dia) {
      const chave = dia.toISOString().slice(0, 10);
      const eventos = eventosPorData[chave] || [];

      const celulas = horas.map(h => `<div style="height:${alturaSlot}px; border-bottom:1px solid var(--cor-borda)"></div>`).join('');

      const eventosHtml = eventos.map(function (a) {
        const servico = dadosQuanta.servicos.find(s => s.nome === a.servico);
        const duracaoMin = servico ? servico.duracao : 30;
        const [horaStr, minStr] = a.hora.split(':');
        const inicioH = Number(horaStr) + Number(minStr) / 60;
        const top = (inicioH - horaInicio) * alturaSlot;
        const altura = Math.max((duracaoMin / 60) * alturaSlot - 3, 18);
        const cor = a.situacao === 'sinal' ? 'var(--cor-alerta-fraco)' : (a.situacao === 'pago' ? 'var(--cor-positivo-fraco)' : 'var(--cor-acento-fraco)');
        const borda = a.situacao === 'sinal' ? 'var(--cor-alerta)' : (a.situacao === 'pago' ? 'var(--cor-positivo)' : 'var(--cor-acento)');
        return `<div data-ag-id="${a.id}" style="position:absolute; left:3px; right:3px; top:${top}px; height:${altura}px;
            background:${cor}; border-left:3px solid ${borda}; border-radius:5px; padding:3px 5px;
            font-size:11px; overflow:hidden; cursor:pointer; line-height:1.3">
          <strong style="display:block; font-size:11.5px">${a.hora}</strong>
          ${a.cliente}
        </div>`;
      }).join('');

      return `<div style="flex:1; border-left:1px solid var(--cor-borda); position:relative">${celulas}${eventosHtml}</div>`;
    }).join('');

    const marcasHora = horas.map(h => `<div style="height:${alturaSlot}px; font-size:11.5px; color:var(--cor-texto-fraco); text-align:right; padding:2px 6px 0 0; border-bottom:1px solid var(--cor-borda)">${h}h</div>`).join('');

    return `<div class="cartao" style="padding:0; overflow:hidden">
      <div style="display:flex; border-bottom:1px solid var(--cor-borda); background:var(--cor-superficie-2)">
        <div style="width:52px; flex-shrink:0"></div>
        ${cabecalho}
      </div>
      <div style="display:flex; max-height:480px; overflow-y:auto">
        <div style="width:52px; flex-shrink:0">${marcasHora}</div>
        ${colunas}
      </div>
    </div>`;
  },

  /* ---- VISÃO MÊS ---- */
  _visaoMes() {
    const ano  = this._diaRef.getFullYear();
    const mes  = this._diaRef.getMonth();
    const hoje = new Date(2026, 5, 17);

    const primeiroDia = new Date(ano, mes, 1).getDay(); /* 0=dom */
    const totalDias   = new Date(ano, mes + 1, 0).getDate();

    /* Contagem de agendamentos por dia (combinando agenda real e sintética) */
    const contagemPorDia = {};
    dadosQuanta.agendaHoje.forEach(a => { if (a.situacao !== 'bloqueado') contagemPorDia[17] = (contagemPorDia[17] || 0) + 1; });
    Object.keys(dadosQuanta.agendaSemana).forEach(function (chave) {
      const d = new Date(chave);
      if (d.getMonth() === mes && d.getFullYear() === ano) {
        contagemPorDia[d.getDate()] = (contagemPorDia[d.getDate()] || 0) + dadosQuanta.agendaSemana[chave].length;
      }
    });

    const nomesDia = ['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'];
    const cabecalhos = nomesDia.map(n => `<div style="text-align:center; padding:10px 2px; font-size:12px; font-weight:600; color:var(--cor-texto-suave); background:var(--cor-superficie-2); border-left:1px solid var(--cor-borda)">${n}</div>`).join('');

    let celulas = '';
    /* células vazias antes do dia 1 */
    for (let i = 0; i < primeiroDia; i++) {
      celulas += `<div style="min-height:80px; border-top:1px solid var(--cor-borda); border-left:1px solid var(--cor-borda); background:var(--cor-fundo); opacity:.4"></div>`;
    }

    for (let dia = 1; dia <= totalDias; dia++) {
      const ehHoje = dia === hoje.getDate() && mes === hoje.getMonth() && ano === hoje.getFullYear();
      const qtd = contagemPorDia[dia] || 0;
      const numStyle = ehHoje
        ? 'display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;border-radius:50%;background:var(--cor-acento);color:#fff;font-size:12.5px;font-weight:600'
        : 'font-size:12.5px; font-weight:600';
      const pilula = qtd ? `<span style="font-size:10.5px; padding:2px 5px; border-radius:5px; background:var(--cor-acento-fraco); color:var(--cor-acento-escuro); font-weight:600; display:inline-block; margin-top:3px">${qtd} agend.</span>` : '';

      celulas += `<div data-dia-mes="${dia}" style="min-height:80px; border-top:1px solid var(--cor-borda); border-left:1px solid var(--cor-borda); padding:6px; cursor:pointer; transition:background .14s ease; background:var(--cor-superficie)"
        onmouseenter="this.style.background='var(--cor-fundo)'" onmouseleave="this.style.background='var(--cor-superficie)'"
        onclick="SecaoAgenda._clicarDiaMes(${dia}, ${mes}, ${ano})">
        <span style="${numStyle}">${dia}</span>
        <div>${pilula}</div>
      </div>`;
    }

    return `<div class="cartao" style="padding:0; overflow:hidden">
      <div style="display:grid; grid-template-columns:repeat(7,1fr)">
        ${cabecalhos}
        ${celulas}
      </div>
    </div>`;
  },

  /* Clicar num dia no mês vai para a visão do dia */
  _clicarDiaMes(dia, mes, ano) {
    this._diaRef = new Date(ano, mes, dia);
    this.visao = 'dia';
    /* atualiza seletor visual */
    document.querySelectorAll('#seletorVisao button').forEach(function (b) {
      b.classList.toggle('seletor-periodo__botao--ativo', b.getAttribute('data-visao') === 'dia');
    });
    document.getElementById('rotuloNavData').textContent = this._rotuloAtual();
    document.getElementById('corpoAgenda').innerHTML = this._renderizarVisao();
  },

  /* ---- Painel lateral de próximos dias ---- */
  _cartaoProximos() {
    const proximos = dadosQuanta.proximosDias.map(function (d) {
      return `<div style="display:flex; align-items:center; justify-content:space-between; padding:12px 0; border-bottom:1px solid var(--cor-borda)">
        <div>
          <div style="font-weight:600; font-size:14px">${d.data}</div>
          <div style="font-size:13px; color:var(--cor-texto-suave)">${d.quantidade} atendimentos</div>
        </div>
        <span class="valor-tabular">${formatarDinheiroCurto(d.faturamento)}</span>
      </div>`;
    }).join('');
    return `<div class="colunas__lateral"><div class="cartao"><h3 class="cartao__titulo" style="margin-bottom:var(--espaco-2)">Próximos dias</h3>${proximos}</div></div>`;
  },

  /* ---- Modal de detalhe do agendamento ---- */
  _abrirDetalheAgendamento(id) {
    /* Busca tanto na agenda de hoje quanto na semana */
    let agendamento = dadosQuanta.agendaHoje.find(a => a.id === id);
    if (!agendamento) {
      Object.values(dadosQuanta.agendaSemana).forEach(function (lista) {
        const enc = lista.find(a => a.id === id);
        if (enc) agendamento = enc;
      });
    }
    if (!agendamento) return;

    const clienteObj = agendamento.clienteId ? dadosQuanta.clientes.find(c => c.id === agendamento.clienteId) : null;
    const servicoObj = dadosQuanta.servicos.find(s => s.nome === agendamento.servico);
    const valorSinal = servicoObj ? calcularValorSinal(servicoObj.preco, dadosQuanta.prestador) : 0;
    const taxaObj    = valorSinal ? calcularTaxaAsaas(valorSinal) : null;

    const alertaFalta = clienteObj && clienteObj.faltas > 0
      ? `<div style="margin:12px 0; padding:12px; background:var(--cor-negativo-fraco); border-radius:var(--raio-pequeno); font-size:13px; color:var(--cor-negativo)">
           <strong>Atenção:</strong> ${clienteObj.nome} tem <strong>${clienteObj.faltas} falta(s)</strong> registrada(s). Considere exigir sinal antecipado.
         </div>`
      : '';

    const linhas = [
      { r: 'Cliente',   v: agendamento.cliente },
      { r: 'Serviço',   v: agendamento.servico },
      { r: 'Horário',   v: agendamento.hora },
      { r: 'Valor',     v: servicoObj ? formatarDinheiro(servicoObj.preco) : '—' },
      { r: 'Pagamento', v: etiquetaSituacao(agendamento.situacao) },
    ];
    if (agendamento.situacao === 'sinal' && taxaObj) {
      linhas.push({ r: 'Sinal recebido', v: `${formatarDinheiro(taxaObj.bruto)} bruto → ${formatarDinheiro(taxaObj.liquido)} líquido (taxa Asaas R$ ${dadosQuanta.taxaAsaas.toFixed(2)})` });
    }

    const tabelaLinhas = linhas.map(l => `<div class="linha-detalhe"><span class="linha-detalhe__rotulo">${l.r}</span><span>${l.v}</span></div>`).join('');

    const botoesCliente = clienteObj
      ? `<button class="botao botao--neutro" type="button" id="btnVerCliente">Ver ficha de ${clienteObj.nome}</button>`
      : '';

    const modal = SecaoAgenda._criarModal(
      'Detalhes do agendamento',
      `${alertaFalta}${tabelaLinhas}
       <div style="display:flex; justify-content:flex-end; gap:10px; margin-top:20px; flex-wrap:wrap">
         ${botoesCliente}
         <button class="botao botao--principal" type="button" id="btnFecharDetalhe">Fechar</button>
       </div>`
    );

    document.getElementById('btnFecharDetalhe').addEventListener('click', function () { modal.remove(); });
    if (clienteObj) {
      document.getElementById('btnVerCliente').addEventListener('click', function () {
        modal.remove();
        SecaoClientes._abrirFichaCliente(clienteObj);
      });
    }
  },

  /* ---- Criador de modal reutilizável ---- */
  _criarModal(titulo, htmlCorpo) {
    const modal = document.createElement('div');
    modal.className = 'janela';
    modal.innerHTML = `
      <div class="janela__cobertura" onclick="this.parentElement.remove()"></div>
      <div class="janela__caixa" role="dialog" aria-modal="true" style="max-width:460px">
        <div class="janela__cabecalho">
          <h2 class="janela__titulo">${titulo}</h2>
          <button class="janela__fechar" onclick="this.closest('.janela').remove()" aria-label="Fechar">
            <svg viewBox="0 0 24 24" width="22" height="22"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
          </button>
        </div>
        ${htmlCorpo}
      </div>`;
    document.body.appendChild(modal);
    document.body.style.overflow = 'hidden';
    modal.addEventListener('remove', function () { document.body.style.overflow = ''; });
    /* garantir que ao remover o modal o overflow volta */
    const observer = new MutationObserver(function () {
      if (!document.body.contains(modal)) { document.body.style.overflow = ''; observer.disconnect(); }
    });
    observer.observe(document.body, { childList: true });
    return modal;
  },

  /* ---- Utilitários ---- */
  _ehHoje(data) {
    const hoje = new Date(2026, 5, 17);
    return data.getDate() === hoje.getDate() && data.getMonth() === hoje.getMonth() && data.getFullYear() === hoje.getFullYear();
  },

  _agendaParaData(data) {
    const chave = data.toISOString().slice(0, 10);
    return dadosQuanta.agendaSemana[chave] || [];
  },
};
