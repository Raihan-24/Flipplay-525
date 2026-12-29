const state = { page: 1, lastPage: 1, items: {}, editingId: null };

function guardCreator() {
  if (!isLoggedIn()) {
    window.location.replace('login.html?denied=login');
    return false;
  }
  if (getRole() !== 'creator') {
    window.location.replace('login.html?denied=role');
    return false;
  }
  return true;
}

async function loadList(page = 1) {
  const listEl = document.querySelector('#studio-list');
  const statusEl = document.querySelector('#status-message');

  statusEl.textContent = 'Memuat konten...';
  listEl.innerHTML = '';

  try {
    const result = await apiFetch(`/creator/media?page=${page}`);
    if (result.data.length === 0 && page > 1) {
      return loadList(Math.max(1, result.meta.last_page));
    }

    state.page = result.meta.current_page;
    state.lastPage = result.meta.last_page;
    state.items = Object.fromEntries(result.data.map(item => [item.id, item]));

    statusEl.textContent = result.data.length === 0 ? 'Belum ada konten. Tambahkan konten pertama dari form di atas.' : '';
    listEl.innerHTML = result.data.map(media => `
      <div class="row-card">
        <div class="thumb" style="--h:${coverHue(media.title)}">${coverHtml(media)}</div>
        <div class="row-info">
          <h3>${escapeHtml(media.title)}</h3>
          <p>${escapeHtml(TYPE_LABELS[media.type] ?? media.type)} &middot; ${escapeHtml(media.genre)} &middot; ${escapeHtml(media.year)}</p>
        </div>
        <div class="row-actions">
          <button type="button" class="pill-btn edit-btn" data-id="${media.id}">Ubah</button>
          <button type="button" class="pill-btn danger delete-btn" data-id="${media.id}">Hapus</button>
        </div>
      </div>
    `).join('');

    renderPagination(document.querySelector('#pagination'), result.meta, loadList);
  } catch (error) {
    if (error.status === 401) return;
    document.querySelector('#pagination').innerHTML = '';
    if (error.status === 403) {
      statusEl.textContent = 'Akses ditolak. Akun ini tidak punya hak akses Creator Studio.';
    } else {
      statusEl.textContent = `Gagal memuat konten: ${friendlyMessage(error)}`;
    }
  }
}

function showUploadResult(media) {
  const box = document.querySelector('#upload-result');
  if (media.thumbnail_url) {
    box.innerHTML = `
      <img src="${escapeHtml(media.thumbnail_url)}" alt="Cover ${escapeHtml(media.title)}">
      <div>
        <strong>${escapeHtml(media.title)}</strong>
        <p>File tersimpan. Buka lewat URL dari API:</p>
        <a href="${escapeHtml(media.thumbnail_url)}" target="_blank" rel="noopener">${escapeHtml(media.thumbnail_url)}</a>
      </div>`;
  } else {
    box.innerHTML = `<div><strong>${escapeHtml(media.title)}</strong><p>Konten tersimpan tanpa file cover.</p></div>`;
  }
  box.classList.remove('hidden');
}

function resetForm() {
  const form = document.querySelector('#media-form');
  form.reset();
  clearFieldErrors(form);
  state.editingId = null;
  document.querySelector('#form-title').textContent = 'Tambah konten';
  document.querySelector('#submit-btn').textContent = 'Simpan konten';
  document.querySelector('#cancel-btn').classList.add('hidden');
  document.querySelector('#file-preview').classList.add('hidden');
}

