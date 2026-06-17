const SecaoLink = {
  montar() {
    const p = dadosQuanta.prestador;
    const urlCompleta = "https://" + p.enderecoLink;

    const cartaoCompartilhar = `
      <div class="cartao">
        <h3 class="cartao__titulo" style="margin-bottom: 6px">Seu link público</h3>
        <p class="texto-apoio" style="margin-bottom: var(--espaco-3)">Coloque na bio do Instagram e do WhatsApp.</p>
        <div class="caixa-link">
          <span class="caixa-link__url" id="enderecoLink">${urlCompleta}</span>
          <button class="botao botao--neutro botao--pequeno" id="botaoCopiarLink">Copiar</button>
        </div>
        <div class="botoes-compartilhar">
          <button class="botao botao--principal" data-compartilhar="whatsapp">Enviar no WhatsApp</button>
          <button class="botao botao--neutro" data-compartilhar="instagram">Copiar para a bio</button>
          <button class="botao botao--neutro" onclick="SecaoLink._gerarQRCode()">Gerar QR Code</button>
        </div>
        <button class="botao botao--neutro botao--bloco" style="margin-top:var(--espaco-2)" onclick="SecaoLink._abrirVisualizacaoCliente()">Abrir visualização do cliente</button>
      </div>
    `;

    const cartaoConfig = `
      <div class="cartao">
        <h3 class="cartao__titulo" style="margin-bottom: var(--espaco-3)">Configurações da sua página</h3>
        <div class="formulario">
          <label class="interruptor">
            <input type="checkbox" id="cfgFoto" ${p.mostrarFoto?'checked':''} />
            <span class="interruptor__caixa"></span><span class="interruptor__rotulo">Mostrar foto de perfil</span>
          </label>
          <label class="interruptor">
            <input type="checkbox" id="cfgEnd" ${p.mostrarEndereco?'checked':''} />
            <span class="interruptor__caixa"></span><span class="interruptor__rotulo">Mostrar endereço</span>
          </label>
          <label class="campo">
            <span class="campo__rotulo">Mensagem de boas-vindas</span>
            <textarea class="campo__entrada" id="cfgMsg" rows="3">${p.mensagemBoasVindas}</textarea>
          </label>
          <div class="campo">
            <span class="campo__rotulo">Cor de destaque</span>
            <div style="display:flex; gap:10px" id="cfgCores">
              ${['#9e4a24', '#556b82', '#5a7a52', '#7b6c7a', '#444'].map(c => `
                <div style="width:28px; height:28px; border-radius:50%; background:${c}; cursor:pointer; border:2px solid ${p.corDestaquePagina===c ? 'var(--cor-texto)' : 'transparent'}" data-cor="${c}"></div>
              `).join('')}
            </div>
          </div>
          <div class="formulario__acoes"><button class="botao botao--principal" id="btnSalvarCfgLink">Salvar configurações</button></div>
        </div>
      </div>
    `;

    return `
      <section class="secao secao--ativa" data-secao-conteudo="link">
        <div class="colunas">
          <div class="colunas__principal">${cartaoCompartilhar}${cartaoConfig}</div>
          <div class="colunas__lateral"><div id="containerPreviaEstatica">${this._gerarPreviaEstatica()}</div></div>
        </div>
      </section>
    `;
  },

  ativar() {
    const p = dadosQuanta.prestador;
    
    document.getElementById("botaoCopiarLink").addEventListener("click", () => this._copiarTexto("https://" + p.enderecoLink, "Link copiado"));

    document.querySelectorAll("[data-compartilhar]").forEach(btn => {
      btn.addEventListener("click", () => {
        const t = btn.getAttribute("data-compartilhar");
        const url = "https://" + p.enderecoLink;
        if (t === "whatsapp") window.open(`https://wa.me/?text=${encodeURIComponent(`Agende seu horário comigo por aqui: ${url}`)}`, "_blank");
        else if (t === "instagram") this._copiarTexto(url, "Link copiado — agora é só colar na bio");
      });
    });

    let corSel = p.corDestaquePagina;
    document.querySelectorAll('#cfgCores div').forEach(d => {
      d.addEventListener('click', () => {
        document.querySelectorAll('#cfgCores div').forEach(x => x.style.borderColor = 'transparent');
        d.style.borderColor = 'var(--cor-texto)';
        corSel = d.getAttribute('data-cor');
      });
    });

    document.getElementById('btnSalvarCfgLink').addEventListener('click', () => {
      p.mostrarFoto = document.getElementById('cfgFoto').checked;
      p.mostrarEndereco = document.getElementById('cfgEnd').checked;
      p.mensagemBoasVindas = document.getElementById('cfgMsg').value;
      p.corDestaquePagina = corSel;
      document.getElementById('containerPreviaEstatica').innerHTML = this._gerarPreviaEstatica();
      mostrarAviso("Configurações salvas");
    });
  },

  _gerarPreviaEstatica() {
    const p = dadosQuanta.prestador;
    const servs = dadosQuanta.servicos.map(s => `
      <div style="border: 1px solid var(--cor-borda); border-radius:12px; padding:12px; margin-bottom:10px; display:flex; justify-content:space-between; align-items:center">
        <div>
          <div style="font-weight:600; font-size:14px">${s.nome}</div>
          <div style="font-size:12px; color:var(--cor-texto-suave)">${s.duracao} min</div>
        </div>
        <div style="font-weight:600; font-size:14px">${formatarDinheiroCurto(s.preco)}</div>
      </div>
    `).join('');

    let pagamentoTexto = p.modoPagamento === 'pos' ? "Paga no local após o atendimento" : `Necessário pagamento para confirmar`;
    if(p.modoPagamento === 'sinal') pagamentoTexto = `Necessário Sinal de ${p.modoCalculoSinal==='percentual'? p.percentualSinal+'%' : 'R$ '+p.valorFixoSinal} para confirmar`;

    return `
      <div class="previa-pagina-cliente">
        <div style="padding: 24px 16px 16px; text-align:center; background: ${p.corDestaquePagina}15">
          ${p.mostrarFoto ? `<div class="avatar-circulo" style="width:56px; height:56px; margin:0 auto 12px; background:${p.corDestaquePagina}; color:#fff; font-size:20px">${p.iniciais}</div>` : ''}
          <div style="font-size:18px; font-weight:600; font-family:var(--fonte-titulo)">${p.nome}</div>
          <div style="font-size:13px; color:var(--cor-texto-suave)">${p.profissao}</div>
          ${p.mostrarEndereco ? `<div style="font-size:12px; color:var(--cor-texto-suave); margin-top:6px">📍 ${p.endereco}</div>` : ''}
        </div>
        <div style="padding: 16px">
          <div style="font-size:13px; font-style:italic; margin-bottom:16px; text-align:center">${p.mensagemBoasVindas}</div>
          ${servs}
          <div style="text-align:center; font-size:12px; color:var(--cor-texto-suave); margin-top:16px">${pagamentoTexto}</div>
          <button class="botao botao--bloco" style="margin-top:12px; background:${p.corDestaquePagina}; color:#fff; opacity:0.5; cursor:default">Escolher horário</button>
        </div>
      </div>
    `;
  },

  _abrirVisualizacaoCliente() {
    const modal = document.createElement('div');
    modal.className = 'janela';
    modal.innerHTML = `
      <div class="janela__cobertura" onclick="this.parentElement.remove()"></div>
      <div class="iframe-previa" style="position:relative; z-index:2; background:#fff">
        <div style="display:flex; justify-content:space-between; align-items:center; padding:12px 16px; background:var(--cor-fundo)">
          <span style="font-weight:600">Visão do cliente</span>
          <button class="janela__fechar" onclick="this.parentElement.parentElement.parentElement.remove()">✖</button>
        </div>
        <iframe srcdoc='${this._htmlPaginaCliente().replace(/'/g, "&apos;")}'></iframe>
        <div class="iframe-previa__rodape">Você está no modo de visualização. Sua cliente vê esta tela ao acessar seu link.</div>
      </div>
    `;
    document.body.appendChild(modal);
  },

  _htmlPaginaCliente() {
    const p = dadosQuanta.prestador;
    const servs = dadosQuanta.servicos.map(s => `
      <div class="card" onclick="irParaPasso(2)">
        <div><div class="s-nome">${s.nome}</div><div class="s-dur">${s.duracao} min</div></div>
        <div style="text-align:right"><div class="s-preco">${formatarDinheiroCurto(s.preco)}</div><button class="btn-selecionar">Selecionar</button></div>
      </div>
    `).join('');

    return `
      <!DOCTYPE html>
      <html><head>
        <link href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,600&family=Inter:wght@400;500;600&display=swap" rel="stylesheet" />
        <style>
          body { font-family: 'Inter', sans-serif; margin:0; background: #fafafa; color: #2b2722; }
          * { box-sizing: border-box; }
          .header { text-align:center; padding: 30px 20px 20px; background: ${p.corDestaquePagina}15; }
          .avatar { width: 64px; height: 64px; background: ${p.corDestaquePagina}; color:#fff; border-radius: 50%; display:flex; align-items:center; justify-content:center; font-size:24px; font-weight:600; margin: 0 auto 12px; }
          .nome { font-family: 'DM Sans', sans-serif; font-size: 20px; font-weight: 600; }
          .prof { font-size: 14px; color: #6f675c; margin-top:4px;}
          .msg { font-style: italic; font-size: 14px; margin: 20px; text-align:center; }
          .container { padding: 0 20px 20px; }
          .card { background: #fff; border: 1px solid #e3dccd; border-radius: 12px; padding: 16px; margin-bottom: 12px; display:flex; justify-content:space-between; align-items:center; cursor:pointer;}
          .s-nome { font-weight: 600; font-size: 15px; }
          .s-dur { font-size: 13px; color: #6f675c; margin-top:4px;}
          .s-preco { font-weight: 600; font-size: 15px; margin-bottom:8px;}
          .btn-selecionar { background: ${p.corDestaquePagina}; color: #fff; border:none; padding: 6px 12px; border-radius: 8px; font-size:12px; font-weight:500;}
          .grid-horarios { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 8px; margin-top:20px;}
          .btn-hora { border: 1px solid #e3dccd; background: #fff; padding: 12px 0; border-radius: 8px; font-size: 14px; font-weight: 500;}
          section { display: none; }
          #passo1 { display: block; }
          .top-nav { display:flex; padding: 16px 20px; font-weight:600; align-items:center;}
        </style>
      </head><body>
        <section id="passo1">
          <div class="header">
            ${p.mostrarFoto ? `<div class="avatar">${p.iniciais}</div>` : ''}
            <div class="nome">${p.nome}</div>
            <div class="prof">${p.profissao}</div>
          </div>
          <div class="msg">${p.mensagemBoasVindas}</div>
          <div class="container">${servs}</div>
        </section>
        
        <section id="passo2">
          <div class="top-nav"><span onclick="irParaPasso(1)" style="margin-right:16px; cursor:pointer">← Voltar</span> Escolha o horário</div>
          <div class="container">
            <h4 style="margin:0 0 10px">Hoje</h4>
            <div class="grid-horarios">
              <button class="btn-hora" onclick="irParaPasso(3)">09:00</button>
              <button class="btn-hora" onclick="irParaPasso(3)">10:30</button>
              <button class="btn-hora" onclick="irParaPasso(3)">14:00</button>
            </div>
          </div>
        </section>
        
        <section id="passo3">
          <div class="top-nav"><span onclick="irParaPasso(2)" style="margin-right:16px; cursor:pointer">← Voltar</span> Confirmação</div>
          <div class="container">
            <div style="background:#fff; border:1px solid #e3dccd; padding:16px; border-radius:12px; margin-bottom:20px">
              <div style="font-weight:600; margin-bottom:8px">Design + Henna</div>
              <div style="font-size:14px; color:#6f675c">Hoje às 09:00</div>
              <div style="font-weight:600; margin-top:8px">R$ 90,00</div>
            </div>
            <button style="width:100%; background:${p.corDestaquePagina}; color:#fff; border:none; padding:14px; border-radius:10px; font-weight:600; font-size:15px">Confirmar Agendamento</button>
          </div>
        </section>
        
        <script>
          function irParaPasso(n) {
            document.querySelectorAll('section').forEach(s => s.style.display = 'none');
            document.getElementById('passo' + n).style.display = 'block';
            window.scrollTo(0,0);
          }
        </script>
      </body></html>
    `;
  },

  _gerarQRCode() {
    const modal = document.createElement('div');
    modal.className = 'janela';
    modal.innerHTML = `
      <div class="janela__cobertura" onclick="this.parentElement.remove()"></div>
      <div class="qr-modal" style="position:relative; z-index:2">
        <h3 style="margin-bottom:8px">Seu QR Code</h3>
        <p class="texto-apoio">As clientes escaneiam e abrem seu link na hora.</p>
        <div id="canvasQR"></div>
        <div style="display:flex; gap:10px; justify-content:center">
          <button class="botao botao--neutro" onclick="this.parentElement.parentElement.parentElement.remove()">Fechar</button>
          <button class="botao botao--principal" id="btnBaixarQR">Baixar PNG</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
    
    setTimeout(() => {
      new QRCode(document.getElementById("canvasQR"), {
        text: "https://" + dadosQuanta.prestador.enderecoLink,
        width: 200, height: 200
      });
      document.getElementById('btnBaixarQR').addEventListener('click', () => {
        const canvas = document.querySelector('#canvasQR canvas');
        if(canvas) {
          const a = document.createElement('a');
          a.href = canvas.toDataURL("image/png");
          a.download = "qrcode-quanta.png";
          a.click();
        }
      });
    }, 50);
  },

  _copiarTexto(texto, mensagem) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(texto).then(() => mostrarAviso(mensagem));
    } else {
      const campo = document.createElement("textarea");
      campo.value = texto; document.body.appendChild(campo); campo.select();
      try { document.execCommand("copy"); mostrarAviso(mensagem); } catch (e) {}
      document.body.removeChild(campo);
    }
  }
};