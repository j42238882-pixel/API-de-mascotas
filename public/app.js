// ===== PetAPI - Interactive Frontend =====

const API_BASE = window.location.origin;

// ===== DOM Elements =====
const statusBadge = document.getElementById('statusBadge');
const statusText = document.querySelector('.status-text');
const navbar = document.getElementById('navbar');
const hamburger = document.getElementById('hamburger');
const navLinks = document.getElementById('navLinks');
const responseBody = document.getElementById('responseBody');
const responseStatus = document.getElementById('responseStatus');
const responseTime = document.getElementById('responseTime');
const petsTableBody = document.getElementById('petsTableBody');
const petsCount = document.getElementById('petsCount');
const statMascotas = document.getElementById('statMascotas');
const toastContainer = document.getElementById('toastContainer');

// ===== Initialize =====
document.addEventListener('DOMContentLoaded', () => {
  checkAPIStatus();
  loadPetsTable();
  initScrollAnimations();
  initNavbar();
  initPlayground();
  initSmoothScroll();
  initParallaxCode();
});

// ===== API Status Check =====
async function checkAPIStatus() {
  try {
    const res = await fetch(`${API_BASE}/api/status`);
    const data = await res.json();
    if (data.status === 'success') {
      statusBadge.className = 'status-badge online';
      statusText.textContent = 'API Online';
    }
  } catch {
    statusBadge.className = 'status-badge offline';
    statusText.textContent = 'Offline';
  }
}

// ===== Navbar =====
function initNavbar() {
  // Scroll effect
  let lastScroll = 0;
  window.addEventListener('scroll', () => {
    const currentScroll = window.scrollY;
    navbar.classList.toggle('scrolled', currentScroll > 50);
    lastScroll = currentScroll;

    // Update active nav link
    updateActiveNavLink();
  });

  // Hamburger menu
  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('active');
    navLinks.classList.toggle('open');
  });

  // Close menu on link click
  document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('active');
      navLinks.classList.remove('open');
    });
  });
}

function updateActiveNavLink() {
  const sections = document.querySelectorAll('section[id]');
  const scrollPos = window.scrollY + 150;

  sections.forEach(section => {
    const top = section.offsetTop;
    const height = section.offsetHeight;
    const id = section.getAttribute('id');
    const link = document.querySelector(`.nav-link[href="#${id}"]`);

    if (link) {
      if (scrollPos >= top && scrollPos < top + height) {
        document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
        link.classList.add('active');
      }
    }
  });
}

// ===== Smooth Scroll =====
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      e.preventDefault();
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });
}

// ===== Scroll Reveal Animations =====
function initScrollAnimations() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, index) => {
      if (entry.isIntersecting) {
        // Stagger the animations
        setTimeout(() => {
          entry.target.classList.add('visible');
        }, index * 80);
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  });

  document.querySelectorAll('[data-animate]').forEach(el => {
    observer.observe(el);
  });
}

// ===== Playground =====
function initPlayground() {
  // Tab switching
  document.querySelectorAll('.playground-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      const tabName = tab.dataset.tab;

      // Update active tab
      document.querySelectorAll('.playground-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');

      // Show corresponding panel
      document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
      document.getElementById(`panel${capitalize(tabName)}`).classList.add('active');
    });
  });

  // GET button
  document.getElementById('btnGetMascotas').addEventListener('click', handleGet);

  // POST form
  document.getElementById('formPost').addEventListener('submit', handlePost);

  // DELETE button
  document.getElementById('btnDeleteMascota').addEventListener('click', handleDelete);

  // Refresh table
  document.getElementById('btnRefreshTable').addEventListener('click', () => {
    loadPetsTable();
    showToast('Tabla actualizada', 'info');
  });
}

