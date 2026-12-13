'use strict';

const $ = selector => document.querySelector(selector);
const $$ = selector => Array.from(document.querySelectorAll(selector));
const menu = $$('#menu a');
const panel = $('#panel');
const lake = $('#lake');
const trailer = $('#trailer video');
const score = $('#score');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
let animate = !reduceMotion.matches && !navigator.connection?.saveData;
let music = false;
let noticeTimer;
let selected = 0;

function notify(message) {
  $('#notice').textContent = message;
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => { $('#notice').textContent = ''; }, 4500);
}

function selectEntry(index, focus = false) {
  menu[selected].classList.remove('selected');
  selected = (index + menu.length) % menu.length;
  menu[selected].classList.add('selected');
  $('#cursor').style.top = 'calc(var(--row) * ' + (selected + .5) + ')';
  if (focus) menu[selected].focus();
}

menu.forEach((link, i) => {
  link.onpointerenter = event => {
    if (event.pointerType === 'mouse') selectEntry(i);
  };
  link.onfocus = () => selectEntry(i);
  link.onclick = event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    selectEntry(i);
    visit(link.hash);
  };
});

// Load music and film only on demand. Pause the scene and music independently.
function buttonTitle(node, title) {
  node.title = title;
  node.setAttribute('aria-label', title);
}

function syncMotion() {
  const button = $('#motion');
  buttonTitle(button, animate ? 'Pause scene' : 'Play scene');
  button.querySelector('path').setAttribute('d', animate ? 'M8 4v16M16 4v16' : 'M6 4l13 8-13 8Z');
  if (!animate || document.hidden || panel.open) {
    lake.pause();
  } else {
    if (!lake.hasAttribute('src')) lake.src = './assets/dawn.mp4';
    lake.play().catch(error => {
      if (error.name === 'AbortError') return;
      animate = false;
      syncMotion();
    });
  }
}

lake.onplaying = () => lake.classList.add('playing');
lake.onerror = () => {
  lake.classList.remove('playing');
  $('#motion').hidden = true;
};
$('#motion').onclick = () => {
  animate = !animate;
  syncMotion();
};
reduceMotion.onchange = () => {
  animate = !reduceMotion.matches;
  syncMotion();
};

function syncMusic() {
  $('#music-label').textContent = music ? 'Music on' : 'Music off';
  $('#music').setAttribute('aria-pressed', String(music));
  if (!music || document.hidden || panel.dataset.view === 'trailer') {
    score.pause();
  } else {
    score.play().catch(error => {
      if (error.name === 'AbortError') return;
      music = false;
      syncMusic();
      notify('Music is unavailable in this browser.');
    });
  }
}
$('#music').onclick = () => {
  music = !music;
  syncMusic();
};
document.onvisibilitychange = () => {
  if (document.hidden) trailer.pause();
  syncMusic();
  syncMotion();
};
if (document.fullscreenEnabled) {
  const fs = $('#fullscreen');
  fs.hidden = false;
  fs.onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch { notify('Fullscreen is unavailable here.'); }
  };
  document.onfullscreenchange = () => {
    const full = Boolean(document.fullscreenElement);
    buttonTitle(fs, full ? 'Exit fullscreen' : 'Enter fullscreen');
    fs.querySelector('use').setAttribute('href', full ? '#contract' : '#expand');
  };
}

const light = [
  ['dawn', 'Dawn'], ['sunrise', 'Sunrise'], ['day', 'Morning'],
  ['sunset', 'Sunset'], ['evening', 'Blue hour'], ['night', 'Night']
];
$('#time').oninput = event => {
  const [slug, label] = light[event.target.value];
  $('#light-preview').src = './assets/lake/' + slug + '.webp';
  $('#light-preview').alt = 'Sky Wheel and the lakefront at ' + label.toLowerCase();
  event.target.setAttribute('aria-valuetext', label);
  $('#hour').value = label;
};

const album = [
  ['riverwalk', 'Riverwalk', 'Sunlight on the water between the downtown towers'],
  ['sky-line', 'Sky Line', 'A blue train waiting at the platform'],
  ['azure', 'Coffee stop', 'A couple walking past a lit café along the river'],
  ['solstice', 'Solstice Court', 'A gold sphere suspended in a circular sculpture'],
  ['halo', 'Above the city', 'The far skyline seen from a tower at dusk'],
  ['blue-hour', 'Blue hour', 'A steel arch bridge and office windows reflected in the river'],
  ['terminal', 'Departures', 'An aircraft and a jet bridge on the apron'],
  ['crossing', 'Lake Walk', 'Two lanes underneath the road to the lake'],
  ['union', 'Market hall', 'A wide aisle beside the fruit stalls'],
  ['rivermouth', 'On the bridge', 'A pedestrian crossing over the river'],
  ['stacks', 'The stacks', 'A library reading room under hanging lights'],
  ['breakwater', 'Sky Wheel', 'The illuminated wheel on the pier at dusk']
];
let photo = 0;
const pageSize = 6;
const pad = n => String(n).padStart(2, '0');
const pageCount = Math.ceil(album.length / pageSize);

