// ==================== INICIALIZAÇÃO ====================
document.addEventListener('DOMContentLoaded', function() {
  loadDashboard();
});

// ==================== CARREGAR DASHBOARD ====================
async function loadDashboard() {
  try {
    // Carregar métricas
    const dashResponse = await fetch('http://localhost:3000/api/admin/dashboard');
    const dashboard = await dashResponse.json();

    document.getElementById('metricAgendamentos').textContent = dashboard.agendamentosHoje;
    document.getElementById('metricClientes').textContent = dashboard.totalClientes;
    document.getElementById('metricAtendimento').textContent = dashboard.emAtendimento;
    document.getElementById('metricReceita').textContent = dashboard.receitaMensal;

    // Carregar próximos agendamentos
    const agenResponse = await fetch('http://localhost:3000/api/admin/agendamentos');
    const agendamentos = await agenResponse.json();

    const tbody = document.getElementById('proximosAgendamentos');
    tbody.innerHTML = '';

    agendamentos.slice(0, 5).forEach(agendamento => {
      const statusClass = `badge-${agendamento.status}`;
      const row = `
        <tr>
          <td>${agendamento.clienteNome || 'N/A'}</td>
          <td>${agendamento.servicoNome || 'N/A'}</td>
          <td>${agendamento.horario}</td>
          <td>${agendamento.profissionalNome || 'N/A'}</td>
          <td>R$ ${agendamento.preco?.toFixed(2) || '0.00'}</td>
          <td><span class="badge ${statusClass}">${agendamento.status}</span></td>
        </tr>
      `;
      tbody.innerHTML += row;
    });

    // Carregar clientes recentes
    const clientsResponse = await fetch('http://localhost:3000/api/admin/clientes');
    const clientes = await clientsResponse.json();

    const clientesDiv = document.getElementById('clientesRecentes');
    clientesDiv.innerHTML = '';

    clientes.slice(0, 5).forEach(cliente => {
      const card = `
        <div class="card mb-2">
          <div class="card-body p-2">
            <h6 class="card-title mb-1">
              <span class="avatar">${cliente.nome.charAt(0).toUpperCase()}</span>
              ${cliente.nome}
            </h6>
            <small class="text-muted d-block">Total de visitas: ${cliente.totalVisitas}</small>
            <small class="text-muted d-block">${cliente.ultimoServico}</small>
          </div>
        </div>
      `;
      clientesDiv.innerHTML += card;
    });

  } catch (error) {
    console.error('Erro ao carregar dashboard:', error);
  }
}