// ===== API Handlers =====
async function handleGet() {
  const btn = document.getElementById('btnGetMascotas');
  btn.disabled = true;
  btn.innerHTML = '<span class="spinner"></span> Cargando...';

  const startTime = performance.now();
  try {
    const res = await fetch(`${API_BASE}/api/mascotas`);
    const data = await res.json();
    const elapsed = Math.round(performance.now() - startTime);

    showResponse(data, res.status, elapsed);
    showToast('Mascotas obtenidas correctamente', 'success');
    loadPetsTable();
  } catch (err) {
    showResponse({ error: err.message }, 500, 0);
    showToast('Error al conectar con la API', 'error');
  } finally {
    btn.disabled = false;
    btn.innerHTML = '<span class="btn-icon">🚀</span> Enviar Petición';
  }
}

async function handlePost(e) {
  e.preventDefault();

  const nombre = document.getElementById('inputNombre').value.trim();
  const especie = document.getElementById('inputEspecie').value.trim();
  const edad = document.getElementById('inputEdad').value;
  const dueño = document.getElementById('inputDueno').value.trim();

  if (!nombre || !especie || !edad || !dueño) {
    showToast('Todos los campos son obligatorios', 'error');
    return;
  }

  const btn = document.getElementById('btnPostMascota');
  btn.disabled = true;
  btn.innerHTML = '<span class="spinner"></span> Registrando...';

  const startTime = performance.now();
  try {
    const res = await fetch(`${API_BASE}/api/mascotas`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nombre,
        especie,
        edad: parseInt(edad),
        dueno: dueño
      })
    });
    const data = await res.json();
    const elapsed = Math.round(performance.now() - startTime);

    showResponse(data, res.status, elapsed);

    if (res.status === 201) {
      showToast(`🎉 ${nombre} registrado exitosamente`, 'success');
      document.getElementById('formPost').reset();
      loadPetsTable();
    } else {
      showToast(data.message || 'Error al registrar', 'error');
    }
  } catch (err) {
    showResponse({ error: err.message }, 500, 0);
    showToast('Error al conectar con la API', 'error');
  } finally {
    btn.disabled = false;
    btn.innerHTML = '<span class="btn-icon">➕</span> Registrar Mascota';
  }
}

async function handleDelete() {
  const id = document.getElementById('inputDeleteId').value.trim();

  if (!id) {
    showToast('Ingresa un ID de mascota', 'error');
    return;
  }

  const btn = document.getElementById('btnDeleteMascota');
  btn.disabled = true;
  btn.innerHTML = '<span class="spinner"></span> Eliminando...';

  const startTime = performance.now();
  try {
    const res = await fetch(`${API_BASE}/api/mascotas/${id}`, {
      method: 'DELETE'
    });
    const data = await res.json();
    const elapsed = Math.round(performance.now() - startTime);

    showResponse(data, res.status, elapsed);

    if (res.status === 200) {
      showToast(`Mascota eliminada correctamente`, 'success');
      document.getElementById('inputDeleteId').value = '';
      loadPetsTable();
    } else {
      showToast(data.message || 'Mascota no encontrada', 'error');
    }
  } catch (err) {
    showResponse({ error: err.message }, 500, 0);
    showToast('Error al conectar con la API', 'error');
  } finally {
    btn.disabled = false;
    btn.innerHTML = '<span class="btn-icon">🗑️</span> Eliminar Mascota';
  }
}

// ===== Show Response =====
function showResponse(data, status, time) {
  // Syntax highlight JSON
  const jsonStr = JSON.stringify(data, null, 2);
  const highlighted = syntaxHighlight(jsonStr);

  responseBody.innerHTML = `<code>${highlighted}</code>`;

  // Status badge
  responseStatus.textContent = `${status}`;
  responseStatus.className = `response-status ${status >= 200 && status < 300 ? 'success' : 'error'}`;

  // Time
  responseTime.textContent = `${time}ms`;

  // Animate
  responseBody.style.animation = 'none';
  responseBody.offsetHeight; // trigger reflow
  responseBody.style.animation = 'fadeIn 0.4s ease';
}

