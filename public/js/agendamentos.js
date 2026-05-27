let currentFilter = 'todos';
let currentAgendamentoId = null;
const statusModal = new bootstrap.Modal(document.getElementById('statusModal'));

// ==================== INICIALIZAÇÃO ====================
document.addEventListener('DOMContentLoaded', function() {
  loadAgendamentos();
});

// ==================== CARREGAR AGENDAMENTOS ====================
async function loadAgendamentos() {
  try {
    const url = currentFilter === 'todos' 
      ? 'http://localhost:3000/api/admin/agendamentos'
      : `http://localhost:3000/api/admin/agendamentos?status=${currentFilter}`;

    const response = await fetch(url);
    const agendamentos = await response.json();

    const tbody = document.getElementById('agendamentosTable');
    tbody.innerHTML = '';

    if (agendamentos.length === 0) {
      tbody.innerHTML = '<tr><td colspan="8" class="text-center text-muted">Nenhum agendamento encontrado</td></tr>';
      return;
    }

    agendamentos.forEach(agendamento => {
      const statusClass = `badge-${agendamento.status}`;
      const row = `
        <tr>
          <td>${agendamento.clienteNome || 'N/A'}</td>
          <td>${agendamento.profissionalNome || 'N/A'}</td>
          <td>${agendamento.servicoNome || 'N/A'}</td>
          <td>${agendamento.data}</td>
          <td>${agendamento.horario}</td>
          <td>R$ ${agendamento.preco?.toFixed(2) || '0.00'}</td>
          <td><span class="badge ${statusClass}">${agendamento.status}</span></td>
          <td>
            <button class="btn btn-sm btn-outline-primary" onclick="openStatusModal(${agendamento.id})">
              Alterar
            </button>
          </td>
        </tr>
      `;
      tbody.innerHTML += row;
    });
  } catch (error) {
    console.error('Erro ao carregar agendamentos:', error);
  }
}

// ==================== FILTROS ====================
function filterAgende(status) {
  currentFilter = status;
  
  // Atualizar botões
  document.querySelectorAll('.btn-group button').forEach(btn => {
    btn.classList.remove('active');
  });
  event.target.classList.add('active');

  loadAgendamentos();
}

// ==================== MODAL DE STATUS ====================
function openStatusModal(agendamentoId) {
  currentAgendamentoId = agendamentoId;
  statusModal.show();
}

async function updateStatus() {
  const novoStatus = document.getElementById('statusSelect').value;

  try {
    const response = await fetch(`http://localhost:3000/api/admin/agendamentos/${currentAgendamentoId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ status: novoStatus })
    });

    if (response.ok) {
      statusModal.hide();
      loadAgendamentos();
      alert('Status atualizado com sucesso!');
    } else {
      alert('Erro ao atualizar status');
    }
  } catch (error) {
    console.error('Erro:', error);
    alert('Erro ao processar atualização');
  }
}
