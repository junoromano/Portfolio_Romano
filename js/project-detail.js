import { projects, renderProjectVisual, appendProjectLinks } from './projects.js';
import { setupMotion } from './motion.js?v=8';

const slug = new URLSearchParams(location.search).get('slug');
const project = projects.find((entry) => entry.slug === slug);
const article = document.querySelector('.project-detail article');

function fillList(selector, values) {
  const list = article.querySelector(selector);
  values.forEach((value) => {
    const item = document.createElement('li');
    item.textContent = value;
    list.append(item);
  });
  list.hidden = values.length === 0;
}

if (project) {
  document.title = project.title + ' | Juno Romano';
  article.querySelector('.project-detail-copy').dataset.project = project.slug;
  document.querySelector('.project-back').href = './?from-project=' + encodeURIComponent(slug) + '#projects';
  article.querySelector('h1').textContent = project.title;
  article.querySelector('[data-project-description]').textContent = project.overview;
  article.querySelector('[data-project-role]').textContent = project.role;
  article.querySelector('[data-tech-count]').textContent = project.tech.length;
  article.querySelector('[data-feature-count]').textContent = project.features.length;
  article.querySelector('[data-no-tech]').hidden = project.tech.length > 0;
  fillList('[data-project-tech]', project.tech);
  fillList('[data-project-features]', project.features);
  renderProjectVisual(article.querySelector('[data-project-visual]'), project, 'eager');

  const links = article.querySelector('[data-project-links]');
  appendProjectLinks(links, project.links);
  if (!project.links.length) {
    const unavailable = document.createElement('button');
    unavailable.type = 'button';
    unavailable.className = 'button';
    unavailable.disabled = true;
    unavailable.textContent = 'No Link';
    links.append(unavailable);
  }

  article.hidden = false;
  document.documentElement.classList.add('js');
  setupMotion();
} else {
  document.querySelector('[data-project-missing]').hidden = false;
}
