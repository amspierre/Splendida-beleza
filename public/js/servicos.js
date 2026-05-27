let currentServicoId = null;
const servicoModal = new bootstrap.Modal(document.getElementById('servicoModal'));
const deleteModal = new bootstrap.Modal(document.getElementById('deleteModal'));

// ==================== INICIALIZAÇÃO ====================
document.addEventListener('DOMContentLoaded', function() {
  loadServicos();
});

// ==================== CARREGAR SERVIÇOS ====================
async function loadServicos() {
  try {
    const response = await fetch('http://localhost:3000/api/admin/servicos');
    const servicos = await response.json();
    renderServicos(servicos);
  } catch (error) {
    console.error('Erro ao carregar serviços:', error);
  }
}

// ==================== RENDERIZAR SERVIÇOS ====================
function renderServicos(servicos) {
  const container = document.getElementById('servicosContainer');
  container.innerHTML = '';

  servicos.forEach(servico => {
    const card = `
      <div class="col-md-6 mb-4">
        <div class="card">
          <div class="card-body">
            <h5 class="card-title">✂️ ${servico.nome}</h5>
            <p class="card-text text-muted">${servico.descricao || 'Sem descrição'}</p>
            <p class="card-text">
              <strong class="text-primary" style="font-size: 1.5rem;">
                R$ ${servico.preco.toFixed(2)}
              </strong>
            </p>
            <div class="d-flex gap-2">
              <button class="btn btn-sm btn-outline-primary" onclick="editServico(${servico.id})">
                ✏️ Editar
              </button>
              <button class="btn btn-sm btn-outline-danger" onclick="deleteServico(${servico.id})">
                🗑️ Excluir
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
    container.innerHTML += card;
  });
}

// ==================== ADICIONAR SERVIÇO ====================
function openAddServicoModal() {
  currentServicoId = null;
  document.getElementById('modalTitle').textContent = 'Novo Serviço';
  document.getElementById('servNome').value = '';
  document.getElementById('servPreco').value = '';
  document.getElementById('servDescricao').value = '';
  servicoModal.show();
}

// ==================== EDITAR SERVIÇO ====================
async function editServico(servicoId) {
  try {
    const response = await fetch('http://localhost:3000/api/admin/servicos');
    const servicos = await response.json();
    const servico = servicos.find(s => s.id === servicoId);

    if (servico) {
      currentServicoId = servicoId;
      document.getElementById('modalTitle').textContent = 'Editar Serviço';
      document.getElementById('servNome').value = servico.nome;
      document.getElementById('servPreco').value = servico.preco;
      document.getElementById('servDescricao').value = servico.descricao || '';
      servicoModal.show();
    }
  } catch (error) {
    console.error('Erro:', error);
  }
}

// ==================== SALVAR SERVIÇO ====================
async function saveServico() {
  const nome = document.getElementById('servNome').value.trim();
  const preco = parseFloat(document.getElementById('servPreco').value);
  const descricao = document.getElementById('servDescricao').value.trim();

  if (!nome || isNaN(preco) || preco <= 0) {
    alert('Por favor, preencha corretamente nome e preço');
    return;
  }

  try {
    const url = currentServicoId
      ? `http://localhost:3000/api/admin/servicos/${currentServicoId}`
      : 'http://localhost:3000/api/admin/servicos';

    const method = currentServicoId ? 'PUT' : 'POST';

    const response = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nome,
        preco,
        descricao
      })
    });

    if (response.ok) {
      servicoModal.hide();
      loadServicos();
      alert('Serviço salvo com sucesso!');
    } else {
      alert('Erro ao salvar serviço');
    }
  } catch (error) {
    console.error('Erro:', error);
    alert('Erro ao processar solicitação');
  }
}

// ==================== DELETAR SERVIÇO ====================
function deleteServico(servicoId) {
  currentServicoId = servicoId;
  deleteModal.show();
}

async function confirmDelete() {
  try {
    const response = await fetch(`http://localhost:3000/api/admin/servicos/${currentServicoId}`, {
      method: 'DELETE'
    });

    if (response.ok) {
      deleteModal.hide();
      loadServicos();
      alert('Serviço removido com sucesso!');
    } else {
      alert('Erro ao remover serviço');
    }
  } catch (error) {
    console.error('Erro:', error);
    alert('Erro ao processar solicitação');
  }
}
