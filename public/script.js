const grid = document.getElementById('projectGrid');
const API_BASE = 'https://roshini-portfolio-0fuq.onrender.com';
const filters = document.getElementById('filters');
let projects = [];
document.getElementById('year').textContent = new Date().getFullYear();

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safeUrl = u => /^https?:\/\//.test(u || '') ? u : null;


function render(list) {
  if (!list.length) {
    grid.innerHTML = '<p class="muted">No projects to show yet.</p>';
    return;
  }

  grid.innerHTML = list.map(p => `
    <article class="card ${p.featured ? 'featured' : ''}">
      ${p.featured ? '<span class="featured-label">✦ Featured Project</span>' : ''}

      <div class="project-content">
        <h3>${esc(p.title)}</h3>
        <p>${esc(p.description)}</p>
      </div>

      <div class="tags">
        ${(p.tech || []).map(t => `<span>${esc(t)}</span>`).join('')}
      </div>

      <div class="links">
        ${safeUrl(p.liveUrl)
          ? `<a class="project-btn primary" href="${esc(p.liveUrl)}" target="_blank" rel="noopener noreferrer">Live Demo ↗</a>`
          : ''}

        ${safeUrl(p.repoUrl)
          ? `<a class="project-btn secondary" href="${esc(p.repoUrl)}" target="_blank" rel="noopener noreferrer">GitHub ↗</a>`
          : ''}
      </div>
    </article>
  `).join('');
}


function renderFilters() {
  const techs = ['All', ...new Set(projects.flatMap(p => p.tech || []))];
  filters.innerHTML = techs.map((t, i) => `<button class="${i === 0 ? 'active' : ''}" data-t="${esc(t)}">${esc(t)}</button>`).join('');
}

filters.addEventListener('click', e => {
  const t = e.target.dataset.t;
  if (!t) return;
  filters.querySelectorAll('button').forEach(b => b.classList.toggle('active', b === e.target));
  render(t === 'All' ? projects : projects.filter(p => (p.tech || []).includes(t)));
});

fetch(`${API_BASE}/api/projects`)
  .then(r => { if (!r.ok) throw new Error(); return r.json(); })
  .then(data => { projects = data; renderFilters(); render(projects); })
  .catch(() => { grid.innerHTML = '<p class="muted">Could not load projects right now.</p>'; });

document.getElementById('contactForm').addEventListener('submit', async e => {
  e.preventDefault();
  const status = document.getElementById('formStatus');
  status.textContent = 'Sending…';
  try {
    const res = await fetch(`${API_BASE}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(Object.fromEntries(new FormData(e.target)))
    });
    const body = await res.json();
    if (!res.ok) throw new Error(body.error);
    e.target.reset();
    status.textContent = 'Thanks! Your message was sent.';
  } catch (err) {
    status.textContent = err.message || 'Something went wrong. Please try again.';
  }
});
