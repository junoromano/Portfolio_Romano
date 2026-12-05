import { technologyGroups } from './technologies.js';

const hobbies = [
  {
    title: 'Valorant',
    url: 'https://playvalorant.com',
    image: { src: 'public/hobbies/valorant.jpg', alt: 'Valorant artwork featuring Jett and other agents', width: 1720, height: 2536 },
  },
  {
    title: 'Mobile Legends: Bang Bang',
    url: 'https://m.mobilelegends.com',
    image: { src: 'public/hobbies/mlbb.jpg', alt: 'Mobile Legends: Bang Bang artwork featuring an armored character and the game logo', width: 554, height: 554 },
  },
  {
    title: 'Call of Duty: Mobile',
    url: 'https://www.callofduty.com/mobile',
    image: { src: 'public/hobbies/codm.jpg', alt: 'Call of Duty: Mobile artwork featuring a skull-masked soldier', width: 460, height: 460 },
  },
];

export function renderTechnologies(panel) {
  technologyGroups.forEach(({ title, items }) => {
    const group = document.createElement('section');
    const heading = document.createElement('h4');
    heading.textContent = title;
    const list = document.createElement('ul');
    list.className = 'skill-grid';

    items.forEach(({ name, image, alt = '', monogram }) => {
      const item = document.createElement('li');
      item.className = 'card skill card-hover';
      const icon = document.createElement('span');
      icon.className = image ? 'icon-tile' : 'skill-monogram';
      if (!alt) icon.setAttribute('aria-hidden', 'true');
      if (image) {
        const img = document.createElement('img');
        Object.assign(img, { src: image, width: 36, height: 36, alt, loading: 'lazy' });
        icon.append(img);
      } else {
        icon.textContent = monogram;
      }
      const label = document.createElement('span');
      label.textContent = name;
      item.append(icon, label);
      list.append(item);
    });

    group.append(heading, list);
    panel.append(group);
  });
}

export function renderHobbies(grid) {
  hobbies.forEach(({ title, url, image }) => {
    const card = document.createElement('article');
    card.className = 'card card-hover hobby-card';
    const content = document.createElement('a');
    Object.assign(content, { href: url, target: '_blank', rel: 'noopener noreferrer' });

    const thumbnail = document.createElement('img');
    thumbnail.className = 'hobby-thumbnail';
    Object.assign(thumbnail, { ...image, loading: 'lazy', decoding: 'async' });

    const copy = document.createElement('div');
    copy.className = 'hobby-copy';
    const label = document.createElement('small');
    label.textContent = 'Gaming';
    const heading = document.createElement('h3');
    heading.textContent = title;
    const detail = document.createElement('p');
    detail.textContent = 'Visit site ↗';
    detail.setAttribute('aria-label', 'Visit official site (opens in a new tab)');
    copy.append(label, heading, detail);
    const frame = document.createElement('div');
    frame.className = 'hobby-image-frame';
    frame.append(thumbnail);
    content.append(frame, copy);
    card.append(content);
    grid.append(card);
  });
}
