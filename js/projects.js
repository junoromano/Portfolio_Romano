export const projects = [
  {
    slug: 'pawfectmatch',
    title: 'PawfectMatch',
    summary: 'Database Manager · May 2025–Present',
    image: null,
    cover: ['Full-stack web', '25% lower load times'],
    overview: 'PawfectMatch is a full-stack web project. My work focused on database performance and how data moves through the application.',
    features: ['Database query optimization', 'Data flow improvements', 'Cross-device responsiveness'],
    tech: [],
    role: 'As database manager, I worked with front-end developers to optimize database queries and improve load times and responsiveness.',
    links: [],
  },
  {
    slug: 'career-compass',
    title: 'Career Compass',
    summary: 'A career guidance platform that helps students explore career paths and discover college courses through a short questionnaire.',
    image: {
      src: 'Projects/Screenshot%202026-11-17%20211550.png',
      alt: 'Career Compass homepage with a compass illustration and an invitation to start the questionnaire',
      width: 1917,
      height: 906,
    },
    overview: 'Career Compass is a career guidance platform for students deciding which college courses and career paths to explore.',
    features: ['A short questionnaire about the student', 'College-course suggestions based on their answers'],
    tech: ['Vercel hosting'],
    role: 'Our team built the student-facing career guidance website.',
    links: [
      { label: 'Live Demo', url: 'https://careercompassbu.vercel.app/' },
      { label: 'GitHub', url: 'https://github.com/cmta09052005-bit/career-compass.git' },
    ],
  },
];

export function renderProjectVisual(container, project, loading = 'lazy') {
  if (project.image) {
    const image = document.createElement('img');
    Object.assign(image, project.image);
    image.loading = loading;
    image.decoding = 'async';
    image.className = 'project-cover project-screenshot';
    container.replaceChildren(image);
    return;
  }

  const cover = document.createElement('div');
  cover.className = 'project-cover';
  const category = document.createElement('span');
  const name = document.createElement('strong');
  const result = document.createElement('span');
  [category.textContent, result.textContent] = project.cover;
  name.textContent = project.title;
  cover.append(category, name, result);
  container.replaceChildren(cover);
}

export function appendProjectLinks(container, links) {
  links.forEach(({ label, url }) => {
    const link = document.createElement('a');
    link.className = 'button';
    link.textContent = label;
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    container.append(link);
  });
}
