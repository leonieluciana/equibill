/* ui/toast.js – kurze Rückmeldung unten rechts; Screenreader sagen sie an (role="status") */
let timer;
export function toast(message) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = message;
  el.classList.add('is-visible');
  clearTimeout(timer);
  timer = setTimeout(() => el.classList.remove('is-visible'), 4000);
}
