import Chart from 'chart.js/auto';
import { calculateEngagementRate } from './logic.js';

Chart.defaults.color = '#9aa3c0';
Chart.defaults.borderColor = '#232b4a';
Chart.defaults.font.family = 'Manrope, sans-serif';
let bar, donut;

export function renderCharts(posts, stats) {
  bar?.destroy();
  donut?.destroy();
  bar = new Chart(document.querySelector('#bar'), {
    type: 'bar',
    data: {
      labels: posts.map((p) => p.name),
      datasets: [{ data: posts.map(calculateEngagementRate), backgroundColor: '#6d5ce7', borderRadius: 6, maxBarThickness: 40 }],
    },
    options: {
      maintainAspectRatio: false,
      plugins: { legend: { display: false }, tooltip: { callbacks: { label: (c) => `${c.parsed.y.toFixed(2)}%` } } },
      scales: {
        x: { grid: { display: false }, ticks: { callback(v) { const l = this.getLabelForValue(v); return l.length > 14 ? `${l.slice(0, 13)}…` : l; } } },
        y: { beginAtZero: true, ticks: { callback: (v) => `${v}%` } },
      },
    },
  });
  donut = new Chart(document.querySelector('#donut'), {
    type: 'doughnut',
    data: {
      labels: ['Likes', 'Comments', 'Shares'],
      datasets: [{ data: [stats.likes, stats.comments, stats.shares], backgroundColor: ['#6d5ce7', '#4f7df3', '#b7aefb'], borderWidth: 0 }],
    },
    options: { maintainAspectRatio: false, cutout: '70%', plugins: { legend: { position: 'bottom', labels: { usePointStyle: true } } } },
  });
}
