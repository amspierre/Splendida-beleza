const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static('public'));

// ==================== DADOS EM MEMÓRIA ====================
const data = {
  profissionais: [
    { id: 1, nome: 'Juliana Costa', especialidades: ['Corte Feminino', 'Coloração'], servicos: [1, 2] },
    { id: 2, nome: 'Marcos Silva', especialidades: ['Corte Masculino', 'Barba'], servicos: [3, 4] }
  ],
  servicos: [
    { id: 1, nome: 'Corte Feminino', preco: 80.00, descricao: 'Corte com lavagem e finalização' },
    { id: 2, nome: 'Coloração', preco: 150.00, descricao: 'Coloração completa com produtos de qualidade' },
    { id: 3, nome: 'Corte Masculino', preco: 50.00, descricao: 'Corte tradicional ou degradê' },
    { id: 4, nome: 'Hidratação', preco: 120.00, descricao: 'Tratamento intensivo para cabelos danificados' }
  ],
  clientes: [
    { id: 1, nome: 'Maria Silva', whatsapp: '(11) 98765-4321', ultimaVisita: '27/05/2026', ultimoServico: 'Corte + Escova', totalVisitas: 15 },
    { id: 2, nome: 'Ana Santos', whatsapp: '(11) 97654-3210', ultimaVisita: '26/05/2026', ultimoServico: 'Coloração', totalVisitas: 8 },
    { id: 3, nome: 'Julia Costa', whatsapp: '(11) 96543-2109', ultimaVisita: '25/05/2026', ultimoServico: 'Manicure', totalVisitas: 22 },
    { id: 4, nome: 'Carla Oliveira', whatsapp: '(11) 95432-1098', ultimaVisita: '24/05/2026', ultimoServico: 'Hidratação', totalVisitas: 12 }
  ],
  agendamentos: [
    { id: 1, clienteId: 1, profissionalId: 1, servicoId: 1, data: '27/05/2026', horario: '10:00', status: 'confirmado', preco: 80.00, profissional: 'Ana Paula' },
    { id: 2, clienteId: 2, profissionalId: 1, servicoId: 2, data: '27/05/2026', horario: '11:30', status: 'ativo', preco: 150.00, profissional: 'Beatriz Lima' },
    { id: 3, clienteId: 3, profissionalId: 1, servicoId: 1, data: '27/05/2026', horario: '13:00', status: 'pendente', preco: 120.00, profissional: 'Carla Souza' },
    { id: 4, clienteId: 4, profissionalId: 1, servicoId: 1, data: '27/05/2026', horario: '14:30', status: 'ativo', preco: 150.00, profissional: 'Ana Paula' }
  ]
};

// ==================== ROTAS DO CLIENTE ====================

// GET - Listar todos os profissionais
app.get('/api/profissionais', (req, res) => {
  res.json(data.profissionais);
});

// GET - Listar todos os serviços
app.get('/api/servicos', (req, res) => {
  res.json(data.servicos);
});

// POST - Novo agendamento
app.post('/api/agendamentos', (req, res) => {
  const { nome, whatsapp, profissionalId, servicoId, data, horario } = req.body;

  // Validações básicas
  if (!nome || !whatsapp || !profissionalId || !servicoId || !data || !horario) {
    return res.status(400).json({ erro: 'Campos obrigatórios não preenchidos' });
  }

  // Buscar serviço para pegar preço
  const servico = data.servicos.find(s => s.id == servicoId);
  if (!servico) {
    return res.status(400).json({ erro: 'Serviço não encontrado' });
  }

  // Criar novo agendamento
  const novoAgendamento = {
    id: Math.max(...data.agendamentos.map(a => a.id), 0) + 1,
    clienteNome: nome,
    clienteWhatsapp: whatsapp,
    profissionalId,
    servicoId,
    data,
    horario,
    status: 'pendente',
    preco: servico.preco,
    dataCriacao: new Date().toLocaleString('pt-BR')
  };

  data.agendamentos.push(novoAgendamento);
  res.status(201).json({ mensagem: 'Agendamento realizado com sucesso!', agendamento: novoAgendamento });
});

// ==================== ROTAS DO ADMIN ====================

// GET - Dashboard (resumo)
app.get('/api/admin/dashboard', (req, res) => {
  const hoje = '27/05/2026'; // Data fixa para demonstração
  
  const agendamentosHoje = data.agendamentos.filter(a => a.data === hoje).length;
  const totalClientes = data.clientes.length;
  const emAtendimento = data.agendamentos.filter(a => a.status === 'ativo').length;
  const receitaMensal = data.agendamentos.reduce((sum, a) => sum + (a.preco || 0), 0);

  res.json({
    agendamentosHoje,
    totalClientes,
    emAtendimento,
    receitaMensal: `R$ ${receitaMensal.toFixed(2)}`
  });
});

