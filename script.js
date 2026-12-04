/* =========================================================
   script.js  -  one script shared by every page
   ---------------------------------------------------------
   1. Theme (runs immediately)
   2. Start-up (runs when the HTML is ready)
   3. Light / dark button
   4. Mobile menu
   5. Resume page
   6. Projects page
   7. Contact page
   ========================================================= */

'use strict';   // makes JavaScript report common mistakes as errors


/* ---------- 1. Theme (runs immediately) ---------- */

// This file is loaded in <head>, so these lines run before the page
// is drawn. That stops a flash of the wrong theme.

const root = document.documentElement;   // the <html> element

// Tells the CSS that JavaScript is working (see ".js" rules in style.css)
root.classList.add('js');

function applySavedTheme() {
  let saved = null;

  try {
    saved = localStorage.getItem('theme');
  } catch (error) {
    // Storage can be blocked by browser settings. The site still works.
  }

  if (saved === 'light' || saved === 'dark') {
    root.dataset.theme = saved;          // sets data-theme="..." on <html>
  }
}

applySavedTheme();


/* ---------- 2. Start-up ---------- */

// DOMContentLoaded fires once all the HTML has been read,
// so the buttons and forms now exist and can be found.
document.addEventListener('DOMContentLoaded', function () {
  setupThemeToggle();
  setupMobileMenu();
  setupResume();       // does nothing unless we are on resume.html
  setupProjects();     // does nothing unless we are on projects.html
  setupContactForm();  // does nothing unless we are on contact.html
});


/* ---------- 3. Light / dark button ---------- */

function setupThemeToggle() {
  const button = document.getElementById('theme-toggle');
  if (!button) return;

  // Keeps the screen-reader label correct
  function updateLabel() {
    const next = root.dataset.theme === 'light' ? 'dark' : 'light';
    button.setAttribute('aria-label', 'Switch to ' + next + ' theme');
  }

  button.addEventListener('click', function () {
    const newTheme = root.dataset.theme === 'light' ? 'dark' : 'light';
    root.dataset.theme = newTheme;

    try {
      localStorage.setItem('theme', newTheme);   // remember the choice
    } catch (error) {
      // If storage is blocked, the choice lasts only on this page
    }

    updateLabel();
  });

  // The Back button may show a stored copy of a page, so check the theme again
  window.addEventListener('pageshow', function () {
    applySavedTheme();
    updateLabel();
  });

  updateLabel();
}


/* ---------- 4. Mobile menu ---------- */

function setupMobileMenu() {
  const button = document.getElementById('nav-toggle');
  const menu = document.getElementById('nav-menu');
  if (!button || !menu) return;

  function setMenu(isOpen) {
    menu.classList.toggle('is-open', isOpen);
    button.setAttribute('aria-expanded', String(isOpen));
  }

  button.addEventListener('click', function () {
    setMenu(!menu.classList.contains('is-open'));
  });

  // The Escape key closes the menu and returns focus to the button
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && menu.classList.contains('is-open')) {
      setMenu(false);
      button.focus();
    }
  });
}


/* ---------- 5. Resume page ---------- */

function setupResume() {
  const tabs = document.querySelectorAll('.resume-tab');
  const views = document.querySelectorAll('.resume-view');
  const printButton = document.getElementById('print-btn');
  if (tabs.length === 0 || !printButton) return;

  // Shows the chosen version and hides the other one
  function showView(viewId) {
    views.forEach(function (view) {
      view.classList.toggle('is-active', view.id === viewId);
    });

    tabs.forEach(function (tab) {
      tab.setAttribute('aria-pressed', String(tab.dataset.view === viewId));
    });
  }

  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      showView(tab.dataset.view);        // reads the data-view attribute
    });
  });

  // Opens the print box, where "Save as PDF" can be chosen
  printButton.addEventListener('click', function () {
    window.print();
  });

  // "Download CV" on the home page links to resume.html?download=cv
  const params = new URLSearchParams(window.location.search);
  if (params.get('download') === 'cv') {
    showView('view-academic');
    window.addEventListener('load', function () {
      window.print();
    });
  }
}


/* ---------- 6. Projects page ---------- */