function showSheet(focus = false) {
  const page = Math.floor(photo / pageSize);
  const start = page * pageSize;
  const grid = $('#photos');
  grid.replaceChildren();
  album.slice(start, start + pageSize).forEach(([src, label], i) => {
    const number = start + i;
    const button = document.createElement('button');
    button.className = 'photo';
    button.innerHTML = '<img width="640" height="360" alt=""><span><small></small></span>';
    button.querySelector('img').src = './assets/images/' + src + '-small.webp';
    button.querySelector('span').prepend(label);
    button.querySelector('small').textContent = '#' + pad(number + 1);
    button.onclick = () => visit('#album/' + (number + 1));
    grid.append(button);
  });
  $('#position').textContent = (page + 1) + ' / ' + pageCount;
  if (focus) grid.children[photo - start].focus();
}

function stepPhoto(by) {
  const index = (photo + by + album.length) % album.length;
  history.replaceState(history.state, '', '#album/' + (index + 1));
  viewPhoto(index);
}

function viewPhoto(index) {
  photo = index;
  const [src, label, description] = album[photo];
  $('#full-photo').alt = description;
  $('#full-photo').src = './assets/images/' + src + '.webp';
  $('#photo-label').textContent = pad(photo + 1) + ' / ' + pad(album.length) + '   ·   ' + label;
}

$$('[data-step]').forEach(button => button.onclick = () => stepPhoto(Number(button.dataset.step)));
$$('[data-page]').forEach(button => button.onclick = () => {
  const page = Math.floor(photo / pageSize);
  photo = (page + Number(button.dataset.page) + pageCount) % pageCount * pageSize;
  showSheet();
});
let touch;
$('#full-photo').ontouchstart = event => { touch = event.touches.length === 1 ? event.touches[0] : null; };
$('#full-photo').ontouchend = event => {
  if (!touch) return;
  const {clientX, clientY} = event.changedTouches[0];
  const distance = touch.clientX - clientX;
  if (Math.abs(distance) > Math.max(42, Math.abs(touch.clientY - clientY) * 1.5)) stepPhoto(Math.sign(distance));
  touch = null;
};

const controls = {
  'In the city': [
    ['Walk / look', 'WASD / Mouse', 'Left / right stick', 'Left / right stick'],
    ['Sprint', 'Shift', 'R1 or L3', 'RB or LS'],
    ['Jump', 'Space', 'Cross', 'A'],
    ['Interact / board', 'E', 'Square', 'X'],
    ['Talk / stand', 'Q', 'Circle', 'B'],
    ['Map', 'M', 'Create / Touchpad', 'View'],
    ['Change perspective', 'V', 'R3', 'RS'],
    ['Photo album', 'P', 'D-pad up', 'D-pad up'],
    ['Pause', 'Esc', 'Options', 'Menu']
  ],
  'Viewfinder': [
    ['Open / close', 'C or right click', 'Triangle', 'Y'],
    ['Frame a photo', 'Mouse', 'Right stick', 'Right stick'],
    ['Focal length', 'Wheel or Q / E', 'L1 / R1', 'LB / RB'],
    ['Exposure', '↑ / ↓', 'D-pad up / down', 'D-pad up / down'],
    ['Aperture', 'Alt / Option + ↑ ↓', 'L2 + D-pad ↑ ↓', 'LT + D-pad ↑ ↓'],
    ['Focus distance', 'Alt / Option + ← →', 'L2 + D-pad ← →', 'LT + D-pad ← →'],
    ['Filter (if equipped)', 'F', 'Square', 'X'],
    ['Grid', 'G', 'D-pad left', 'D-pad left'],
    ['Reset camera', 'R', 'D-pad right', 'D-pad right'],
    ['Take photo', 'Click or Enter', 'R2', 'RT']
  ]
};
function showControls() {
  const device = $('input[name=device]:checked').value;
  $('#bindings').replaceChildren();
  for (const [heading, rows] of Object.entries(controls)) {
    const group = document.createElement('div');
    group.innerHTML = '<h3></h3><dl></dl>';
    group.querySelector('h3').textContent = heading;
    for (const row of rows) {
      const pair = document.createElement('div');
      pair.innerHTML = '<dt></dt><dd></dd>';
      pair.firstChild.textContent = row[0];
      pair.lastChild.textContent = row[device];
      group.lastChild.append(pair);
    }
    $('#bindings').append(group);
  }
}
$('#controls fieldset').onchange = showControls;