async function submitMedia(event) {
  event.preventDefault();

  const form = event.target;
  const submitBtn = document.querySelector('#submit-btn');
  const isEditing = state.editingId !== null;

  setLoading(submitBtn, true, 'Menyimpan...');
  clearFieldErrors(form);
  clearNotice();

  try {
    const formData = new FormData(form);
    if (!form.elements.thumbnail.files.length) formData.delete('thumbnail');

    let endpoint = '/creator/media';
    if (isEditing) {
      formData.append('_method', 'PATCH');
      endpoint += `/${state.editingId}`;
    }

    const result = await apiFetch(endpoint, { method: 'POST', body: formData });

    setLoading(submitBtn, false);
    resetForm();
    showNotice(isEditing ? 'Konten berhasil diperbarui.' : 'Konten berhasil ditambahkan.', 'success');
    showUploadResult(result.data);
    loadList(isEditing ? state.page : state.lastPage + 1);
  } catch (error) {
    setLoading(submitBtn, false);
    if (error.status === 422) {
      showFieldErrors(form, error.body.errors);
      showNotice('Data belum valid. Periksa kolom yang ditandai.', 'error');
    } else if (error.status === 403) {
      showNotice('Akses ditolak. Akun ini bukan creator.', 'error');
    } else if (error.status !== 401) {
      showNotice(`Gagal menyimpan: ${friendlyMessage(error)}`, 'error');
    }
  }
}

function startEdit(id) {
  const media = state.items[id];
  if (!media) return;

  const form = document.querySelector('#media-form');
  clearFieldErrors(form);
  clearNotice();
  state.editingId = media.id;

  form.elements.title.value = media.title ?? '';
  form.elements.type.value = media.type ?? '';
  form.elements.genre.value = media.genre ?? '';
  form.elements.year.value = media.year ?? '';
  form.elements.total_units.value = media.total_units ?? '';
  form.elements.score.value = media.score ?? '';
  form.elements.thumbnail.value = '';

  document.querySelector('#form-title').textContent = `Ubah konten: ${media.title}`;
  document.querySelector('#submit-btn').textContent = 'Simpan perubahan';
  document.querySelector('#cancel-btn').classList.remove('hidden');
  document.querySelector('#file-preview').classList.add('hidden');
  form.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

async function deleteMedia(button) {
  const media = state.items[button.dataset.id];
  if (!confirm(`Hapus "${media?.title ?? 'konten ini'}"? Tindakan ini tidak bisa dibatalkan.`)) return;

  clearNotice();
  button.disabled = true;
  button.textContent = 'Menghapus...';

  try {
    await apiFetch(`/creator/media/${button.dataset.id}`, { method: 'DELETE' });
    if (state.editingId === Number(button.dataset.id)) resetForm();
    showNotice('Konten berhasil dihapus.', 'success');
    loadList(state.page);
  } catch (error) {
    button.disabled = false;
    button.textContent = 'Hapus';
    if (error.status === 403) {
      showNotice('Akses ditolak. Akun ini bukan creator.', 'error');
    } else if (error.status === 404) {
      showNotice('Konten tidak ditemukan, mungkin sudah dihapus.', 'error');
      loadList(state.page);
    } else if (error.status !== 401) {
      showNotice(`Gagal menghapus: ${friendlyMessage(error)}`, 'error');
    }
  }
}

function previewFile(event) {
  const file = event.target.files[0];
  const preview = document.querySelector('#file-preview');
  if (!file) {
    preview.classList.add('hidden');
    return;
  }
  preview.src = URL.createObjectURL(file);
  preview.classList.remove('hidden');
}

function init() {
  renderNavigation();
  document.querySelector('#studio-content').classList.remove('hidden');

  document.querySelector('#media-form').addEventListener('submit', submitMedia);
  document.querySelector('#cancel-btn').addEventListener('click', resetForm);
  document.querySelector('#thumbnail').addEventListener('change', previewFile);
  document.querySelector('#studio-list').addEventListener('click', (event) => {
    const editBtn = event.target.closest('.edit-btn');
    const deleteBtn = event.target.closest('.delete-btn');
    if (editBtn) startEdit(editBtn.dataset.id);
    if (deleteBtn) deleteMedia(deleteBtn);
  });

  loadList();
}

if (guardCreator()) init();
