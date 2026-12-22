const choices = document.querySelectorAll('[data-test]');
const outcomes = document.querySelectorAll('[data-result]');
const key = location.pathname;

function show(test) {
  for (const button of choices) {
    button.setAttribute('aria-pressed', String(button.dataset.test === test));
  }
  for (const result of outcomes) result.hidden = result.dataset.result !== test;
}

function restore() {
  let test = new URL(location.href).searchParams.get('test');
  try {
    test ??= sessionStorage.getItem(key);
  } catch {
    // Storage is optional in private browsing.
  }
  show([...choices].some((b) => b.dataset.test === test) ? test : 'pending');
}

for (const button of choices) {
  button.addEventListener('click', () => {
    const test = button.dataset.test;
    show(test);
    const url = new URL(location.href);
    url.searchParams.set('test', test);
    history.replaceState(null, '', url);
    try {
      sessionStorage.setItem(key, test);
    } catch {
      // The URL still preserves the selection on refresh.
    }
  });
}
restore();
document.querySelector('.choice').hidden = false;
window.addEventListener('pageshow', restore);
