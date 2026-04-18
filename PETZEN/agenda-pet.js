// Array para armazenar pets
let pets = [];
// Array para armazenar eventos
let events = [];

// ─── NAVEGAÇÃO ────────────────────────────────────────────────────────────────
// Seção para funções de navegação entre páginas

// Função para mostrar uma página específica
function showPage(id) {
  // Oculta todas as páginas
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  // Mostra a página selecionada
  document.getElementById('page-' + id).classList.add('active');

  // Atualiza botões de navegação
  document.querySelectorAll('.nav-btn').forEach((n, i) => {
    n.classList.toggle('active', ['agenda', 'novo', 'pets'][i] === id);
  });

  // Renderiza conteúdo específico da página
  if (id === 'agenda') renderEvents();
  if (id === 'pets') renderPetsGrid();
  if (id === 'novo') updatePetSelect();
}

// ─── TOAST ────────────────────────────────────────────────────────────────────
// Seção para funções de notificação

// Função para mostrar notificação de sucesso
function toast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2600);
}

// ─── UTILITÁRIOS ──────────────────────────────────────────────────────────────
// Seção para funções auxiliares

// Função para calcular idade do pet
function calcAge(nasc) {
  if (!nasc) return '';
  const b = new Date(nasc);
  const n = new Date();
  const y = n.getFullYear() - b.getFullYear();
  const m = n.getMonth() - b.getMonth();
  const totalM = y * 12 + m;
  if (totalM < 12) return totalM + ' meses';
  return y + (y === 1 ? ' ano' : ' anos');
}

// Função para formatar data
function fmtDate(d) {
  if (!d) return '';
  const [y, m, day] = d.split('-');
  return `${day}/${m}/${y}`;
}

// ─── PETS ─────────────────────────────────────────────────────────────────────
// Seção para funções de gerenciamento de pets

// Função para adicionar um novo pet
function addPet() {
  const nome = document.getElementById('pet-nome').value.trim();
  if (!nome) { alert('Informe o nome do pet.'); return; }

  const especie = document.getElementById('pet-especie').value;
  const raca    = document.getElementById('pet-raca').value.trim();
  const nasc    = document.getElementById('pet-nasc').value;

  pets.push({ id: Date.now(), nome, especie, raca, nasc });

  document.getElementById('pet-nome').value = '';
  document.getElementById('pet-raca').value = '';
  document.getElementById('pet-nasc').value = '';

  renderPetsGrid();
  updatePetSelect();
  toast('✅ ' + nome + ' adicionado(a)!');
}

// Função para deletar um pet
function deletePet(id) {
  if (!confirm('Remover este pet e todos seus eventos?')) return;
  pets   = pets.filter(p => p.id !== id);
  events = events.filter(e => e.petId !== id);
  renderPetsGrid();
  renderEvents();
  updatePetSelect();
}

// Função para renderizar grade de pets
function renderPetsGrid() {
  const el = document.getElementById('pets-grid');
  if (!pets.length) { el.innerHTML = ''; return; }

  el.innerHTML = pets.map(p => `
    <div class="pet-card">
      <button class="del-btn pet-card-del" onclick="deletePet(${p.id})">✕</button>
      <div class="pet-avatar">${p.especie}</div>
      <div class="pet-card-name">${p.nome}</div>
      <div class="pet-card-info">${p.raca || 'Raça não informada'}</div>
      ${p.nasc ? `<div class="pet-card-age">${calcAge(p.nasc)}</div>` : ''}
    </div>
  `).join('');
}

// Função para atualizar select de pets
function updatePetSelect() {
  const sel = document.getElementById('ev-pet');
  sel.innerHTML = '<option value="">Selecione o pet</option>' +
    pets.map(p => `<option value="${p.id}">${p.especie} ${p.nome}</option>`).join('');
}

// ─── EVENTOS ──────────────────────────────────────────────────────────────────
// Seção para funções de gerenciamento de eventos

// Função para adicionar um novo evento
function addEvent() {
  const petId = parseInt(document.getElementById('ev-pet').value);
  const tipo  = document.getElementById('ev-tipo').value;
  const desc  = document.getElementById('ev-desc').value.trim();
  const data  = document.getElementById('ev-data').value;
  const hora  = document.getElementById('ev-hora').value;
  const local = document.getElementById('ev-local').value.trim();
  const obs   = document.getElementById('ev-obs').value.trim();

  if (!petId) { alert('Selecione um pet.');       return; }
  if (!desc)  { alert('Informe uma descrição.');  return; }
  if (!data)  { alert('Informe a data.');         return; }

  events.push({ id: Date.now(), petId, tipo, desc, data, hora, local, obs });

  document.getElementById('ev-desc').value = '';
  document.getElementById('ev-data').value = '';
  document.getElementById('ev-hora').value = '';
  document.getElementById('ev-local').value = '';
  document.getElementById('ev-obs').value  = '';

  toast('✅ Evento salvo com sucesso!');
  showPage('agenda');
}

// Função para deletar um evento
function deleteEvent(id) {
  events = events.filter(e => e.id !== id);
  renderEvents();
}

// Constantes para ícones e labels de tipos
const typeIcon  = { consulta: '🏥', vacina: '💉', banho: '🛁', outro: '📌' };
const typeLabel = { consulta: 'Consulta', vacina: 'Vacina', banho: 'Banho e tosa', outro: 'Outro' };

// Função para renderizar eventos
function renderEvents() {
  const today    = new Date().toISOString().slice(0, 10);
  const sorted   = [...events].sort((a, b) => a.data.localeCompare(b.data));
  const upcoming = sorted.filter(e => e.data >= today);
  const past     = sorted.filter(e => e.data < today).reverse();

  const renderList = (list, emptyMsg) => {
    if (!list.length) return `
      <div class="empty-state">
        <span class="empty-icon">🐾</span>
        <p>${emptyMsg}</p>
      </div>`;

    return list.map(ev => {
      const pet     = pets.find(p => p.id === ev.petId);
      const petName = pet ? pet.especie + ' ' + pet.nome : 'Pet';

      return `
        <div class="event-card">
          <div class="type-dot ${ev.tipo}">${typeIcon[ev.tipo]}</div>
          <div class="event-body">
            <div class="event-title">${ev.desc}</div>
            <div class="event-meta">${petName}${ev.local ? ' · ' + ev.local : ''}</div>
            ${ev.obs ? `<div class="event-obs">${ev.obs}</div>` : ''}
          </div>
          <div class="event-right">
            <div class="event-date">${fmtDate(ev.data)}</div>
            <div class="event-time">${ev.hora || ''}</div>
            <span class="badge ${ev.tipo}">${typeLabel[ev.tipo]}</span>
          </div>
          <button class="del-btn" onclick="deleteEvent(${ev.id})">✕</button>
        </div>`;
    }).join('');
  };

  document.getElementById('upcoming-events').innerHTML = renderList(upcoming, 'Nenhum evento próximo.');
  document.getElementById('past-events').innerHTML     = renderList(past, 'Nenhum evento anterior.');
}

// ─── INIT ─────────────────────────────────────────────────────────────────────
// Inicialização: renderiza eventos na carga da página
renderEvents();
