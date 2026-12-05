import { cp, mkdir, stat } from 'node:fs/promises';

const output = new URL('./dist/', import.meta.url);
const files = [
  'index.html', 'project.html', 'Style.css', 'js', 'assets',
  'Certificates', 'MyPicture', 'Projects', 'icons',
  'node_modules/framer-motion/dist/dom.js',
  'node_modules/lenis/dist/lenis.min.js',
];
const hobbies = new URL('./public/hobbies', import.meta.url);
if ((await stat(hobbies, { throwIfNoEntry: false }))?.isDirectory()) {
  files.push('public/hobbies');
}

await mkdir(output, { recursive: true });
await Promise.all(files.map((path) => cp(
  new URL(path, import.meta.url),
  new URL(path, output),
  { recursive: true },
)));
