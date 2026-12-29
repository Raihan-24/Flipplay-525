const API_BASE_URL = APP_CONFIG.API_BASE_URL;

const TYPE_LABELS = { anime: 'Anime', drama: 'Drama', manga: 'Manga', light_novel: 'Light novel' };

async function apiFetch(endpoint, options = {}) {
  const { skipExpiredHandler, ...fetchOptions } = options;
  const token = getToken();

  const headers = {
    Accept: 'application/json',
    ...fetchOptions.headers,
  };
  if (!(fetchOptions.body instanceof FormData) && fetchOptions.body) {
    headers['Content-Type'] = 'application/json';
  }
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...fetchOptions,
    headers,
  });

  const isAuthRequest = endpoint === '/auth/login' || endpoint === '/auth/register';
  if (response.status === 401 && !isAuthRequest) {
    if (!skipExpiredHandler) handleExpiredSession();
    const error = new Error('Sesi berakhir. Silakan masuk lagi.');
    error.status = 401;
    throw error;
  }

  if (!response.ok) {
    const errorBody = await response.json().catch(() => null);
    const error = new Error(errorBody?.message || 'Terjadi kesalahan pada server');
    error.status = response.status;
    error.body = errorBody;
    throw error;
  }

  if (response.status === 204) return null;
  const text = await response.text();
  return text ? JSON.parse(text) : null;
}

function getToken() { return localStorage.getItem('token'); }
function getRole() { return localStorage.getItem('userRole'); }
function getUserId() { return localStorage.getItem('userId'); }
function getUserName() { return localStorage.getItem('userName'); }
function isLoggedIn() { return !!getToken(); }

function saveSession(result) {
  localStorage.setItem('token', result.token);
  localStorage.setItem('userRole', result.user.role);
  localStorage.setItem('userId', result.user.id);
  localStorage.setItem('userName', result.user.name);
}

function clearSession() {
  ['token', 'userRole', 'userId', 'userName'].forEach(key => localStorage.removeItem(key));
}

function handleExpiredSession() {
  clearSession();
  window.location.href = 'login.html?expired=1';
}

async function logout() {
  const btn = document.querySelector('#logout-btn');
  if (btn) { btn.disabled = true; btn.textContent = 'Keluar...'; }
  try {
    await apiFetch('/auth/logout', { method: 'POST', skipExpiredHandler: true });
  } catch (error) {
  } finally {
    clearSession();
    window.location.href = 'login.html?loggedout=1';
  }
}

function renderNavigation() {
  const loggedIn = isLoggedIn();
  const isCreator = loggedIn && getRole() === 'creator';

  document.querySelector('#creator-studio-menu')?.classList.toggle('hidden', !isCreator);
  document.querySelector('#nav-login')?.classList.toggle('hidden', loggedIn);
  document.querySelector('#nav-register')?.classList.toggle('hidden', loggedIn);
  document.querySelector('#logout-btn')?.classList.toggle('hidden', !loggedIn);

  const userEl = document.querySelector('#nav-user');
  if (userEl) {
    userEl.classList.toggle('hidden', !loggedIn);
    userEl.textContent = loggedIn ? `${getUserName()} (${getRole()})` : '';
  }

  document.querySelector('#logout-btn')?.addEventListener('click', logout);
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text ?? '';
  return div.innerHTML;
}

function showNotice(message, type = 'error') {
  const el = document.querySelector('#notice');
  el.textContent = message;
  el.className = `notice ${type}`;
}

function clearNotice() {
  const el = document.querySelector('#notice');
  el.textContent = '';
  el.className = 'notice hidden';
}

function friendlyMessage(error) {
  if (error instanceof TypeError) {
    return 'Tidak bisa terhubung ke server. Pastikan backend berjalan dan CORS sudah benar.';
  }
  return error.message;
}

function showFieldErrors(form, errors) {
  const unmatched = [];
  Object.entries(errors).forEach(([field, messages]) => {
    const errorEl = form.querySelector(`#error-${field}`);
    if (errorEl) {
      errorEl.textContent = messages[0];
    } else {
      unmatched.push(messages[0]);
    }
  });
  const otherEl = form.querySelector('#error-other');
  if (otherEl) otherEl.textContent = unmatched.join(' ');
}

function clearFieldErrors(form) {
  form.querySelectorAll('.error').forEach(el => el.textContent = '');
}

function setLoading(button, isLoading, loadingText) {
  if (isLoading) {
    button.dataset.label = button.textContent;
    button.textContent = loadingText;
    button.disabled = true;
  } else {
    button.textContent = button.dataset.label || button.textContent;
    button.disabled = false;
  }
}

function coverHue(title) {
  let hash = 0;
  for (const char of String(title ?? '')) hash = (hash * 31 + char.charCodeAt(0)) % 360;
  return (hash * 47) % 360;
}

function coverHtml(media) {
  const initial = escapeHtml((media.title || '?').charAt(0).toUpperCase());
  if (media.thumbnail_url) {
    return `<img src="${escapeHtml(media.thumbnail_url)}" alt="Cover ${escapeHtml(media.title)}" loading="lazy">`;
  }
  return `<span class="initial">${initial}</span>`;
}

function renderPagination(container, meta, onPage) {
  container.innerHTML = '';
  if (!meta) return;

  if (meta.current_page > 1) {
    const prev = document.createElement('button');
    prev.textContent = 'Sebelumnya';
    prev.addEventListener('click', () => onPage(meta.current_page - 1));
    container.appendChild(prev);
  }
  if (meta.current_page < meta.last_page) {
    const next = document.createElement('button');
    next.textContent = 'Berikutnya';
    next.addEventListener('click', () => onPage(meta.current_page + 1));
    container.appendChild(next);
  }
}

function pageParam(name) {
  return new URLSearchParams(window.location.search).get(name);
}
