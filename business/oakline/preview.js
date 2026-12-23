'use strict';
(() => {
  const block = document.getElementById('oakline');
  const choices = block.querySelector('.oak-finishes');
  const picture = block.querySelector('img');
  const links = block.querySelectorAll('a');
  const buttons = choices.querySelectorAll('[data-finish]');
  const names = ['oak', 'walnut', 'sage', 'chalk'];
  let requested = 0;
  choices.hidden = false;
  buttons.forEach(button => button.addEventListener('click', () => {
    const finish = button.dataset.finish;
    if (!names.includes(finish)) return;
    const token = ++requested;
    links.forEach(link => link.setAttribute('href','oakline/?finish=' + finish));
    const sample = new Image();
    const label = choices.querySelector('span');
    sample.onload = () => {
      if (token !== requested) return;
      picture.src = sample.src;
      label.textContent = button.getAttribute('aria-label');
      buttons.forEach(item => item.setAttribute('aria-pressed',String(item === button)));

    };
    sample.onerror = () => {
      if (token === requested) label.textContent = 'Preview unavailable';
    };
    sample.src = 'oakline/' + finish + '.webp';
  }));
})();
