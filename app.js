'use strict';
const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const groups = ['全部','悬疑与犯罪','科幻与时间','恐怖与惊悚','剧情、人文与爱情','电视剧','纪录片与访谈'];
const featured = [27, 2, 76];
let records = [], tab = 'all', group = '全部', page = 1, featuredIndex = 0, selected = null;
const storageKey = 'cinema-journal-wishlist-v1';
let saved;
try { saved = new Set(JSON.parse(localStorage.getItem(storageKey) || '[]')); }
catch { saved = new Set(); }
const element = (tag, className, text) => {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
};
const imageUrl = film => 'img/' + film.id + '.jpg';
const compact = s => s.toLowerCase().replace(/[\s·’':：、，,\-–]/gu, '');
function toggleSave(id) {
  if (saved.has(id)) saved.delete(id); else saved.add(id);
  try { localStorage.setItem(storageKey, JSON.stringify([...saved])); } catch {}
  render();
  if (selected) updateSaveButton();
}
function updateSaveButton() {
  const b = $('#detail-save');
  b.textContent = saved.has(selected.id) ? '已加入想看 · 移除' : '加入我的想看';
  b.setAttribute('aria-pressed', saved.has(selected.id));
}
function showFilm(film) {
  selected = film;
  $('#detail-title').textContent = film.title;
  $('#detail-img').src = imageUrl(film);
  $('#detail-en').textContent = film.original;
  $('#detail-meta').textContent = film.year + '  /  ' + film.category;
  $('#detail-score').textContent = (film.qualifier || '') + '推荐分 ' + film.score + ' / 100';
  $('#detail-blurb').textContent = film.blurb;
  $('#detail-note').textContent = film.note || '';
  $('#detail-note').hidden = !film.note;
  updateSaveButton();
  $('dialog').showModal();
}
function card(film) {
  const item = element('article', 'card'), main = element('button', 'card-main');
  main.setAttribute('aria-label','查看《' + film.title + '》手记');
  const art = element('span', 'art'), img = element('img');
  img.src = imageUrl(film); img.alt = ''; img.loading = 'lazy'; img.decoding = 'async';
  const score = element('span','score');
  score.append(element('i','', '★ '), document.createTextNode((film.qualifier || '') + film.score));
  score.setAttribute('aria-label', '推荐分 ' + film.score);
  art.append(img, score);
  main.append(art, element('span','card-title',film.title), element('span','card-meta',film.year + ' · ' + film.group));
  main.append(element('span','short-note',film.blurb));
  main.onclick = () => showFilm(film);
  const button = element('button','save');
  const label = saved.has(film.id) ? '移出我的想看' : '加入我的想看';
  button.title = label; button.setAttribute('aria-label',label + '：' + film.title);
  button.setAttribute('aria-pressed', saved.has(film.id));
  button.append(element('span','bookmark-icon'));
  button.onclick = () => {
    toggleSave(film.id);
    const next = document.getElementById('save-' + film.id);
    if (next) next.focus({preventScroll:true});
    else $('.nav-tab.active').focus({preventScroll:true});
  };
  button.id = 'save-' + film.id;
  item.append(main,button); return item;
}
const pageSize = 16;
function turnPage(target) {
  page = target;
  render();
  $('#shelf').scrollIntoView({block:'start'});
}
function render() {
  const query = compact($('#search').value.trim()), sort = $('#sort').value;
  const filtered = records.filter(f =>
    (tab === 'all' || (tab === 'new' ? f.new : saved.has(f.id))) &&
    (group === '全部' || f.group === group) &&
    (!query || compact([f.title, f.original, f.year].join(' ')).includes(query)));
  filtered.sort((a,b) => {
    if (sort === 'score') return b.score - a.score || a.id-b.id;
    if (sort === 'year') return parseInt(b.year) - parseInt(a.year) || a.id-b.id;
    if (sort === 'classic') return parseInt(a.year) - parseInt(b.year) || a.id-b.id;
    return Number(b.id >= 120)-Number(a.id >= 120) || Number(!!b.new)-Number(!!a.new) || a.id-b.id;
  });
  const title = tab === 'new' ? '最近加入' : tab === 'saved' ? '我的想看' : '我的观影片单';
  $('#shelf-title').textContent = title;
  const total = Math.ceil(filtered.length / pageSize);
  page = Math.max(1, Math.min(page, total));
  $('#count').textContent = '共 ' + filtered.length + ' 部作品' + (total ? ' · 第 ' + page + ' / ' + total + ' 页' : '');
  $$('.nav-tab').forEach(el => {
    el.classList.toggle('active',el.dataset.tab === tab);
    el.setAttribute('aria-pressed',el.dataset.tab === tab);
  });
  $$('.categories button').forEach(el => el.setAttribute('aria-pressed', el.textContent === group));
  const start = (page - 1) * pageSize;
  $('.grid').replaceChildren(...filtered.slice(start, start + pageSize).map(card));
  $('#pager').hidden = total < 2;
  $('#previous').disabled = page === 1;
  $('#next').disabled = page >= total;
  const pages = Array.from({length: total}, (_, i) => new Option('第 ' + (i + 1) + ' 页', i + 1));
  $('#page-number').replaceChildren(...pages);
  $('#page-number').value = String(page);
  $('.empty').hidden = filtered.length !== 0;
  const emptyShelf = tab === 'saved' && !saved.size;
  $('.empty h3').textContent = emptyShelf ? '想看的作品会出现在这里' : '没有找到匹配的作品';
  $('.empty p').textContent = emptyShelf ? '点海报右上角的书签，即可把影片存到这个浏览器的想看清单。' : '可以更换关键词，或查看其他分类。';
}
function chooseTab(value) {
  tab = value; group = '全部'; page = 1; $('#search').value = ''; $('#sort').value='recent'; render();
  $('#shelf').scrollIntoView({block:'start'});
}
function feature(index) {
  featuredIndex = index;
  const film = records.find(f => f.id === featured[index]);
  $('.scene').style.backgroundImage = 'url(' + imageUrl(film) + ')';
  $('.scene').style.backgroundPosition = ['center 63%','center 43%','center 42%'][index];
  $('#hero-title').textContent = film.title;
  $('#hero-en').textContent = film.original;
  $('#hero-blurb').textContent = film.blurb;
  $$('.slides button').forEach((el,i) => el.setAttribute('aria-pressed',i===index));
}
async function init() {
  const response = await fetch('catalog.json');
  if (!response.ok) throw Error('片单加载失败');
  records = await response.json();
  groups.forEach(value => {
    const button = element('button','',value);
    button.onclick = () => { group=value; page=1; render(); };
    $('.categories').append(button);
  });
  featured.forEach((id,i) => {
    const b = element('button');
    b.setAttribute('aria-label','展示精选影片：' + records.find(f=>f.id===id).title);
    b.onclick = () => feature(i); $('.slides').append(b);
  });
  $$('.nav-tab').forEach(el => el.onclick = () => chooseTab(el.dataset.tab));
  $('#reset').onclick = () => chooseTab('all');
  $('#search').oninput = $('#sort').onchange = () => { page=1; render(); };
  $('#previous').onclick = () => turnPage(page - 1);
  $('#next').onclick = () => turnPage(page + 1);
  $('#page-number').onchange = e => turnPage(Number(e.target.value));
  $('#feature-open').onclick = () => showFilm(records.find(f => f.id===featured[featuredIndex]));
  $('#detail-save').onclick = () => toggleSave(selected.id);
  $('.close').onclick = () => $('dialog').close();
  $('dialog').onclick = event => { if (event.target === $('dialog')) $('dialog').close(); };
  $('dialog').onclose = () => { selected = null; };
  feature(0); render();
}
init().catch(() => { $('#count').textContent = '暂时无法加载片单，请刷新页面重试。'; });
