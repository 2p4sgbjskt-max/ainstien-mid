const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

const notableWrap = document.getElementById('notable-papers');
const moreWrap = document.getElementById('more-papers');

const DATA_URL = 'https://upadhayay.github.io/db.json';

const text = (v, d = '') => (v == null ? d : String(v));

function link(url, label = 'View') {
  const a = document.createElement('a');
  a.href = url;
  a.target = '_blank';
  a.rel = 'noopener noreferrer';
  a.textContent = label;
  return a;
}

function card(item) {
  const title = text(item.title, 'Untitled');
  const year = text(item.year, '');
  const venue = text(item.venue || item.journal || item.publisher, '');
  const authors = Array.isArray(item.authors) ? item.authors.join(', ') : text(item.authors, '');
  const url = item.url || item.link || item.doi || '';
  const published =
    item.published === true ? 'Published' :
    item.published === false ? 'Unpublished' : '';

  const el = document.createElement('article');
  el.className = 'card';
  el.tabIndex = 0;
  el.setAttribute('aria-label', title);

  const iconRow = document.createElement('div');
  iconRow.className = 'icon-row';
  const icon = document.createElement('img');
  icon.src = 'images/book2.png';
  icon.alt = '';
  iconRow.appendChild(icon);

  const h3 = document.createElement('h3');
  h3.className = 'title';
  h3.textContent = title;

  const meta = document.createElement('div');
  meta.className = 'meta';
  meta.textContent = [year, venue, published].filter(Boolean).join(' • ');

  const authorsEl = document.createElement('div');
  authorsEl.className = 'meta';
  authorsEl.textContent = authors;

  const linkWrap = document.createElement('div');
  if (url) linkWrap.appendChild(link(url, 'View'));

  el.append(iconRow, h3, meta);
  if (authors) el.append(authorsEl);
  el.append(linkWrap);
  return el;
}

function toList(raw) {
  if (Array.isArray(raw)) return raw;
  if (raw && Array.isArray(raw.books)) return raw.books; 
  if (raw && Array.isArray(raw.papers)) return raw.papers;
  if (raw && Array.isArray(raw.items)) return raw.items;
  if (raw && Array.isArray(raw.results)) return raw.results;
  return [];
}

function showEmpty(target, msg = 'No items found.') {
  if (!target) return;
  const p = document.createElement('p');
  p.className = 'meta';
  p.textContent = msg;
  target.innerHTML = '';
  target.appendChild(p);
}

async function loadItems() {
  if (!notableWrap || !moreWrap) return;

  try {
    const res = await fetch(DATA_URL, { cache: 'no-store' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const raw = await res.json();
    const list = toList(raw);

    if (!list.length) {
      showEmpty(notableWrap, 'No papers/books found.');
      moreWrap.innerHTML = '';
      console.warn('Unexpected JSON shape:', raw);
      return;
    }

    const notable = list.slice(0, 6);
    const more = list.slice(6);

    notableWrap.innerHTML = '';
    moreWrap.innerHTML = '';
    notable.forEach(item => notableWrap.appendChild(card(item)));
    more.forEach(item => moreWrap.appendChild(card(item)));
  } catch (err) {
    showEmpty(notableWrap, 'Unable to load items right now.');
    if (moreWrap) moreWrap.innerHTML = '';
    console.error('Data load error:', err);
  }
}

loadItems();