function setupProjects() {
  const cards = document.querySelectorAll('.project-card');
  const modal = document.getElementById('project-modal');
  if (cards.length === 0 || !modal) return;

  const filterButtons = document.querySelectorAll('.filter-btn');
  const status = document.getElementById('filter-status');
  const modalTitle = document.getElementById('modal-title');
  const modalBody = document.getElementById('modal-body');
  const modalGithub = document.getElementById('modal-github');
  const closeButton = document.getElementById('modal-close');
  let openerButton = null;   // the button that opened the pop-up

  /* --- Category filter --- */
  function filterProjects(category) {
    let count = 0;

    cards.forEach(function (card) {
      // "embedded security" becomes the list ["embedded", "security"]
      const categories = card.dataset.category.split(' ');
      const isMatch = category === 'all' || categories.includes(category);

      card.hidden = !isMatch;
      if (isMatch) count = count + 1;
    });

    filterButtons.forEach(function (button) {
      button.setAttribute('aria-pressed', String(button.dataset.filter === category));
    });

    status.textContent = 'Showing ' + count + (count === 1 ? ' project' : ' projects');
  }

  filterButtons.forEach(function (button) {
    button.addEventListener('click', function () {
      filterProjects(button.dataset.filter);
    });
  });

  /* --- Details pop-up --- */
  function openModal(card, button) {
    openerButton = button;

    // Fill the pop-up with this card's information
    modalTitle.textContent = card.querySelector('.project-title').textContent;
    const template = card.querySelector('.project-details');
    modalBody.replaceChildren(template.content.cloneNode(true));
    modalGithub.href = card.dataset.github;

    modal.showModal();   // built into <dialog>: keeps keyboard focus inside
    document.body.classList.add('modal-open');
  }

  cards.forEach(function (card) {
    const button = card.querySelector('.details-btn');
    button.addEventListener('click', function () {
      openModal(card, button);
    });
  });

  closeButton.addEventListener('click', function () {
    modal.close();
  });

  // A click on the dark area outside the box closes it
  modal.addEventListener('click', function (event) {
    if (event.target === modal) modal.close();
  });

  // "close" fires for the X button, the backdrop and the Escape key
  modal.addEventListener('close', function () {
    document.body.classList.remove('modal-open');
    if (openerButton) openerButton.focus();
  });
}


/* ---------- 7. Contact page ---------- */

function setupContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;

  const MY_EMAIL = 'sagarkathari18@gmail.com';
  const status = document.getElementById('form-status');
  const inputs = form.querySelectorAll('input, textarea');

  // Turn off the browser's own pop-up messages so ours are used.
  // Done here (not in HTML) so the browser still checks if JavaScript is off.
  form.noValidate = true;

  // One rule for each field. A rule returns an error message,
  // or an empty string '' when the value is acceptable.
  const rules = {
    name: function (value) {
      if (value === '') return 'Enter your name.';
      if (value.length < 2) return 'Name needs at least 2 characters.';
      if (/\d/.test(value)) return 'Name cannot contain numbers.';
      return '';
    },
    email: function (value) {
      if (value === '') return 'Enter your email address.';
      // Pattern: text @ text . at least 2 characters, with no spaces
      const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
      if (!pattern.test(value)) return 'Enter an email address like name@example.com.';
      return '';
    },
    subject: function (value) {
      if (value === '') return 'Enter a subject.';
      if (value.length < 3) return 'Subject needs at least 3 characters.';
      return '';
    },
    message: function (value) {
      if (value === '') return 'Enter your message.';
      if (value.length < 10) return 'Message needs at least 10 characters.';
      return '';
    }
  };

  // Checks one field, shows or clears its message, returns true if valid
  function validateField(input) {
    const message = rules[input.id](input.value.trim());   // trim removes extra spaces

    document.getElementById(input.id + '-error').textContent = message;
    input.closest('.field').classList.toggle('has-error', message !== '');
    input.setAttribute('aria-invalid', String(message !== ''));

    return message === '';
  }

  function showStatus(text, isError) {
    status.textContent = text;
    status.classList.toggle('is-error', isError);
  }

  inputs.forEach(function (input) {
    // "blur": the user has left the field
    input.addEventListener('blur', function () {
      if (input.value !== '') validateField(input);
    });

    // "input": the user is typing; remove the error as soon as it is fixed
    input.addEventListener('input', function () {
      showStatus('', false);
      if (input.closest('.field').classList.contains('has-error')) {
        validateField(input);
      }
    });
  });

  form.addEventListener('submit', function (event) {
    event.preventDefault();   // stop the page from reloading

    const invalidInputs = [];
    inputs.forEach(function (input) {
      if (!validateField(input)) invalidInputs.push(input);
    });

    if (invalidInputs.length > 0) {
      showStatus('Message not sent. Fix the fields marked in red.', true);
      invalidInputs[0].focus();
      // Scroll so the label is not hidden behind the sticky navbar
      invalidInputs[0].closest('.field').scrollIntoView({ block: 'nearest' });
      return;
    }

    // GitHub Pages only serves files and has no server to send mail,
    // so we build a "mailto:" link that opens the visitor's email app.
    const name = form.querySelector('#name').value.trim();
    const email = form.querySelector('#email').value.trim();
    const subject = form.querySelector('#subject').value.trim();
    const message = form.querySelector('#message').value.trim();
    const body = message + '\n\nFrom: ' + name + ' (' + email + ')';

    // encodeURIComponent makes spaces and symbols safe to put in a link
    window.location.href = 'mailto:' + MY_EMAIL +
      '?subject=' + encodeURIComponent(subject) +
      '&body=' + encodeURIComponent(body);

    showStatus('Opening your email app. Press send there to deliver the message. ' +
      'If nothing opens, email ' + MY_EMAIL + ' directly.', false);
  });
}
