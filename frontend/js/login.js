const messages = {
  expired: ['Sesi berakhir atau token tidak valid. Silakan masuk lagi.', 'error'],
  loggedout: ['Anda sudah keluar.', 'success'],
  registered: ['Registrasi berhasil. Silakan masuk dengan akun baru Anda.', 'success'],
  login: ['Silakan masuk untuk membuka Creator Studio.', 'error'],
  role: ['Creator Studio hanya untuk akun creator. Silakan masuk dengan akun creator.', 'error'],
};

async function login(event) {
  event.preventDefault();

  const form = event.target;
  const submitBtn = form.querySelector('button[type="submit"]');

  setLoading(submitBtn, true, 'Memproses...');
  clearFieldErrors(form);
  clearNotice();

  try {
    const result = await apiFetch('/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        email: form.elements.email.value.trim(),
        password: form.elements.password.value,
      }),
    });

    saveSession(result);
    window.location.href = 'index.html';
  } catch (error) {
    setLoading(submitBtn, false);
    if (error.status === 422) {
      showFieldErrors(form, error.body.errors);
    } else if (error.status === 401) {
      form.querySelector('#error-other').textContent = error.message || 'Email atau password salah.';
    } else {
      showNotice(`Gagal masuk: ${friendlyMessage(error)}`, 'error');
    }
  }
}

document.querySelector('#login-form').addEventListener('submit', login);

renderNavigation();

const reason = ['expired', 'loggedout', 'registered'].find(key => pageParam(key))
  ?? (pageParam('denied') ? pageParam('denied') : null);
if (reason && messages[reason]) showNotice(...messages[reason]);
