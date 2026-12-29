/* ===== HEADER SCROLL ===== */
const header = document.getElementById('header');
window.addEventListener('scroll', () => {
  header.classList.toggle('scrolled', window.scrollY > 20);
});

/* ===== BURGER MENU ===== */
const burger = document.getElementById('burger');
const navLinks = document.getElementById('navLinks');
burger.addEventListener('click', () => {
  burger.classList.toggle('active');
  navLinks.classList.toggle('open');
});
navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    burger.classList.remove('active');
    navLinks.classList.remove('open');
  });
});

/* ===== ANIMATED COUNTERS ===== */
const counters = document.querySelectorAll('[data-count]');
const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const el = entry.target;
      const target = +el.dataset.count;
      const duration = 1500;
      const start = performance.now();
      const animate = (now) => {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.floor(eased * target).toLocaleString('ru-RU');
        if (progress < 1) requestAnimationFrame(animate);
        else el.textContent = target.toLocaleString('ru-RU') + (target >= 1000 ? '+' : '');
      };
      requestAnimationFrame(animate);
      counterObserver.unobserve(el);
    }
  });
}, { threshold: 0.5 });
counters.forEach(c => counterObserver.observe(c));

/* ===== CATALOG FILTER ===== */
const filterBtns = document.querySelectorAll('.filter-btn');
const products = document.querySelectorAll('.product');
filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const filter = btn.dataset.filter;
    products.forEach(p => {
      const match = filter === 'all' || p.dataset.category === filter;
      p.classList.toggle('hidden', !match);
    });
  });
});

/* ===== FILL PRODUCT INTO FORM ===== */
function fillProduct(productName) {
  const textarea = document.getElementById('message');
  textarea.value = `Интересует: ${productName}. Прошу рассчитать стоимость и сроки.`;
  document.getElementById('contact').scrollIntoView({ behavior: 'smooth' });
  setTimeout(() => document.getElementById('name').focus(), 600);
}

/* ===== TELEGRAM SETTINGS ===== */
const TG_TOKEN = '9071649564:AAHgP_8y5-LX80ZggoJD_rsTxyxHBjTyzM8'; // ← замени на свой
const TG_CHAT_ID = '-5104818902';                                    // ← замени на свой

/* ===== FORM VALIDATION + SEND ===== */
const form = document.getElementById('orderForm');
const formSuccess = document.getElementById('formSuccess');
const submitBtn = form.querySelector('button[type="submit"]');

function validateField(field) {
  const input = field.querySelector('input, textarea');
  const value = input.value.trim();
  let valid = true;

  if (input.id === 'name') {
    valid = value.length >= 2;
  } else if (input.id === 'phone') {
    const digits = value.replace(/\D/g, '');
    valid = digits.length >= 10 && digits.length <= 15;
  }
  field.classList.toggle('error', !valid);
  return valid;
}

form.querySelectorAll('.form__field').forEach(field => {
  const input = field.querySelector('input, textarea');
  input.addEventListener('input', () => {
    if (field.classList.contains('error')) validateField(field);
  });
  input.addEventListener('blur', () => validateField(field));
});

form.addEventListener('submit', async (e) => {
  e.preventDefault();

  let allValid = true;
  form.querySelectorAll('.form__field').forEach(f => {
    const input = f.querySelector('input, textarea');
    if (input.id === 'name' || input.id === 'phone') {
      if (!validateField(f)) allValid = false;
    }
  });
  if (!allValid) return;

  const name = document.getElementById('name').value.trim();
  const phone = document.getElementById('phone').value.trim();
  const message = document.getElementById('message').value.trim();

  const text = [
    '🆕 <b>Новая заявка с сайта ПРОММЕБЕЛЬ</b>',
    '',
    `👤 <b>Имя:</b> ${escapeHtml(name)}`,
    `📞 <b>Телефон:</b> ${escapeHtml(phone)}`,
    `💬 <b>Сообщение:</b> ${escapeHtml(message || '—')}`,
    '',
    `🕒 ${new Date().toLocaleString('ru-RU')}`
  ].join('\n');

  submitBtn.disabled = true;
  const originalText = submitBtn.textContent;
  submitBtn.textContent = 'Отправка...';

  try {
    const res = await fetch(`https://api.telegram.org/bot${TG_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: TG_CHAT_ID,
        text,
        parse_mode: 'HTML',
        disable_web_page_preview: true
      })
    });

    const data = await res.json();
    if (!data.ok) throw new Error(data.description || 'Telegram API error');

    formSuccess.classList.add('show');
    form.reset();
    setTimeout(() => formSuccess.classList.remove('show'), 5000);
  } catch (err) {
    console.error('Ошибка отправки:', err);
    alert('Не удалось отправить заявку. Попробуйте позвонить нам: +7 (495) 123-45-67');
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = originalText;
  }
});

/* Экранируем HTML, чтобы пользователь не мог сломать разметку Telegram */
function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/* ===== SCROLL REVEAL ===== */
const revealTargets = document.querySelectorAll('.feature, .product, .step, .review');
revealTargets.forEach(el => {
  el.style.opacity = '0';
  el.style.transform = 'translateY(20px)';
  el.style.transition = 'opacity .5s ease, transform .5s ease';
});
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      setTimeout(() => {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
      }, i * 60);
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.15 });
revealTargets.forEach(el => revealObserver.observe(el));