function syntaxHighlight(json) {
  return json.replace(/("(\\u[\da-fA-F]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+-]?\d+)?)/g, (match) => {
    let cls = 'json-number';
    if (/^"/.test(match)) {
      if (/:$/.test(match)) {
        cls = 'json-key';
        match = match.replace(/:$/, '');
        return `<span class="${cls}">${match}</span>:`;
      } else {
        cls = 'json-string';
      }
    }
    return `<span class="${cls}">${match}</span>`;
  });
}

// ===== Pets Table =====
async function loadPetsTable() {
  try {
    const res = await fetch(`${API_BASE}/api/mascotas`);
    const data = await res.json();
    const pets = data.data || [];

    // Update counts
    petsCount.textContent = pets.length;
    statMascotas.textContent = pets.length;

    if (pets.length === 0) {
      petsTableBody.innerHTML = `
        <tr class="empty-row">
          <td colspan="6">
            <div class="empty-state">
              <span class="empty-icon">🐾</span>
              <p>No hay mascotas registradas. ¡Agrega una!</p>
            </div>
          </td>
        </tr>
      `;
      return;
    }

    const speciesEmoji = {
      'perro': '🐕',
      'gato': '🐈',
      'ave': '🐦',
      'loro': '🦜',
      'pez': '🐟',
      'hamster': '🐹',
      'conejo': '🐇',
      'tortuga': '🐢',
      'serpiente': '🐍',
    };

    petsTableBody.innerHTML = pets.map((pet, i) => {
      const emoji = speciesEmoji[pet.especie?.toLowerCase()] || '🐾';
      return `
        <tr style="animation: fadeInUp 0.4s ease both; animation-delay: ${i * 0.05}s;">
          <td class="id-cell" title="${pet.id}">${pet.id}</td>
          <td><strong>${escapeHtml(pet.nombre)}</strong></td>
          <td><span class="species-badge">${emoji} ${escapeHtml(pet.especie)}</span></td>
          <td>${pet.edad} ${pet.edad === 1 ? 'año' : 'años'}</td>
          <td>${escapeHtml(pet.dueno)}</td>
          <td>
            <button class="delete-btn" onclick="deletePetFromTable('${pet.id}', '${escapeHtml(pet.nombre)}')">
              🗑️ Eliminar
            </button>
          </td>
        </tr>
      `;
    }).join('');
  } catch {
    petsTableBody.innerHTML = `
      <tr class="empty-row">
        <td colspan="6">
          <div class="empty-state">
            <span class="empty-icon">⚠️</span>
            <p>Error al cargar las mascotas</p>
          </div>
        </td>
      </tr>
    `;
  }
}

// Delete from table button
async function deletePetFromTable(id, name) {
  try {
    const res = await fetch(`${API_BASE}/api/mascotas/${id}`, { method: 'DELETE' });
    const data = await res.json();

    if (res.status === 200) {
      showToast(`${name} eliminado correctamente`, 'success');
      showResponse(data, res.status, 0);
      loadPetsTable();
    } else {
      showToast(data.message || 'Error al eliminar', 'error');
    }
  } catch {
    showToast('Error al conectar con la API', 'error');
  }
}

// Make it globally accessible
window.deletePetFromTable = deletePetFromTable;

// ===== Toast Notifications =====
function showToast(message, type = 'info') {
  const icons = {
    success: '✅',
    error: '❌',
    info: 'ℹ️'
  };

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `
    <span>${icons[type] || 'ℹ️'}</span>
    <span>${message}</span>
  `;

  toastContainer.appendChild(toast);

  // Auto remove
  setTimeout(() => {
    toast.classList.add('removing');
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

// ===== Hero Code Parallax =====
function initParallaxCode() {
  const codeWindow = document.querySelector('.code-window');
  if (!codeWindow) return;

  document.addEventListener('mousemove', (e) => {
    const xPercent = (e.clientX / window.innerWidth - 0.5) * 2;
    const yPercent = (e.clientY / window.innerHeight - 0.5) * 2;

    codeWindow.style.transform = `perspective(1000px) rotateY(${xPercent * 2}deg) rotateX(${-yPercent * 2}deg)`;
  });
}

// ===== Utilities =====
function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function escapeHtml(str) {
  if (!str) return '';
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}
