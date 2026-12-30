// Tabbed sections on index.html: one section is visible at a time and the
// URL hash (#about, #cv, #research, #publications) selects it.
const sectionTitles = {
  'about': 'About Me',
  'cv': 'Curriculum Vitae',
  'research': 'Research',
  'publications': 'Publications',
};

// Old anchors that may still be linked from elsewhere
const sectionAliases = {
  'aboutme': 'about',
  'resume': 'cv',
  'publication': 'publications',
};

function sectionFromHash(hash) {
  const id = (hash || '').replace(/^#/, '');
  const resolved = sectionAliases[id] || id;
  return sectionTitles[resolved] ? resolved : 'about';
}

function showSection(id) {
  document.querySelectorAll('.content-section').forEach(section => {
    section.hidden = section.id !== id;
  });
  document.querySelectorAll('.navbar-menu a').forEach(a => {
    const active = a.getAttribute('href') === '#' + id;
    a.classList.toggle('active', active);
    if (active) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  const title = document.querySelector('.navbar-title');
  if (title) title.textContent = sectionTitles[id];
}

function initTabs() {
  if (!document.querySelector('.content-section')) return;

  // Any in-page link to a section switches tabs instead of jumping
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (!link) return;
    const id = link.getAttribute('href').slice(1);
    if (!sectionTitles[id] && !sectionAliases[id]) return;
    event.preventDefault();
    const target = sectionFromHash(id);
    if (location.hash !== '#' + target) history.pushState(null, '', '#' + target);
    showSection(target);
    window.scrollTo({ top: 0 });
  });

  window.addEventListener('popstate', () => showSection(sectionFromHash(location.hash)));
  showSection(sectionFromHash(location.hash));
}

function toggleCollapsible(button) {
  const content = button.closest('.research-item').querySelector('.collapsible-content');
  const open = content.hidden;
  content.hidden = !open;
  button.setAttribute('aria-expanded', open);
  button.textContent = open ? 'Hide figures' : 'Show figures';
}

// Touch screens have no hover, so a tap shows the "Just drop an email" text briefly
function showCvNote(button) {
  button.classList.add('show-hint');
  clearTimeout(button.hintTimer);
  button.hintTimer = setTimeout(() => button.classList.remove('show-hint'), 3000);
}

// No copying while the selection touches the CV tab
document.addEventListener('copy', event => {
  const cv = document.getElementById('cv');
  const selection = window.getSelection();
  if (cv && !cv.hidden && selection.rangeCount && selection.getRangeAt(0).intersectsNode(cv)) {
    event.preventDefault();
  }
});

initTabs();
