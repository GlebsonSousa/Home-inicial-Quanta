const SecaoNegocio = {
  montar() {
    const linhasServicos = this._gerarLinhasServico();

    const cartaoServicos = `
      <div class="cartao">
        <div class="cartao__cabecalho">
          <div><h3 class="cartao__titulo">Serviços</h3><span class="cartao__legenda">Nome, duração e preço que aparecem para a cliente</span></div>
          <button class="botao botao--contorno botao--pequeno" type="button" id="botaoNovoServico">
            <svg viewBox="0 0 24 24" width="16" height="16"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg> Novo serviço
          </button>
        </div>
        <table class="tabela">
          <thead><tr><th>Serviço</th><th>Duração</th><th>Preço</th><th style="width:70px"></th></tr></thead>
          <tbody id="corpoServicos">${linhasServicos}</tbody>
        </table>
        <div id="containerNovoServico"></div>
      </div>
    `;

    const linhasHorario = dadosQuanta.horarios.map((h, i) => `
      <div class="linha-agenda" style="padding: 12px var(--espaco-2)">
        <label class="interruptor" style="flex:1">
          <input type="checkbox" data-dia-indice="${i}" ${h.aberto ? "checked" : ""} />
          <span class="interruptor__caixa"></span><span class="interruptor__rotulo">${h.dia}</span>
        </label>
        <span class="celula-secundaria" id="horario-texto-${i}" data-horario-texto="${i}" style="font-size:13.5px; font-variant-numeric: tabular-nums; cursor:pointer; border-bottom: 1px dashed var(--cor-borda-forte)" onclick="SecaoNegocio._editarHorario(${i})">
          ${h.aberto ? `${h.inicio} – ${h.fim}` : "Fechado"}
        </span>
      </div>`).join("");

    const cartaoHorario = `
      <div class="cartao">
        <div class="cartao__cabecalho" style="align-items:flex-start">
          <div><h3 class="cartao__titulo">Horário de funcionamento</h3><span class="cartao__legenda">Desligue os dias em que você não atende</span></div>
        </div>
        <label class="campo" style="margin-bottom: var(--espaco-3)">
            <span class="campo__rotulo">Intervalo entre atendimentos</span>
            <select class="campo__entrada" id="selectIntervalo" style="padding: 8px;">
              <option value="0" ${dadosQuanta.prestador.intervaloMinutos===0?'selected':''}>Sem intervalo</option>
              <option value="5" ${dadosQuanta.prestador.intervaloMinutos===5?'selected':''}>5 min</option>
              <option value="10" ${dadosQuanta.prestador.intervaloMinutos===10?'selected':''}>10 min</option>
              <option value="15" ${dadosQuanta.prestador.intervaloMinutos===15?'selected':''}>15 min</option>
              <option value="30" ${dadosQuanta.prestador.intervaloMinutos===30?'selected':''}>30 min</option>
            </select>
        </label>
        <div>${linhasHorario}</div>
      </div>
    `;

    return `<section class="secao secao--ativa" data-secao-conteudo="negocio"><div class="colunas"><div class="colunas__principal">${cartaoServicos}</div><div class="colunas__lateral">${cartaoHorario}</div></div></section>`;
  },

  ativar() {
    document.querySelectorAll("[data-dia-indice]").forEach(entrada => {
      entrada.addEventListener("change", () => {
        const i = Number(entrada.getAttribute("data-dia-indice"));
        const dia = dadosQuanta.horarios[i];
        dia.aberto = entrada.checked;
        const texto = document.getElementById(`horario-texto-${i}`);
        texto.textContent = dia.aberto ? `${dia.inicio} – ${dia.fim}` : "Fechado";
      });
    });

    document.getElementById("botaoNovoServico").addEventListener("click", () => {
      const container = document.getElementById("containerNovoServico");
      if(container.innerHTML !== '') return;
      container.innerHTML = this._htmlFormInline();
    });

    document.getElementById("selectIntervalo").addEventListener("change", (e) => {
      dadosQuanta.prestador.intervaloMinutos = Number(e.target.value);
      mostrarAviso("Intervalo atualizado");
    });
  },

  _gerarLinhasServico() {
    return dadosQuanta.servicos.map(s => `
      <tr>
        <td class="celula-sem-rotulo" style="font-weight:600">${s.nome}</td>
        <td data-rotulo="Duração" class="celula-secundaria">${s.duracao} min</td>
        <td data-rotulo="Preço"><span class="valor-tabular">${formatarDinheiroCurto(s.preco)}</span></td>
        <td style="text-align:right">
          <button style="border:none;background:transparent;color:var(--cor-texto-fraco);cursor:pointer;padding:4px" onclick="SecaoNegocio._editarServico(${s.id})">✎</button>
          <button style="border:none;background:transparent;color:var(--cor-texto-fraco);cursor:pointer;padding:4px" onclick="SecaoNegocio._excluirServico(${s.id})">🗑</button>
        </td>
      </tr>`).join("");
  },

  _htmlFormInline(id = null) {
    let s = id ? dadosQuanta.servicos.find(x => x.id === id) : {nome:'', duracao:30, preco:0};
    const opcoesDuracao = [15,30,45,60,75,90,105,120,150,180].map(d => `<option value="${d}" ${s.duracao===d?'selected':''}>${d} min</option>`).join('');
    return `
      <div style="background:var(--cor-superficie-2); padding:var(--espaco-3); border-radius:var(--raio-medio); margin-top:var(--espaco-2)">
        <div style="display:flex; gap:12px; margin-bottom:12px; flex-wrap:wrap">
          <input type="text" id="inlineNome" value="${s.nome}" placeholder="Nome do serviço" class="campo__entrada" style="flex:2; min-width:140px" />
          <select id="inlineDuracao" class="campo__entrada" style="flex:1; min-width:100px">${opcoesDuracao}</select>
          <input type="number" id="inlinePreco" value="${s.preco}" placeholder="Preço" class="campo__entrada" style="flex:1; min-width:80px" />
        </div>
        <div style="display:flex; justify-content:flex-end; gap:8px">
          <button class="botao botao--neutro botao--pequeno" onclick="document.getElementById('containerNovoServico').innerHTML='';SecaoNegocio._atualizarTabela()">Cancelar</button>
          <button class="botao botao--principal botao--pequeno" onclick="SecaoNegocio._salvarServico(${id})">Salvar</button>
        </div>
      </div>
    `;
  },

  _salvarServico(id) {
    const nome = document.getElementById("inlineNome").value;
    const duracao = Number(document.getElementById("inlineDuracao").value);
    const preco = Number(document.getElementById("inlinePreco").value);
    if(!nome) return;

    if(id) {
      const s = dadosQuanta.servicos.find(x => x.id === id);
      s.nome = nome; s.duracao = duracao; s.preco = preco;
      mostrarAviso("Serviço atualizado");
    } else {
      dadosQuanta.servicos.push({id: Date.now(), nome, duracao, preco});
      mostrarAviso("Serviço adicionado");
    }
    document.getElementById("containerNovoServico").innerHTML = "";
    this._atualizarTabela();
  },

  _editarServico(id) {
    const container = document.getElementById("containerNovoServico");
    container.innerHTML = this._htmlFormInline(id);
  },

  _excluirServico(id) {
    const s = dadosQuanta.servicos.find(x => x.id === id);
    if(confirm(`Excluir ${s.nome}?`)) {
      dadosQuanta.servicos = dadosQuanta.servicos.filter(x => x.id !== id);
      this._atualizarTabela();
      mostrarAviso("Serviço excluído");
    }
  },

  _atualizarTabela() {
    document.getElementById("corpoServicos").innerHTML = this._gerarLinhasServico();
  },

  _editarHorario(indice) {
    const dia = dadosQuanta.horarios[indice];
    if(!dia.aberto) return;
    const span = document.getElementById(`horario-texto-${indice}`);
    span.onclick = null;
    span.innerHTML = `
      <div style="display:flex; align-items:center; gap:6px">
        <input type="time" id="editIni${indice}" value="${dia.inicio}" class="campo__entrada" style="padding:4px; font-size:12px; width:70px" />
        <span style="color:var(--cor-texto-suave)">-</span>
        <input type="time" id="editFim${indice}" value="${dia.fim}" class="campo__entrada" style="padding:4px; font-size:12px; width:70px" />
        <button class="botao botao--principal" style="padding:4px 8px; font-size:12px" onclick="SecaoNegocio._salvarHorario(${indice}, event)">Salvar</button>
      </div>
    `;
  },

  _salvarHorario(indice, event) {
    event.stopPropagation();
    const dia = dadosQuanta.horarios[indice];
    dia.inicio = document.getElementById(`editIni${indice}`).value;
    dia.fim = document.getElementById(`editFim${indice}`).value;
    
    const span = document.getElementById(`horario-texto-${indice}`);
    span.innerHTML = `${dia.inicio} – ${dia.fim}`;
    span.onclick = () => this._editarHorario(indice);
    mostrarAviso("Horário atualizado");
  }
};