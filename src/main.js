import './styles/style.css';
import './styles/responsive.css';
import { samplePosts } from './modules/data.js';
import { getStats, calculateEngagementRate as rateOf } from './modules/logic.js';
import { renderCharts } from './modules/charts.js';
import { $, refreshIcons, renderKpis, renderTop, renderTable, validate } from './modules/ui.js';

// INTEGRATION POINT: swap for your store and persistence layer.
const state = { posts: [...samplePosts], query: '', sort: '', editing: null };
const form = $('#form');
const modal = $('#modal');

function renderList() {
  const list = state.posts.filter((p) => p.name.toLowerCase().includes(state.query));
  if (state.sort) list.sort((a, b) => ((rateOf(a) ?? -1) - (rateOf(b) ?? -1)) * (state.sort === 'asc' ? 1 : -1));
  renderTable(list, getStats(state.posts).top?.id, state.posts.length);
  refreshIcons();
}

function render() {
  const stats = getStats(state.posts);
  renderKpis(stats);
  renderTop(stats.top);
  renderCharts(state.posts, stats);
  renderList();
}

const subtitles = {
  overview: 'How your posts are performing',
  posts: 'Add, edit and compare your posts',
  analytics: 'Engagement and interaction trends',
  settings: 'Interface preferences',
};

function setMenu(open) {
  document.body.classList.toggle('menu-open', open);
  $('#menu').setAttribute('aria-expanded', open);
}

function route() {
  const view = location.hash.slice(1) in subtitles ? location.hash.slice(1) : 'overview';
  document.querySelectorAll('[data-view]').forEach((el) => { el.hidden = !el.dataset.view.split(' ').includes(view); });
  document.querySelectorAll('nav a').forEach((a) => a.toggleAttribute('aria-current', a.hash === `#${view}`));
  $('#title').textContent = view[0].toUpperCase() + view.slice(1);
  $('#subtitle').textContent = subtitles[view];
  $('.profile').open = false;
  setMenu(false);
}

function search(event) {
  state.query = event.target.value.trim().toLowerCase();
  $('#top-search').value = $('#table-search').value = event.target.value;
  if (event.target.id === 'top-search' && ['#analytics', '#settings'].includes(location.hash)) location.hash = 'posts';
  renderList();
}

function openModal(post) {
  state.editing = post?.id ?? null;
  form.reset();
  form.querySelectorAll('input').forEach((input) => {
    input.removeAttribute('aria-invalid');
    input.nextElementSibling.textContent = '';
    if (post) input.value = post[input.name];
  });
  $('#modal-title').textContent = post ? 'Edit post' : 'Add post';
  modal.showModal();
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!validate(form)) return form.querySelector('[aria-invalid="true"]').focus();
  const data = Object.fromEntries(new FormData(form));
  const values = { name: data.name.trim() };
  ['likes', 'comments', 'shares', 'reach'].forEach((k) => { values[k] = Number(data[k]); });
  // INTEGRATION POINT: create/update the post here. Rate resets until calculated.
  values.engagementRate = null;
  if (state.editing) {
    const post = state.posts.find((p) => p.id === state.editing);
    const changed = ['likes', 'comments', 'shares', 'reach'].some((k) => post[k] !== values[k]);
    if (!changed) delete values.engagementRate;
    Object.assign(post, values);
  } else {
    state.posts.push({ id: Date.now(), ...values });
  }
  modal.close();
  render();
});

$('#rows').addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button) return;
  const id = Number(button.dataset.edit ?? button.dataset.delete);
  const post = state.posts.find((p) => p.id === id);
  if (button.dataset.edit) openModal(post);
  else if (confirm(`Delete “${post.name}”?`)) {
    // INTEGRATION POINT: delete from storage here.
    state.posts = state.posts.filter((p) => p.id !== id);
    render();
  }
});

$('#add').onclick = () => openModal();
$('#cancel').onclick = () => modal.close();
modal.onclick = (e) => { if (e.target === modal) modal.close(); };
$('#top-search').oninput = $('#table-search').oninput = search;
$('#sort').onchange = (e) => { state.sort = e.target.value; renderList(); };
$('#menu').onclick = () => setMenu(!document.body.classList.contains('menu-open'));
$('#scrim').onclick = () => setMenu(false);
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

function showState(name) {
  $('#loading').hidden = name !== 'loading';
  $('#error').hidden = name !== 'error';
  $('#content').hidden = !!name;
}
document.querySelectorAll('[data-state]').forEach((b) => {
  b.onclick = () => {
    showState(b.dataset.state);
    if (b.dataset.state === 'loading') setTimeout(showState, 1500);
  };
});
$('#retry').onclick = () => showState();

window.addEventListener('hashchange', () => { showState(); route(); });
route();
render();
