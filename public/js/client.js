// ==================== INICIALIZAÇÃO ====================
document.addEventListener('DOMContentLoaded', function() {
  loadProfissionais();
  loadServicos();
  setMinDate();
  document.getElementById('bookingForm').addEventListener('submit', handleFormSubmit);
});

// ==================== FUNÇÕES DE CARREGAMENTO ====================
async function loadProfissionais() {
  try {
    const response = await fetch('http://localhost:3000/api/profissionais');
    const profissionais = await response.json();
    
    const select = document.getElementById('profissional');
    profissionais.forEach(prof => {
      const option = document.createElement('option');
      option.value = prof.id;
      option.textContent = prof.nome;
      select.appendChild(option);
    });
  } catch (error) {
    console.error('Erro ao carregar profissionais:', error);
  }
}

async function loadServicos() {
  try {
    const response = await fetch('http://localhost:3000/api/servicos');
    const servicos = await response.json();
    
    const select = document.getElementById('servico');
    servicos.forEach(servico => {
      const option = document.createElement('option');
      option.value = servico.id;
      option.textContent = `${servico.nome} - R$ ${servico.preco.toFixed(2)}`;
      option.dataset.preco = servico.preco;
      select.appendChild(option);
    });
  } catch (error) {
    console.error('Erro ao carregar serviços:', error);
  }
}

function setMinDate() {
  const today = new Date();
  const minDate = new Date(today.getTime() + 24 * 60 * 60 * 1000); // Próximo dia
  const dateInput = document.getElementById('data');
  dateInput.min = minDate.toISOString().split('T')[0];
}

// ==================== SUBMISSÃO DO FORMULÁRIO ====================
async function handleFormSubmit(e) {
  e.preventDefault();

  const nome = document.getElementById('clientName').value.trim();
  const whatsapp = document.getElementById('clientWhatsapp').value.trim();
  const profissionalId = document.getElementById('profissional').value;
  const servicoId = document.getElementById('servico').value;
  const data = document.getElementById('data').value;
  const horario = document.getElementById('horario').value;

  if (!nome || !whatsapp || !profissionalId || !servicoId || !data || !horario) {
    alert('Por favor, preencha todos os campos');
    return;
  }

  try {
    const response = await fetch('http://localhost:3000/api/agendamentos', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        nome,
        whatsapp,
        profissionalId: parseInt(profissionalId),
        servicoId: parseInt(servicoId),
        data,
        horario
      })
    });

    if (response.ok) {
      const result = await response.json();
      showQRCode(result.agendamento, nome, servicoId);
    } else {
      alert('Erro ao criar agendamento');
    }
  } catch (error) {
    console.error('Erro:', error);
    alert('Erro ao processar agendamento');
  }
}

// ==================== EXIBIÇÃO DO QR CODE ====================
async function showQRCode(agendamento, clienteName, servicoId) {
  // Buscar nome do profissional e serviço
  const profResponse = await fetch('http://localhost:3000/api/profissionais');
  const profissionais = await profResponse.json();
  const profissional = profissionais.find(p => p.id == agendamento.profissionalId);

  const servResponse = await fetch('http://localhost:3000/api/servicos');
  const servicos = await servResponse.json();
  const servico = servicos.find(s => s.id == servicoId);

  // Formatar data
  const [year, month, day] = agendamento.data.split('-');
  const dataFormatada = `${day}/${month}/${year}`;

  // Montar resumo
  const summary = `
    <p><strong>Cliente:</strong> ${clienteName}</p>
    <p><strong>Profissional:</strong> ${profissional?.nome || 'N/A'}</p>
    <p><strong>Serviço:</strong> ${servico?.nome || 'N/A'}</p>
    <p><strong>Data:</strong> ${dataFormatada}</p>
    <p><strong>Horário:</strong> ${agendamento.horario}</p>
    <p><strong>Valor:</strong> R$ ${agendamento.preco.toFixed(2)}</p>
  `;

  document.getElementById('bookingSummary').innerHTML = summary;

  // Esconder formulário e mostrar QR
  document.getElementById('bookingSection').style.display = 'none';
  document.getElementById('qrSection').style.display = 'block';

  // Scroll para o QR
  document.getElementById('qrSection').scrollIntoView({ behavior: 'smooth' });
}
