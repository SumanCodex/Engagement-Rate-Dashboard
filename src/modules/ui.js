import { createIcons, icons } from 'lucide';
import { calculateEngagementRate as rateOf } from './logic.js';

export const $ = (selector) => document.querySelector(selector);
export const refreshIcons = () => createIcons({ icons });

const num = (n) => n.toLocaleString('en-US');
const pct = (r) => (r === null ? 'Pending' : `${r.toFixed(2)}%`);
const esc = (s) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export function renderKpis(s) {
  const cards = [
    ['Total Posts', num(s.count), 'file-text', 'Posts being tracked'],
    ['Total Reach', num(s.reach), 'users', 'Accounts reached'],
    ['Total Interactions', num(s.likes + s.comments + s.shares), 'heart', 'Likes, comments and shares'],
    ['Overall Engagement Rate', pct(s.rate), 'trending-up', 'Average across rated posts'],
  ];
  $('#kpis').innerHTML = cards.map(([label, value, icon, note]) =>
    `<article class="card"><p>${label}<i data-lucide="${icon}"></i></p><strong>${value}</strong><small>${note}</small></article>`).join('');
}

export function renderTop(p) {
  $('#top').innerHTML = !p ? '<p class="muted">Add a rated post to see your top performer.</p>' : `
    <div><span class="badge"><i data-lucide="trophy"></i>Top Performer</span><h2>${esc(p.name)}</h2></div>
    <div class="rate"><strong>${pct(rateOf(p))}</strong><small>Engagement rate</small></div>
    <dl>${['likes', 'comments', 'shares', 'reach'].map((k) => `<div><dt>${k[0].toUpperCase() + k.slice(1)}</dt><dd>${num(p[k])}</dd></div>`).join('')}</dl>`;
}

export function renderTable(posts, topId, total) {
  $('#rows').innerHTML = posts.map((p) => `
    <tr class="${p.id === topId ? 'best' : ''}">
      <td>${esc(p.name)}</td><td>${num(p.likes)}</td><td>${num(p.comments)}</td><td>${num(p.shares)}</td><td>${num(p.reach)}</td>
      <td>${pct(rateOf(p))}</td>
      <td><button class="icon" data-edit="${p.id}" aria-label="Edit ${esc(p.name)}"><i data-lucide="pencil"></i></button>
      <button class="icon" data-delete="${p.id}" aria-label="Delete ${esc(p.name)}"><i data-lucide="trash-2"></i></button></td>
    </tr>`).join('');
  $('#empty').hidden = posts.length > 0;
  $('#empty').textContent = total ? 'No posts match your search.' : 'No posts yet. Select “Add New Post” to start tracking.';
}

export function validate(form) {
  let ok = true;
  for (const input of form.querySelectorAll('input')) {
    const value = input.value.trim();
    const min = Number(input.min);
    const valid = input.type === 'text' ? value !== '' : value !== '' && Number.isInteger(+value) && +value >= min;
    input.setAttribute('aria-invalid', !valid);
    input.nextElementSibling.textContent = valid ? '' : input.type === 'text' ? 'Enter a post name' : `Enter a whole number, ${min} or more`;
    ok &&= valid;
  }
  return ok;
}
