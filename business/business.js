'use strict';
(() => {
  const get = selector => document.querySelector(selector);
  const menu = get('.menu');
  const nav = get('#primary');
  function setMenu(open) {
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('click', event => {
    if (!menu.contains(event.target)) setMenu(false);
  });
  document.addEventListener('focusin', event => {
    if (!nav.contains(event.target) && !menu.contains(event.target)) setMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
      setMenu(false);
      menu.focus();
    }
  });
  get('#year').textContent = Math.max(2026, new Date().getFullYear());
  const filters = get('#workFilters');
  const projects = Array.from(document.querySelectorAll('#examples [data-work]'));
  const choices = filters.querySelectorAll('[data-filter]');
  function showWork(group) {
    for (const project of projects) project.hidden = group !== 'all' && project.dataset.work !== group;
    get('#tools').hidden = group === 'services';
    for (const choice of choices) choice.setAttribute('aria-pressed',String(choice.dataset.filter === group));
  }
  for (const choice of choices) {
    choice.addEventListener('click', () => {
      showWork(choice.dataset.filter);
      if (location.hash && location.hash !== '#examples') history.replaceState(null, '', location.pathname + '#examples');
    });
  }
  filters.hidden = false;
  function revealWork() {
    const target = document.getElementById(location.hash.slice(1));
    if (target && target.closest('#examples') && target.closest('[hidden]')) {
      showWork('all');
      target.scrollIntoView();
    }
  }
  window.addEventListener('hashchange', revealWork);
  const dialog = get('#enquiry');
  if (typeof dialog.showModal !== 'function') return;
  const topic = get('#topic');
  const message = get('#message');
  const feedback = get('#feedback');
  const drafts = new Map();
  let previousTopic = topic.value;
  const fallback = get('#fallback');
  const email = get('.address').textContent.trim();
  const topics = {
    general: ['General enquiry', 'Tell us a little about your business and what you have in mind.', 'I’d like to discuss a project with CY-MUN Business.'],
    web: ['Web development', 'What should your site help visitors do? Include a public website link if you have one.', 'I’d like to discuss a website for my business.'],
    tender: ['Tender research', 'What do you supply, which areas do you cover, and what size of contract suits you?', 'I’d like to discuss a tender search for my business.'],
    both: ['Web development and tender research', 'Describe your website goals and the kinds of contracts you want to find.', 'I’d like to discuss web development and tender research.']
  };
  function resetNotice() {
    fallback.hidden = true;
    feedback.textContent = '';
  }
  function updateTopic() {
    if (previousTopic !== topic.value) {
      drafts.set(previousTopic, message.value);
      message.value = drafts.get(topic.value) || '';
      previousTopic = topic.value;
    }
    message.placeholder = topics[topic.value][1];
    resetNotice();
  }
  function draft() {
    const [label, , opener] = topics[topic.value];
    const details = message.value.trim();
    const body = ['Hi Munther,', opener, details].filter(Boolean).join('\r\n\r\n');
    return {subject: 'CY-MUN Business | ' + label, body};
  }
  document.querySelectorAll('[data-enquiry]').forEach(link => {
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (!message.value.trim() || link.dataset.enquiry !== 'general') topic.value = link.dataset.enquiry;
      updateTopic();
      dialog.showModal();
      dialog.scrollTop = 0;
      topic.focus({preventScroll: true});
    });
  });
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  get('.close').addEventListener('click', () => dialog.close());
  topic.addEventListener('change', updateTopic);
  message.addEventListener('input', resetNotice);
  async function copy(text, success) {
    resetNotice();
    try {
      await navigator.clipboard.writeText(text);
      feedback.textContent = success;
    } catch {
      fallback.hidden = false;
      const field = fallback.querySelector('textarea');
      field.value = text;
      field.focus();
      field.select();
      field.scrollIntoView({block:'nearest'});
    }
  }
  get('#copyAddress').addEventListener('click', () => copy(email, 'Email address copied.'));
  get('#copyMessage').addEventListener('click', () => copy(draft().body, 'Enquiry copied. Paste it into your email app.'));
  get('#enquiryForm').addEventListener('submit', event => {
    event.preventDefault();
    resetNotice();
    const {subject, body} = draft();
    const url = 'mailto:' + email + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    if (url.length > 1900) {
      feedback.textContent = 'This draft is long. Use Copy text and paste it into your email app.';
      return;
    }
    feedback.textContent = 'If your email app didn’t open, copy the text and email us directly. Nothing has been sent yet.';
    window.location.href = url;
  });
  const demoNames = new Map([
    ['kit', 'Matchday kit designer'],
    ['vow', 'Vow & Vine wedding seating planner'],
    ['wrap', 'Apex car wrap studio'],
    ['oakline', 'Oakline wardrobe planner'],
    ['glow', 'Glowroom neon sign designer'],
    ['larch', 'Larch garden studio planner'],
    ['supper', 'Long Table group dining planner']
  ]);
  const project = demoNames.get(new URLSearchParams(location.search).get('demo'));
  if (project && location.hash === '#contact' && !message.value.trim()) {
    topic.value = 'web';
    updateTopic();
    message.value = 'I tried the ' + project + ' and would like a similar tool for my customers.';
    dialog.showModal();
    message.focus({preventScroll: true});
    message.setSelectionRange(message.value.length, message.value.length);
  }
})();
