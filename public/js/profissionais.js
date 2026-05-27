let todosServicos = [];
let currentProfissionalId = null;
let especialidades = [];
const profissionalModal = new bootstrap.Modal(document.getElementById('profissionalModal'));
const deleteModal = new bootstrap.Modal(document.getElementById('deleteModal'));

// ==================== INICIALIZAÇÃO ====================
document.addEventListener('DOMContentLoaded', function() {
  loadServicos();
  loadProfissionais();
});

// ==================== CARREGAR SERVIÇOS ====================
async function loadServicos() {
  try {
    const response = await fetch('http://localhost:3000/api/admin/servicos');
    todosServicos = await response.json();
  } catch (error) {
    console.error('Erro ao carregar serviços:', error);
  }
}

// ==================== CARREGAR PROFISSIONAIS ====================
async function loadProfissionais() {
  try {
    const response = await fetch('http://localhost:3000/api/admin/profissionais');
    const profissionais = await response.json();
    renderProfissionais(profissionais);
  } catch (error) {
    console.error('Erro ao carregar profissionais:', error);
  }
}

// ==================== RENDERIZAR PROFISSIONAIS ====================
function renderProfissionais(profissionais) {
  const container = document.getElementById('profissionaisContainer');
  container.innerHTML = '';

  profissionais.forEach(prof => {
    const especialidadesText = prof.especialidades?.join(', ') || 'Nenhuma';
    const card = `
      <div class="col-md-6 mb-4">
        <div class="card">
          <div class="card-body">
            <h5 class="card-title">
              <span class="avatar">${prof.nome.charAt(0).toUpperCase()}</span>
              ${prof.nome}
            </h5>
            <p class="card-text mb-2">
              <strong>Especialidades:</strong><br>
              ${especialidadesText}
            </p>
            <p class="card-text mb-3">
              <strong>Serviços:</strong> ${prof.servicos?.length || 0}
            </p>
            <div class="d-flex gap-2">
              <button class="btn btn-sm btn-outline-primary" onclick="editProfissional(${prof.id})">
                ✏️ Editar
              </button>
              <button class="btn btn-sm btn-outline-danger" onclick="deleteProfissional(${prof.id})">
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

// ==================== ADICIONAR PROFISSIONAL ====================
function openAddProfissionalModal() {
  currentProfissionalId = null;
  document.getElementById('modalTitle').textContent = 'Novo Profissional';
  document.getElementById('profNome').value = '';
  especialidades = [];
  document.getElementById('especialidadesContainer').innerHTML = '';
  loadServicoCheckboxes();
  profissionalModal.show();
}

// ==================== EDITAR PROFISSIONAL ====================
async function editProfissional(profId) {
  try {
    const response = await fetch('http://localhost:3000/api/admin/profissionais');
    const profissionais = await response.json();
    const prof = profissionais.find(p => p.id === profId);

    if (prof) {
      currentProfissionalId = profId;
      document.getElementById('modalTitle').textContent = 'Editar Profissional';
      document.getElementById('profNome').value = prof.nome;
      especialidades = prof.especialidades || [];
      
      // Renderizar especialidades
      const eContainer = document.getElementById('especialidadesContainer');
      eContainer.innerHTML = '';
      especialidades.forEach((esp, idx) => {
        eContainer.innerHTML += `
          <div class="input-group mb-2">
            <input type="text" class="form-control" value="${esp}" onchange="atualizarEspecialidadeArray(${idx}, this.value)">
            <button class="btn btn-outline-danger" type="button" onclick="removerEspecialidadeField(${idx})">X</button>
          </div>
        `;
      });

      loadServicoCheckboxes(prof.servicos || []);
      profissionalModal.show();
    }
  } catch (error) {
    console.error('Erro:', error);
  }
}

// ==================== CARREGAR CHECKBOXES DE SERVIÇOS ====================
function loadServicoCheckboxes(servicosSelecionados = []) {
  const container = document.getElementById('servicosContainer');
  container.innerHTML = '';

  todosServicos.forEach(servico => {
    const isChecked = servicosSelecionados.includes(servico.id) ? 'checked' : '';
    const checkbox = `
      <div class="form-check">
        <input class="form-check-input" type="checkbox" value="${servico.id}" id="servico${servico.id}" ${isChecked}>
        <label class="form-check-label" for="servico${servico.id}">
          ${servico.nome} - R$ ${servico.preco.toFixed(2)}
        </label>
      </div>
    `;
    container.innerHTML += checkbox;
  });
}

// ==================== GERENCIAR ESPECIALIDADES ====================
function addEspecialidadeField() {
  especialidades.push('');
  const container = document.getElementById('especialidadesContainer');
  const idx = especialidades.length - 1;
  const field = `
    <div class="input-group mb-2">
      <input type="text" class="form-control" placeholder="Digite a especialidade" onchange="atualizarEspecialidadeArray(${idx}, this.value)">
      <button class="btn btn-outline-danger" type="button" onclick="removerEspecialidadeField(${idx})">X</button>
    </div>
  `;
  container.innerHTML += field;
}

function atualizarEspecialidadeArray(idx, valor) {
  especialidades[idx] = valor;
}

function removerEspecialidadeField(idx) {
  especialidades.splice(idx, 1);
  
  const container = document.getElementById('especialidadesContainer');
  container.innerHTML = '';
  especialidades.forEach((esp, i) => {
    container.innerHTML += `
      <div class="input-group mb-2">
        <input type="text" class="form-control" value="${esp}" onchange="atualizarEspecialidadeArray(${i}, this.value)">
        <button class="btn btn-outline-danger" type="button" onclick="removerEspecialidadeField(${i})">X</button>
      </div>
    `;
  });
}

// ==================== SALVAR PROFISSIONAL ====================
async function saveProfissional() {
  const nome = document.getElementById('profNome').value.trim();
  const especialidadesValidas = especialidades.filter(e => e.trim() !== '');

  if (!nome) {
    alert('Por favor, preencha o nome');
    return;
  }

  // Coletar serviços selecionados
  const servicos = [];
  document.querySelectorAll('#servicosContainer .form-check-input:checked').forEach(checkbox => {
    servicos.push(parseInt(checkbox.value));
  });

  try {
    const url = currentProfissionalId
      ? `http://localhost:3000/api/admin/profissionais/${currentProfissionalId}`
      : 'http://localhost:3000/api/admin/profissionais';

    const method = currentProfissionalId ? 'PUT' : 'POST';

    const response = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nome,
        especialidades: especialidadesValidas,
        servicos
      })
    });

    if (response.ok) {
      profissionalModal.hide();
      loadProfissionais();
      alert('Profissional salvo com sucesso!');
    } else {
      alert('Erro ao salvar profissional');
    }
  } catch (error) {
    console.error('Erro:', error);
    alert('Erro ao processar solicitação');
  }
}

// ==================== DELETAR PROFISSIONAL ====================
function deleteProfissional(profId) {
  currentProfissionalId = profId;
  deleteModal.show();
}

async function confirmDelete() {
  try {
    const response = await fetch(`http://localhost:3000/api/admin/profissionais/${currentProfissionalId}`, {
      method: 'DELETE'
    });

    if (response.ok) {
      deleteModal.hide();
      loadProfissionais();
      alert('Profissional removido com sucesso!');
    } else {
      alert('Erro ao remover profissional');
    }
  } catch (error) {
    console.error('Erro:', error);
    alert('Erro ao processar solicitação');
  }
}
