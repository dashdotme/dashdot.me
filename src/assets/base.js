// The initial theme is applied by an inline <head> script (before first
// paint); the toggle handles changes from here.
function toggleTheme() {
  const root = document.documentElement;
  const current = root.getAttribute('data-color-scheme')
    || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  const next = current === 'dark' ? 'light' : 'dark';

  root.setAttribute('data-color-scheme', next);
  try { localStorage.setItem('theme', next); } catch (e) {}
}

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.theme-toggle').forEach((el) => el.addEventListener('click', toggleTheme));

  const year = String(new Date().getFullYear());
  document.querySelectorAll('[data-year]').forEach((el) => { el.textContent = year; });
});
