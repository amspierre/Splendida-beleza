let todosClientes = [];

// ==================== INICIALIZAÇÃO ====================
document.addEventListener('DOMContentLoaded', function() {
  loadClientes();
  document.getElementById('searchInput').addEventListener('keyup', filterClientes);
});

// ==================== CARREGAR CLIENTES ====================
async function loadClientes() {
  try {
    const response = await fetch('http://localhost:3000/api/admin/clientes');
    todosClientes = await response.json();
    renderClientes(todosClientes);
  } catch (error) {
    console.error('Erro ao carregar clientes:', error);
  }
}

// ==================== RENDERIZAR CLIENTES ====================
function renderClientes(clientes) {
  const tbody = document.getElementById('clientesTable');
  tbody.innerHTML = '';

  if (clientes.length === 0) {
    tbody.innerHTML = '<tr><td colspan="5" class="text-center text-muted">Nenhum cliente encontrado</td></tr>';
    return;
  }

  clientes.forEach(cliente => {
    const row = `
      <tr>
        <td>
          <span class="avatar">${cliente.nome.charAt(0).toUpperCase()}</span>
          ${cliente.nome}
        </td>
        <td>${cliente.whatsapp}</td>
        <td>${cliente.ultimaVisita}</td>
        <td>${cliente.ultimoServico}</td>
        <td>
          <span class="badge bg-secondary">${cliente.totalVisitas}</span>
        </td>
      </tr>
    `;
    tbody.innerHTML += row;
  });
}

// ==================== FILTRO DE BUSCA ====================
function filterClientes() {
  const searchTerm = document.getElementById('searchInput').value.toLowerCase();

  const clientesFiltrados = todosClientes.filter(cliente => {
    return (
      cliente.nome.toLowerCase().includes(searchTerm) ||
      cliente.whatsapp.toLowerCase().includes(searchTerm) ||
      cliente.ultimoServico.toLowerCase().includes(searchTerm)
    );
  });

  renderClientes(clientesFiltrados);
}
