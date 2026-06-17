function formatarDinheiro(valor) { return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" }); }
function formatarDinheiroCurto(valor) { return "R$ " + valor.toLocaleString("pt-BR", { maximumFractionDigits: 0 }); }
function criarElemento(tag, classe, html) { const el = document.createElement(tag); if (classe) el.className = classe; if (html !== undefined) el.innerHTML = html; return el; }
function obterIniciais(nome) { const p = nome.trim().split(/\s+/); if (p.length === 1) return p[0].slice(0, 2).toUpperCase(); return (p[0][0] + p[p.length - 1][0]).toUpperCase(); }

let temporizadorAviso = null;
function mostrarAviso(mensagem) {
  const aviso = document.getElementById("aviso");
  aviso.textContent = mensagem; aviso.hidden = false;
  void aviso.offsetWidth;
  aviso.classList.add("aviso--visivel");
  clearTimeout(temporizadorAviso);
  temporizadorAviso = setTimeout(() => {
    aviso.classList.remove("aviso--visivel");
    setTimeout(() => { aviso.hidden = true; }, 240);
  }, 2600);
}

function etiquetaSituacao(situacao) {
  const mapa = {
    pago: { classe: "etiqueta--pago", texto: "Pago" },
    sinal: { classe: "etiqueta--sinal", texto: "Sinal pago" },
    pendente: { classe: "etiqueta--pendente", texto: "Paga no local" },
    falta: { classe: "etiqueta--falta", texto: "Faltou" },
    bloqueado: { classe: "etiqueta--bloqueado", texto: "Bloqueado" },
    concluido: { classe: "etiqueta--pago", texto: "Concluído" },
    cancelado: { classe: "etiqueta--bloqueado", texto: "Cancelado" }
  };
  const item = mapa[situacao] || mapa.pendente;
  return `<span class="etiqueta ${item.classe}">${item.texto}</span>`;
}

function etiquetaCliente(situacao) {
  const mapa = {
    fiel: { classe: "etiqueta--pago", texto: "Cliente fiel" },
    ativo: { classe: "etiqueta--pendente", texto: "Ativo" },
    faltoso: { classe: "etiqueta--falta", texto: "Faltas registradas" },
  };
  const item = mapa[situacao] || mapa.ativo;
  return `<span class="etiqueta ${item.classe}">${item.texto}</span>`;
}

function calcularTaxaAsaas(valorBruto) {
  const taxa = 1.99;
  const liquido = Math.max(0, valorBruto - taxa);
  return { bruto: valorBruto, taxa: taxa, liquido: liquido };
}

function formatarData(dataString) {
  const [a, m, d] = dataString.split('-');
  const date = new Date(a, m - 1, d);
  return date.toLocaleDateString("pt-BR", { day: "numeric", month: "long", year: "numeric" });
}

function formatarDataCurta(dataString) {
  const [a, m, d] = dataString.split('-');
  const date = new Date(a, m - 1, d);
  return date.toLocaleDateString("pt-BR", { day: "numeric", month: "short" }).replace('.', '');
}

function diaDaSemana(dataString) {
  const [a, m, d] = dataString.split('-');
  const date = new Date(a, m - 1, d);
  const dia = date.toLocaleDateString("pt-BR", { weekday: "long" });
  return dia.charAt(0).toUpperCase() + dia.slice(1);
}

function calcularValorSinal(valorServico, prestador) {
  let valor = 0;
  if (prestador.modoCalculoSinal === "percentual") {
    valor = valorServico * (prestador.percentualSinal / 100);
  } else {
    valor = prestador.valorFixoSinal;
  }
  return Number(valor.toFixed(2));
}

function obterClientePorNome(nome) {
  const termo = nome.trim().toLowerCase();
  if(!termo) return null;
  return dadosQuanta.clientes.find(c => c.nome.toLowerCase().includes(termo)) || null;
}