async function register(event) {
  event.preventDefault();

  const form = event.target;
  const submitBtn = form.querySelector('button[type="submit"]');

  setLoading(submitBtn, true, 'Mendaftar...');
  clearFieldErrors(form);
  clearNotice();

  try {
    await apiFetch('/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        name: form.elements.name.value.trim(),
        email: form.elements.email.value.trim(),
        password: form.elements.password.value,
      }),
    });

    window.location.href = 'login.html?registered=1';
  } catch (error) {
    setLoading(submitBtn, false);
    if (error.status === 422) {
      showFieldErrors(form, error.body.errors);
    } else {
      showNotice(`Gagal mendaftar: ${friendlyMessage(error)}`, 'error');
    }
  }
}

document.querySelector('#register-form').addEventListener('submit', register);

renderNavigation();
