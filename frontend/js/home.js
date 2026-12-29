const state = { page: 1, search: '', type: '' };

async function loadMedia(page = 1) {
  const listEl = document.querySelector('#media-list');
  const statusEl = document.querySelector('#status-message');

  statusEl.textContent = 'Memuat konten...';
  listEl.innerHTML = '';

  const params = new URLSearchParams({ page });
  if (state.search) params.set('search', state.search);
  if (state.type) params.set('type', state.type);

  try {
    const result = await apiFetch(`/media?${params}`);
    if (result.data.length === 0 && page > 1) {
      return loadMedia(Math.max(1, result.meta.last_page));
    }

    state.page = result.meta.current_page;
    statusEl.textContent = result.data.length === 0 ? 'Tidak ada konten yang cocok dengan pencarian.' : '';

    const canCollect = isLoggedIn();
    listEl.innerHTML = result.data.map(media => `
      <article class="media-card" style="--h:${coverHue(media.title)}">
        <div class="cover">${coverHtml(media)}</div>
        <div class="media-info">
          <span class="tag">${escapeHtml(TYPE_LABELS[media.type] ?? media.type)}</span>
          <h3>${escapeHtml(media.title)}</h3>
          <p>${escapeHtml(media.genre)} &middot; ${escapeHtml(media.year)}</p>
          <p class="meta">${media.score !== null ? `Skor ${escapeHtml(media.score)} &middot; ` : ''}${escapeHtml(media.total_units)} ${escapeHtml(media.unit_name ?? '')}</p>
        </div>
        ${canCollect ? `<button type="button" class="pill-btn collect-btn" data-id="${media.id}">Simpan</button>` : ''}
      </article>
    `).join('');

    renderPagination(document.querySelector('#pagination'), result.meta, loadMedia);
  } catch (error) {
    if (error.status === 401) return;
    statusEl.textContent = `Gagal memuat konten: ${friendlyMessage(error)}`;
    document.querySelector('#pagination').innerHTML = '';
  }
}

async function addToCollection(button) {
  clearNotice();
  button.disabled = true;
  button.textContent = 'Menyimpan...';

  try {
    await apiFetch(`/users/${getUserId()}/collection`, {
      method: 'POST',
      body: JSON.stringify({ media_id: Number(button.dataset.id) }),
    });
    showNotice('Konten ditambahkan ke koleksi Anda.', 'success');
    button.textContent = 'Tersimpan';
  } catch (error) {
    button.disabled = false;
    button.textContent = 'Simpan';
    if (error.status === 409) {
      showNotice('Konten ini sudah ada di koleksi Anda.', 'error');
    } else if (error.status === 403) {
      showNotice('Akses ditolak. Koleksi hanya bisa diubah oleh pemiliknya.', 'error');
    } else if (error.status !== 401) {
      showNotice(`Gagal menyimpan: ${friendlyMessage(error)}`, 'error');
    }
  }
}

document.querySelector('#filter-form').addEventListener('submit', (event) => {
  event.preventDefault();
  state.search = document.querySelector('#search').value.trim();
  state.type = document.querySelector('#type').value;
  loadMedia(1);
});

document.querySelector('#media-list').addEventListener('click', (event) => {
  const btn = event.target.closest('.collect-btn');
  if (btn) addToCollection(btn);
});

renderNavigation();
loadMedia();