// GET - Todos os agendamentos com filtro
app.get('/api/admin/agendamentos', (req, res) => {
  const { status } = req.query;
  
  let agendamentos = data.agendamentos;
  if (status && status !== 'todos') {
    agendamentos = agendamentos.filter(a => a.status === status);
  }

  // Enriquecer com dados de cliente, profissional e serviço
  agendamentos = agendamentos.map(a => {
    const profissional = data.profissionais.find(p => p.id == a.profissionalId);
    const servico = data.servicos.find(s => s.id == a.servicoId);
    return {
      ...a,
      profissionalNome: profissional?.nome || 'N/A',
      servicoNome: servico?.nome || 'N/A'
    };
  });

  res.json(agendamentos);
});

// PUT - Atualizar status do agendamento
app.put('/api/admin/agendamentos/:id', (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  const agendamento = data.agendamentos.find(a => a.id == id);
  if (!agendamento) {
    return res.status(404).json({ erro: 'Agendamento não encontrado' });
  }

  agendamento.status = status;
  res.json({ mensagem: 'Status atualizado com sucesso', agendamento });
});

// GET - Todos os clientes
app.get('/api/admin/clientes', (req, res) => {
  res.json(data.clientes);
});

// GET - Todos os profissionais
app.get('/api/admin/profissionais', (req, res) => {
  res.json(data.profissionais);
});

// POST - Novo profissional
app.post('/api/admin/profissionais', (req, res) => {
  const { nome, especialidades, servicos } = req.body;

  const novoProfissional = {
    id: Math.max(...data.profissionais.map(p => p.id), 0) + 1,
    nome,
    especialidades,
    servicos
  };

  data.profissionais.push(novoProfissional);
  res.status(201).json({ mensagem: 'Profissional adicionado', profissional: novoProfissional });
});

// PUT - Atualizar profissional
app.put('/api/admin/profissionais/:id', (req, res) => {
  const { id } = req.params;
  const { nome, especialidades, servicos } = req.body;

  const profissional = data.profissionais.find(p => p.id == id);
  if (!profissional) {
    return res.status(404).json({ erro: 'Profissional não encontrado' });
  }

  profissional.nome = nome || profissional.nome;
  profissional.especialidades = especialidades || profissional.especialidades;
  profissional.servicos = servicos || profissional.servicos;

  res.json({ mensagem: 'Profissional atualizado', profissional });
});

// DELETE - Deletar profissional
app.delete('/api/admin/profissionais/:id', (req, res) => {
  const { id } = req.params;
  const index = data.profissionais.findIndex(p => p.id == id);

  if (index === -1) {
    return res.status(404).json({ erro: 'Profissional não encontrado' });
  }

  const profissional = data.profissionais.splice(index, 1);
  res.json({ mensagem: 'Profissional removido', profissional });
});

// GET - Todos os serviços
app.get('/api/admin/servicos', (req, res) => {
  res.json(data.servicos);
});

// POST - Novo serviço
app.post('/api/admin/servicos', (req, res) => {
  const { nome, preco, descricao } = req.body;

  const novoServico = {
    id: Math.max(...data.servicos.map(s => s.id), 0) + 1,
    nome,
    preco: parseFloat(preco),
    descricao
  };

  data.servicos.push(novoServico);
  res.status(201).json({ mensagem: 'Serviço adicionado', servico: novoServico });
});

// PUT - Atualizar serviço
app.put('/api/admin/servicos/:id', (req, res) => {
  const { id } = req.params;
  const { nome, preco, descricao } = req.body;

  const servico = data.servicos.find(s => s.id == id);
  if (!servico) {
    return res.status(404).json({ erro: 'Serviço não encontrado' });
  }

  servico.nome = nome || servico.nome;
  servico.preco = preco !== undefined ? parseFloat(preco) : servico.preco;
  servico.descricao = descricao || servico.descricao;

  res.json({ mensagem: 'Serviço atualizado', servico });
});

// DELETE - Deletar serviço
app.delete('/api/admin/servicos/:id', (req, res) => {
  const { id } = req.params;
  const index = data.servicos.findIndex(s => s.id == id);

  if (index === -1) {
    return res.status(404).json({ erro: 'Serviço não encontrado' });
  }

  const servico = data.servicos.splice(index, 1);
  res.json({ mensagem: 'Serviço removido', servico });
});

// ==================== INICIAR SERVIDOR ====================
app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});
