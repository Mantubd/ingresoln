// Mobile menu (simple)
document.getElementById('mobile-menu-btn')?.addEventListener('click', () => {
  const nav = document.querySelector('nav');
  if (!nav) return;
  nav.classList.toggle('hidden');
});

// set footer year
document.getElementById('year') && (document.getElementById('year').textContent = new Date().getFullYear());

// Contact form submit to /api/contact
const form = document.getElementById('contactForm');
if (form) {
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const statusEl = document.getElementById('formStatus');
    statusEl.textContent = '';
    const fd = new FormData(form);
    const data = Object.fromEntries(fd.entries());

    // Basic client validation
    if (!data.name || !data.email || !data.message) {
      statusEl.textContent = 'Please fill name, email and message.';
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(data.email)) {
      statusEl.textContent = 'Invalid email address.';
      return;
    }

    // UI: sending
    const btn = form.querySelector('button[type="submit"]');
    btn.disabled = true;
    const prev = btn.textContent;
    btn.textContent = 'Sending...';

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: {'Content-Type':'application/json'},
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (res.ok && json.ok) {
        statusEl.textContent = 'Message sent — thank you!';
        form.reset();
      } else {
        statusEl.textContent = json?.error || 'Could not send message. Try again later.';
      }
    } catch (err) {
      statusEl.textContent = 'Network error — please try again.';
    } finally {
      btn.disabled = false;
      btn.textContent = prev;
    }
  });
}
