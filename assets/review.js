const stories = document.querySelectorAll('[data-story]');
const picker = document.querySelector('.story-picker');

function selectStory(id) {
  for (const button of picker.querySelectorAll('button')) {
    button.setAttribute('aria-pressed', String(button.dataset.pick === id));
  }
  for (const story of stories) story.hidden = story.dataset.story !== id;
}

for (const story of stories) {
  const choices = story.querySelector('.choice');
  const buttons = choices.querySelectorAll('button');
  const examples = story.querySelectorAll('[data-example]');
  function selectCase(id) {
    const expanded = story.querySelector('details[open]') !== null;
    for (const button of buttons) {
      button.setAttribute('aria-pressed', String(button.dataset.case === id));
    }
    for (const example of examples) {
      example.hidden = example.dataset.example !== id;
      example.querySelector('details').open = !example.hidden && expanded;
    }
  }
  for (const button of buttons) {
    button.addEventListener('click', () => selectCase(button.dataset.case));
  }
  selectCase(buttons[0].dataset.case);
  choices.hidden = false;
}

for (const button of picker.querySelectorAll('button')) {
  button.addEventListener('click', () => selectStory(button.dataset.pick));
}
selectStory(stories[0].dataset.story);
picker.hidden = false;
