'use strict';

// React state is replaced with DOM events and small local state variables.
const searchInput = document.querySelector('.search-box input');
const serviceItems = [...document.querySelectorAll('.service-list li:not(.empty)')];
const emptyResult = document.querySelector('.service-list .empty');
const notice = document.getElementById('notice');
const overlay = document.getElementById('shortcut-overlay');
const dialog = overlay.querySelector('[role="dialog"]');
let noticeTimer;
let activeMenu = null;
let previousFocus = null;

function filterServices() {
  const query = searchInput.value.toLocaleLowerCase('tr');
  let visibleCount = 0;
  serviceItems.forEach((item) => {
    item.hidden = !item.textContent.toLocaleLowerCase('tr').includes(query);
    if (!item.hidden) visibleCount++;
  });
  emptyResult.hidden = visibleCount > 0;
}

function clearSearch() {
  searchInput.value = '';
  filterServices();
}

function closeNotice() {
  clearTimeout(noticeTimer);
  notice.hidden = true;
  notice.querySelector('span').textContent = '';
}

function showNotice(message, autoDismiss = false) {
  clearTimeout(noticeTimer);
  notice.querySelector('span').textContent = message;
  notice.hidden = false;
  if (autoDismiss) noticeTimer = setTimeout(closeNotice, 4500);
}

async function sharePage() {
  try {
    await navigator.clipboard.writeText(window.location.href);
    showNotice('Sayfa bağlantısı kopyalandı.', true);
  } catch {
    showNotice('Sayfa bağlantısı: ' + window.location.href, true);
  }
}

function toggleMenu(name) {
  activeMenu = activeMenu === name ? null : name;
  ['help', 'security', 'profile'].forEach((menu) => {
    document.querySelector('[data-action="' + menu + '"]')
      .setAttribute('aria-expanded', String(activeMenu === menu));
  });
  // The original project's dropdown content is commented out.
}

function toggleAppearance(button, className) {
  const enabled = document.documentElement.classList.toggle(className);
  button.setAttribute('aria-pressed', String(enabled));
}

function openShortcuts() {
  previousFocus = document.activeElement;
  overlay.hidden = false;
  overlay.querySelector('button').focus();
}

function closeShortcuts() {
  overlay.hidden = true;
  if (previousFocus) previousFocus.focus();
}

searchInput.addEventListener('input', filterServices);

document.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-action]');
  if (!button) return;
  const action = button.dataset.action;
  switch (action) {
    case 'help':
    case 'security':
    case 'profile':
      toggleMenu(action);
      break;
    case 'shortcuts':
      clearSearch();
      showNotice('Tüm hizmetler aşağıda listeleniyor.');
      break;
    case 'share': sharePage(); break;
    case 'clear-search': clearSearch(); searchInput.focus(); break;
    case 'close-notice': closeNotice(); break;
    case 'plain': toggleAppearance(button, 'plain-view'); break;
    case 'focus': toggleAppearance(button, 'strong-focus'); break;
    case 'open-shortcuts': openShortcuts(); break;
    case 'close-shortcuts': closeShortcuts(); break;
    case 'back-to-top':
      window.scrollTo({
        top: 0,
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
      });
      break;
  }
});

overlay.addEventListener('click', (event) => {
  if (event.target === overlay) closeShortcuts();
});

document.addEventListener('keydown', (event) => {
  if (overlay.hidden) return;
  if (event.key === 'Escape') {
    event.preventDefault();
    closeShortcuts();
  } else if (event.key === 'Tab') {
    // Keep keyboard focus inside the modal until it is closed.
    const controls = [...dialog.querySelectorAll('button, a[href], input, [tabindex="0"]')];
    const first = controls[0];
    const last = controls[controls.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }
});