// Keep deep links on the same static file and let the browser handle history.
const pages = {
  trailer: ['Gameplay trailer', 'Rivermouth / Film'],
  about: ['About the game', 'Project / Wander'],
  album: ['Photo album', 'In-game photography'],
  viewer: ['Photo album', 'In-game photography'],
  controls: ['Controls', 'Field guide'],
  downloads: ['Downloads', 'Project / Wander'],
  devlog: ['Developer log', 'Rivermouth'],
  credits: ['Credits', 'Project / Wander']
};
// Use the same Back and Escape behavior when moving between panels.
$$('.page a[href^="#"]').forEach(link => {
  link.onclick = event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (link.hash === location.hash) render();
    else visit(link.hash);
  };
});
function visit(hash) {
  history.pushState({wander: true}, '', hash);
  render();
}
function back() {
  if (history.state?.wander) history.back();
  else {
    history.replaceState(null, '', panel.dataset.view === 'viewer' ? '#album' : location.pathname + location.search);
    render();
  }
}
function render() {
  const [route, id] = location.hash.slice(1).split('/');
  const previous = panel.dataset.view;
  const viewing = route === 'album' && Number.isInteger(+id) && +id > 0 && +id <= album.length;
  const view = viewing ? 'viewer' : route;
  if (previous === 'trailer') {
    trailer.pause();
    trailer.currentTime = 0;
  }
  if (!Object.hasOwn(pages, view)) {
    delete panel.dataset.view;
    if (panel.open) {
      panel.close();
      menu[selected].focus({preventScroll: true});
    }
    document.title = 'Project Wander — Rivermouth';
  } else {
    const [title, tag] = pages[view];
    document.title = title + ' — Project Wander';
    $('#page-title').textContent = title;
    $('#tag').textContent = tag;
    const menuIndex = menu.findIndex(entry => entry.hash === '#' + route);
    if (menuIndex >= 0) selectEntry(menuIndex);
    $$('.page > section').forEach(section => section.hidden = section.id !== view);
    panel.dataset.view = view;
    if (!panel.open) panel.showModal();
    panel.scrollTop = 0;
    $('#back').focus({preventScroll: true});
    if (view === 'album') showSheet(previous === 'viewer');
    if (view === 'viewer') viewPhoto(+id - 1);
    if (view === 'controls') showControls();
    if (view === 'devlog' && id) {
      const entry = document.getElementById('devlog/' + id);
      if (entry) {
        entry.scrollIntoView({block: 'start'});
        entry.querySelector('.dateline a').focus({preventScroll: true});
        document.title = entry.querySelector('h3').textContent + ' — Project Wander';
      }
    }
  }
  syncMotion();
  syncMusic();
  if (view === 'trailer') trailer.play().catch(() => { /* Native controls are available. */ });
}

panel.oncancel = event => { event.preventDefault(); back(); };
$('#back').onclick = back;
window.addEventListener('popstate', render);
document.addEventListener('keydown', event => {
  if (event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return;
  const key = event.key;
  if (panel.open) {
    if (panel.dataset.view === 'viewer' && ['ArrowRight', 'ArrowLeft'].includes(key)) {
      event.preventDefault();
      stepPhoto(key === 'ArrowRight' ? 1 : -1);
    } else if (panel.dataset.view === 'album' && key.startsWith('Arrow')) {
      event.preventDefault();
      const current = $$('.photo').indexOf(document.activeElement);
      const columns = getComputedStyle($('#photos')).gridTemplateColumns.split(' ').length;
      const delta = {ArrowLeft: -1, ArrowRight: 1, ArrowUp: -columns, ArrowDown: columns}[key];
      photo = Math.floor(photo / pageSize) * pageSize + (current < 0 ? 0 : current + delta);
      photo = (photo + album.length) % album.length;
      showSheet(true);
    }
    return;
  }
  if (key === 'ArrowDown' || key === 'ArrowUp') {
    event.preventDefault();
    selectEntry(selected + (key === 'ArrowDown' ? 1 : -1), true);
  } else if (key === 'Enter' && !event.repeat && !document.activeElement.closest('button')) {
    event.preventDefault();
    menu[selected].click();
  }
});

render();
