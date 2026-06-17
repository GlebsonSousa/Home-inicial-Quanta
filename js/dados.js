const dadosQuanta = {
  prestador: {
    nome: "Alex Moraes",
    profissao: "Barbearia e estética",
    iniciais: "AM",
    enderecoLink: "quanta.app/alex-moraes",
    chavePix: "alex.moraes@email.com",
    plano: "Período de teste",
    diasRestantesTeste: 11,
    modoPagamento: "sinal",
    percentualSinal: 30,
    metaMensal: 8000,
    intervaloMinutos: 10,
    modoCalculoSinal: "percentual",
    valorFixoSinal: 30,
    mostrarEndereco: true,
    mostrarFoto: true,
    mensagemBoasVindas: "Agendamento rápido, sem fila e sem espera. Escolha o serviço e o horário!",
    corDestaquePagina: "#9e4a24",
    endereco: "Rua das Palmeiras, 142 — Santo André, SP",
    telefone: "(11) 99876-5432",
  },

  /* taxaAsaas: R$ 0,99 nos 3 primeiros meses, depois R$ 1,99.
     O valor é DESCONTADO do prestador — a cliente paga o valor cheio do serviço. */
  taxaAsaas: 0.99,

  indicadores: {
    faturadoHoje: 540, faturadoSemana: 2480, faturadoMes: 8640,
    ticketMedio: 72, calotesEvitados: 9, valorCalotesEvitados: 720,
    variacaoHoje: 14, variacaoSemana: 11, variacaoTicket: 4, aReceber: 240,
    receitaAntecipadaMes: 2160, projecaoSemana: 3600,
    taxaOcupacaoHoje: 85, totalSlotsHoje: 7, slotsPreenchidosHoje: 6,
  },

  faturamentoSemanal: [
    { dia: "Seg", valor: 360 }, { dia: "Ter", valor: 540 }, { dia: "Qua", valor: 520 },
    { dia: "Qui", valor: 640 }, { dia: "Sex", valor: 760 }, { dia: "Sáb", valor: 960 }, { dia: "Dom", valor: 0 },
  ],
  faturamentoMensal: Array.from({length: 30}, (_, i) => ({
    dia: String(i + 1),
    valor: i % 7 === 6 ? 0 : Math.floor(Math.random() * 600 + 300)
  })),
  faturamentoTrimestral: [
    { dia: "Abr", valor: 7800 }, { dia: "Mai", valor: 8200 }, { dia: "Jun", valor: 8640 },
  ],

  agendaHoje: [
    { hora: "09:00", cliente: "Bruno Almeida",  servico: "Corte + barba",         situacao: "pago",     id: 101, clienteId: 1 },
    { hora: "10:30", cliente: "Carla Nunes",    servico: "Design de sobrancelha", situacao: "sinal",    id: 102, clienteId: 2 },
    { hora: "12:00", cliente: "Almoço",         servico: "Horário bloqueado",     situacao: "bloqueado",id: 103, clienteId: null },
    { hora: "14:00", cliente: "Diego Santos",   servico: "Corte masculino",       situacao: "pago",     id: 104, clienteId: 3 },
    { hora: "15:30", cliente: "Patrícia Lima",  servico: "Pé e mão",              situacao: "pendente", id: 105, clienteId: 4 },
    { hora: "17:00", cliente: "Rafael Costa",   servico: "Barba",                 situacao: "sinal",    id: 106, clienteId: 5 },
  ],

  agendaSemana: {
    "2026-06-18": [
      { hora: "09:30", cliente: "Marcos Vieira", servico: "Corte + barba",  situacao: "sinal",    id: 107, clienteId: 6 },
      { hora: "11:00", cliente: "Letícia Rocha", servico: "Manicure",       situacao: "pendente", id: 108, clienteId: 7 },
      { hora: "14:00", cliente: "Bruno Almeida", servico: "Barba",          situacao: "pendente", id: 109, clienteId: 1 },
    ],
    "2026-06-19": [
      { hora: "09:00", cliente: "Carla Nunes",   servico: "Manicure",       situacao: "sinal",    id: 110, clienteId: 2 },
      { hora: "11:30", cliente: "Diego Santos",  servico: "Corte masculino",situacao: "pendente", id: 111, clienteId: 3 },
    ],
    "2026-06-20": [
      { hora: "09:00", cliente: "Thiago Mendes", servico: "Corte + barba",  situacao: "sinal",    id: 112, clienteId: 8 },
      { hora: "10:30", cliente: "Patrícia Lima", servico: "Pé e mão",       situacao: "sinal",    id: 113, clienteId: 4 },
      { hora: "13:00", cliente: "Rafael Costa",  servico: "Barba",          situacao: "pendente", id: 114, clienteId: 5 },
    ],
  },

  proximosDias: [
    { data: "Amanhã, 18 jun", quantidade: 6, faturamento: 490 },
    { data: "Sex, 19 jun",    quantidade: 8, faturamento: 680 },
    { data: "Sáb, 20 jun",    quantidade: 10, faturamento: 920 },
  ],

  servicosLucrativos: [
    { nome: "Corte + barba",          total: 3200, percentual: 100 },
    { nome: "Pé e mão",               total: 2550, percentual: 80 },
    { nome: "Corte masculino",        total: 1980, percentual: 62 },
    { nome: "Barba",                  total: 1400, percentual: 44 },
  ],

  servicos: [
    { id: 1, nome: "Corte masculino",        duracao: 30, preco: 45 },
    { id: 2, nome: "Barba",                  duracao: 20, preco: 35 },
    { id: 3, nome: "Corte + barba",          duracao: 50, preco: 70 },
    { id: 4, nome: "Design de sobrancelha",  duracao: 20, preco: 35 },
    { id: 5, nome: "Manicure",               duracao: 40, preco: 50 },
    { id: 6, nome: "Pé e mão",               duracao: 70, preco: 85 },
  ],

  horarios: [
    { dia: "Segunda", aberto: true,  inicio: "09:00", fim: "19:00" },
    { dia: "Terça",   aberto: true,  inicio: "09:00", fim: "19:00" },
    { dia: "Quarta",  aberto: true,  inicio: "09:00", fim: "19:00" },
    { dia: "Quinta",  aberto: true,  inicio: "09:00", fim: "20:00" },
    { dia: "Sexta",   aberto: true,  inicio: "09:00", fim: "20:00" },
    { dia: "Sábado",  aberto: true,  inicio: "08:00", fim: "15:00" },
    { dia: "Domingo", aberto: false, inicio: "09:00", fim: "18:00" },
  ],

  historicoAgendamentos: [
    { id: 1,  data: "2026-06-10", hora: "09:00", cliente: "Bruno Almeida",  servico: "Corte + barba",         valor: 70, formaPagamento: "pix-antecipado", situacao: "concluido" },
    { id: 2,  data: "2026-06-11", hora: "10:30", cliente: "Rafael Costa",   servico: "Barba",                 valor: 35, formaPagamento: "local",          situacao: "concluido" },
    { id: 3,  data: "2026-06-12", hora: "14:00", cliente: "Patrícia Lima",  servico: "Pé e mão",              valor: 85, formaPagamento: "local",          situacao: "falta" },
    { id: 4,  data: "2026-06-12", hora: "15:00", cliente: "Diego Santos",   servico: "Corte masculino",       valor: 45, formaPagamento: "pix-integral",   situacao: "concluido" },
    { id: 5,  data: "2026-06-13", hora: "09:00", cliente: "Marcos Vieira",  servico: "Corte + barba",         valor: 70, formaPagamento: "pix-antecipado", situacao: "concluido" },
    { id: 6,  data: "2026-06-13", hora: "11:00", cliente: "Carla Nunes",    servico: "Manicure",              valor: 50, formaPagamento: "local",          situacao: "cancelado" },
    { id: 7,  data: "2026-06-14", hora: "09:00", cliente: "Bruno Almeida",  servico: "Corte masculino",       valor: 45, formaPagamento: "pix-antecipado", situacao: "concluido" },
    { id: 8,  data: "2026-06-14", hora: "10:00", cliente: "Patrícia Lima",  servico: "Manicure",              valor: 50, formaPagamento: "local",          situacao: "falta" },
    { id: 9,  data: "2026-06-15", hora: "14:00", cliente: "Rafael Costa",   servico: "Corte + barba",         valor: 70, formaPagamento: "local",          situacao: "concluido" },
    { id: 10, data: "2026-06-15", hora: "16:00", cliente: "Diego Santos",   servico: "Corte + barba",         valor: 70, formaPagamento: "pix-integral",   situacao: "concluido" },
    { id: 11, data: "2026-06-16", hora: "09:00", cliente: "Carla Nunes",    servico: "Design de sobrancelha", valor: 35, formaPagamento: "local",          situacao: "concluido" },
    { id: 12, data: "2026-06-16", hora: "10:30", cliente: "Marcos Vieira",  servico: "Pé e mão",              valor: 85, formaPagamento: "pix-antecipado", situacao: "concluido" },
    { id: 13, data: "2026-06-17", hora: "09:00", cliente: "Bruno Almeida",  servico: "Corte + barba",         valor: 70, formaPagamento: "local",          situacao: "concluido" },
    { id: 14, data: "2026-06-17", hora: "11:00", cliente: "Letícia Rocha",  servico: "Design de sobrancelha", valor: 35, formaPagamento: "local",          situacao: "cancelado" },
    { id: 15, data: "2026-06-17", hora: "14:00", cliente: "Diego Santos",   servico: "Pé e mão",              valor: 85, formaPagamento: "pix-integral",   situacao: "concluido" },
  ],

  /* taxa 0,99 nos 3 primeiros meses — valor correto para o período de teste */
  sinaisRecebidos: [
    { id: 1, data: "2026-06-10", cliente: "Bruno Almeida",  servico: "Corte + barba",         valorBruto: 21.00, taxaAsaas: 0.99, valorLiquido: 20.01 },
    { id: 2, data: "2026-06-12", cliente: "Diego Santos",   servico: "Corte masculino",        valorBruto: 13.50, taxaAsaas: 0.99, valorLiquido: 12.51 },
    { id: 3, data: "2026-06-13", cliente: "Marcos Vieira",  servico: "Corte + barba",         valorBruto: 21.00, taxaAsaas: 0.99, valorLiquido: 20.01 },
    { id: 4, data: "2026-06-14", cliente: "Bruno Almeida",  servico: "Corte masculino",        valorBruto: 13.50, taxaAsaas: 0.99, valorLiquido: 12.51 },
    { id: 5, data: "2026-06-15", cliente: "Diego Santos",   servico: "Corte + barba",         valorBruto: 21.00, taxaAsaas: 0.99, valorLiquido: 20.01 },
    { id: 6, data: "2026-06-16", cliente: "Marcos Vieira",  servico: "Pé e mão",              valorBruto: 25.50, taxaAsaas: 0.99, valorLiquido: 24.51 },
    { id: 7, data: "2026-06-17", cliente: "Rafael Costa",   servico: "Barba",                 valorBruto: 10.50, taxaAsaas: 0.99, valorLiquido:  9.51 },
    { id: 8, data: "2026-06-18", cliente: "Carla Nunes",    servico: "Manicure",              valorBruto: 15.00, taxaAsaas: 0.99, valorLiquido: 14.01 },
  ],

  clientes: [
    { id: 1, nome: "Bruno Almeida",  telefone: "(11) 99812-4471", visitas: 18, ultimaVisita: "Hoje",   gasto: 1260, faltas: 0, situacao: "fiel",    historicoAgendamentos: [1, 7, 13], servicosUsados: ["Corte + barba", "Corte masculino"] },
    { id: 2, nome: "Carla Nunes",    telefone: "(11) 99654-1180", visitas: 9,  ultimaVisita: "Hoje",   gasto:  495, faltas: 0, situacao: "ativo",   historicoAgendamentos: [6, 11],    servicosUsados: ["Manicure", "Design de sobrancelha"] },
    { id: 3, nome: "Diego Santos",   telefone: "(11) 99423-7765", visitas: 11, ultimaVisita: "Hoje",   gasto:  770, faltas: 0, situacao: "fiel",    historicoAgendamentos: [4, 10, 15],servicosUsados: ["Corte masculino", "Corte + barba", "Pé e mão"] },
    { id: 4, nome: "Patrícia Lima",  telefone: "(11) 99110-2093", visitas: 5,  ultimaVisita: "Hoje",   gasto:  340, faltas: 2, situacao: "faltoso", historicoAgendamentos: [3, 8],     servicosUsados: ["Pé e mão", "Manicure"] },
    { id: 5, nome: "Rafael Costa",   telefone: "(11) 99887-3320", visitas: 7,  ultimaVisita: "Hoje",   gasto:  420, faltas: 1, situacao: "ativo",   historicoAgendamentos: [2, 9],     servicosUsados: ["Barba", "Corte + barba"] },
    { id: 6, nome: "Marcos Vieira",  telefone: "(11) 99201-5567", visitas: 14, ultimaVisita: "14 jun", gasto:  980, faltas: 0, situacao: "fiel",    historicoAgendamentos: [5, 12],    servicosUsados: ["Corte + barba", "Pé e mão"] },
    { id: 7, nome: "Letícia Rocha",  telefone: "(11) 99345-8890", visitas: 3,  ultimaVisita: "17 jun", gasto:  105, faltas: 0, situacao: "ativo",   historicoAgendamentos: [14],       servicosUsados: ["Design de sobrancelha"] },
    { id: 8, nome: "Thiago Mendes",  telefone: "(11) 99567-2234", visitas: 1,  ultimaVisita: "02 jun", gasto:   70, faltas: 0, situacao: "novo",    historicoAgendamentos: [],         servicosUsados: ["Corte + barba"] },
  ],

  lembretes: {
    confirmacaoAtiva: true, lembrete24hAtivo: true, lembrete2hAtivo: false, posAtendimentoAtivo: true,
    mensagemModelo: "Oi {cliente}! Passando para confirmar seu horário de {servico} amanhã às {hora}. Qualquer coisa é só chamar por aqui.",
    mensagemPosAtendimento: "Obrigado pela visita, {cliente}! Foi um prazer te atender. Quando quiser marcar de novo, é só acessar meu link!",
    enviadosMes: 96, confirmadosMes: 82,
  },
};
