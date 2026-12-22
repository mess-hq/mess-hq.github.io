const lines = document.querySelectorAll('[data-line]');
const conversations = document.querySelectorAll('[data-result]');
const draft = document.querySelector('.draft');
const sent = document.querySelector('.sent');
const restart = document.querySelector('.restart');
const transmit = document.querySelector('.transmit');

function select(line) {
  for (const button of lines) button.setAttribute('aria-pressed', String(button === line));
  for (const conversation of conversations) {
    conversation.hidden = conversation.dataset.result !== line.dataset.line;
  }
}

function reset() {
  draft.hidden = false;
  sent.hidden = true;
  select(lines[0]);
}

for (const line of lines) line.addEventListener('click', () => select(line));
transmit.addEventListener('click', () => {
  draft.hidden = true;
  sent.hidden = false;
  restart.focus();
});
restart.addEventListener('click', () => {
  reset();
  lines[0].focus();
});

reset();
for (const element of [document.querySelector('.lines'), document.querySelector('.hint'), transmit, restart]) {
  element.hidden = false;
}
