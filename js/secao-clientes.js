/* ==========================================================================
   secao-clientes.js — Clientes.
   Filtros (todos / fiéis / ativos / faltosos), busca, e ficha detalhada
   ao clicar (histórico, ticket médio, serviços favoritos, WhatsApp).
   ========================================================================== */

const SecaoClientes = {
  montar() {
    const total    = dadosQuanta.clientes.length;
    const faltosos = dadosQuanta.clientes.filter(c => c.situacao === "faltoso").length;

    return `
      <section class="secao secao--ativa" data-secao-conteudo="clientes">
        <div class="grade-indicadores" style="margin-bottom: var(--espaco-3)">
          ${this._mini("Na carteira",     String(total))}
          ${this._mini("Fiéis",           String(dadosQuanta.clientes.filter(c => c.situacao === "fiel").length))}
          ${this._mini("Com faltas",      String(faltosos), faltosos > 0)}
        </div>

        <div class="cartao">
          <div class="cartao__cabecalho" style="flex-wrap:wrap; gap:12px">
            <div class="seletor-periodo" id="filtroClientes">
              <button data-filtro="todos"   class="seletor-periodo__botao--ativo">Todos</button>
              <button data-filtro="fiel">Fiéis</button>
              <button data-filtro="ativo">Ativos</button>
              <button data-filtro="novo">Novos</button>
              <button data-filtro="faltoso">Faltosos</button>
            </div>
            <label class="campo" style="max-width:240px; width:100%; margin:0">
              <input class="campo__entrada" type="search" id="buscaCliente" placeholder="Buscar por nome…" aria-label="Buscar cliente" />
            </label>
          </div>
          <div id="listaClientes" style="margin-top:var(--espaco-3)">${this._tabela(dadosQuanta.clientes)}</div>
        </div>
      </section>`;
  },

  ativar() {
    const self = this;
    let filtroAtual = "todos";

    const renderizar = function () {
      const termo = document.getElementById("buscaCliente").value.trim().toLowerCase();
      const filtrados = dadosQuanta.clientes.filter(function (c) {
        const passaFiltro = filtroAtual === "todos" || c.situacao === filtroAtual;
        const passaBusca  = c.nome.toLowerCase().includes(termo);
        return passaFiltro && passaBusca;
      });
      document.getElementById("listaClientes").innerHTML = filtrados.length
        ? self._tabela(filtrados)
        : `<div class="vazio"><span class="vazio__titulo">Nenhum cliente encontrado</span></div>`;
    };

    const busca = document.getElementById("buscaCliente");
    if (busca) busca.addEventListener("input", renderizar);

    document.querySelectorAll('#filtroClientes button').forEach(function (b) {
      b.addEventListener('click', function () {
        document.querySelectorAll('#filtroClientes button').forEach(x => x.classList.remove('seletor-periodo__botao--ativo'));
        b.classList.add('seletor-periodo__botao--ativo');
        filtroAtual = b.getAttribute('data-filtro');
        renderizar();
      });
    });
  },

  _tabela(lista) {
    const linhas = lista.map(function (c) {
      return `
        <tr style="cursor:pointer" onclick="SecaoClientes._abrirFichaCliente(${c.id})">
          <td class="celula-sem-rotulo">
            <div class="celula-cliente">
              <span class="avatar-circulo${c.faltas > 0 ? ' avatar-circulo--falta' : ''}">${obterIniciais(c.nome)}</span>
              <div>
                <div style="font-weight:600">${c.nome}</div>
                <div class="celula-secundaria" style="font-size:13px">${c.telefone}</div>
              </div>
            </div>
          </td>
          <td data-rotulo="Visitas"><span class="valor-tabular">${c.visitas}</span></td>
          <td data-rotulo="Última visita" class="celula-secundaria">${c.ultimaVisita}</td>
          <td data-rotulo="Total gasto"><span class="valor-tabular">${formatarDinheiroCurto(c.gasto)}</span></td>
          <td data-rotulo="Situação">${etiquetaCliente(c.situacao)}</td>
        </tr>`;
    }).join("");

    return `<table class="tabela">
      <thead><tr><th>Cliente</th><th>Visitas</th><th>Última visita</th><th>Total gasto</th><th>Situação</th></tr></thead>
      <tbody>${linhas}</tbody>
    </table>`;
  },

  /* Aceita tanto um id numérico quanto o objeto completo do cliente */
  _abrirFichaCliente(clienteOuId) {
    const c = typeof clienteOuId === 'number'
      ? dadosQuanta.clientes.find(x => x.id === clienteOuId)
      : clienteOuId;
    if (!c) return;

    const historicoHtml = (c.historicoAgendamentos || []).slice(0, 5).map(function (id) {
      const ag = dadosQuanta.historicoAgendamentos.find(x => x.id === id);
      if (!ag) return '';
      return `<div style="display:flex; align-items:center; gap:12px; padding:10px 0; border-bottom:1px solid var(--cor-borda)">
        <span class="valor-tabular" style="min-width:60px; color:var(--cor-texto-suave); font-size:13px">${formatarDataCurta(ag.data)}</span>
        <div style="flex:1"><div style="font-weight:500; font-size:13.5px">${ag.servico}</div></div>
        ${etiquetaSituacao(ag.situacao)}
        <span class="valor-tabular" style="font-size:13.5px">${formatarDinheiroCurto(ag.valor)}</span>
      </div>`;
    }).join("");

    const tagsServicos = (c.servicosUsados || []).map(function (s) {
      return `<span class="etiqueta etiqueta--pendente">${s}</span>`;
    }).join("");

    const alertaFalta = c.faltas > 0
      ? `<div style="margin:16px 0; padding:12px; background:var(--cor-negativo-fraco); border-radius:var(--raio-pequeno); font-size:13px; color:var(--cor-negativo)">
           <strong>${c.faltas} falta(s) registrada(s).</strong> Considere pedir sinal antecipado para este cliente.
         </div>`
      : '';

    const modal = document.createElement('div');
    modal.className = 'janela';
    modal.innerHTML = `
      <div class="janela__cobertura" onclick="SecaoClientes._fecharModal(this.parentElement)"></div>
      <div class="modal-cliente">
        <button class="janela__fechar" style="position:absolute; top:16px; right:16px"
          onclick="SecaoClientes._fecharModal(this.closest('.janela'))" aria-label="Fechar">
          <svg viewBox="0 0 24 24" width="22" height="22"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
        </button>

        <div style="display:flex; align-items:center; gap:16px; margin-bottom:var(--espaco-4)">
          <div class="avatar-circulo${c.faltas > 0 ? ' avatar-circulo--falta' : ''}" style="width:56px; height:56px; font-size:20px">${obterIniciais(c.nome)}</div>
          <div>
            <h2 style="font-size:20px; font-weight:600; margin-bottom:4px">${c.nome}</h2>
            <a href="https://wa.me/55${c.telefone.replace(/\D/g,'')}" target="_blank"
              style="color:var(--cor-acento); font-size:14px; display:flex; align-items:center; gap:5px">
              <svg viewBox="0 0 24 24" width="15" height="15"><path d="M12 2C6.48 2 2 6.48 2 12c0 2.17.7 4.19 1.94 5.83L3 22l4.17-.94A9.96 9.96 0 0 0 12 22c5.52 0 10-4.48 10-10S17.52 2 12 2z" fill="currentColor" opacity=".15"/><path d="M12 2C6.48 2 2 6.48 2 12c0 2.17.7 4.19 1.94 5.83L3 22l4.17-.94A9.96 9.96 0 0 0 12 22c5.52 0 10-4.48 10-10S17.52 2 12 2zm0 18c-1.83 0-3.54-.5-5.01-1.37l-.36-.21-2.94.66.67-2.87-.23-.37A7.95 7.95 0 0 1 4 12c0-4.41 3.59-8 8-8s8 3.59 8 8-3.59 8-8 8z" fill="currentColor"/></svg>
              ${c.telefone}
            </a>
          </div>
        </div>

        <div class="grade-indicadores-mini" style="margin-bottom:var(--espaco-4)">
          <div class="indicador"><span class="indicador__rotulo">Visitas</span><span class="indicador__valor">${c.visitas}</span></div>
          <div class="indicador"><span class="indicador__rotulo">Total gasto</span><span class="indicador__valor">${formatarDinheiroCurto(c.gasto)}</span></div>
          <div class="indicador"><span class="indicador__rotulo">Ticket médio</span><span class="indicador__valor">${formatarDinheiroCurto(Math.round(c.gasto / Math.max(1, c.visitas)))}</span></div>
          <div class="indicador"><span class="indicador__rotulo">Faltas</span>
            <span class="indicador__valor" style="color:${c.faltas > 0 ? 'var(--cor-negativo)' : 'var(--cor-texto)'}">${c.faltas}</span>
          </div>
        </div>

        ${alertaFalta}

        <h4 style="font-size:14px; font-weight:600; margin-bottom:8px">Serviços favoritos</h4>
        <div style="display:flex; gap:8px; flex-wrap:wrap; margin-bottom:var(--espaco-4)">${tagsServicos || '<span class="texto-apoio">—</span>'}</div>

        <h4 style="font-size:14px; font-weight:600; margin-bottom:8px">Últimos atendimentos</h4>
        <div style="margin-bottom:var(--espaco-4)">${historicoHtml || '<p class="texto-apoio">Nenhum atendimento no histórico.</p>'}</div>

        <div style="display:flex; justify-content:flex-end; gap:10px; flex-wrap:wrap">
          <button class="botao botao--neutro" type="button" onclick="SecaoClientes._fecharModal(this.closest('.janela'))">Fechar</button>
          <button class="botao botao--principal" type="button" onclick="SecaoClientes._agendarCliente('${c.nome}', this.closest('.janela'))">Novo agendamento</button>
        </div>
      </div>`;

    document.body.appendChild(modal);
    document.body.style.overflow = 'hidden'; /* fix: trava scroll do fundo */
  },

  _fecharModal(modal) {
    if (modal) modal.remove();
    document.body.style.overflow = '';
  },

  _agendarCliente(nome, modal) {
    this._fecharModal(modal);
    if (window._quantaAbrirAgendamento) window._quantaAbrirAgendamento(nome);
  },

  _mini(rotulo, valor, alerta) {
    return `<div class="indicador" style="min-width:150px">
      <span class="indicador__rotulo">${rotulo}</span>
      <span class="indicador__valor" style="color:${alerta && Number(valor) > 0 ? 'var(--cor-negativo)' : 'var(--cor-texto)'}">${valor}</span>
    </div>`;
  },

  /* Alias para o avatar com tom de falta (usado no css via classe) */
  _classeAvatar(faltas) {
    return faltas > 0 ? 'avatar-circulo avatar-circulo--falta' : 'avatar-circulo';
  },
};
