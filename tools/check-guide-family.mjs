import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = relative => readFileSync(new URL(`../${relative}`, import.meta.url), 'utf8');
const plans = {
  'logo-brand-design-guide': 'logo-design', 'daegu-bbq-restaurant-interior': 'daegu-bbq',
  'hair-salon-branding-interior': '', 'office-branding-interior': 'office',
  'bar-startup-interior-guide': 'bar-startup', 'wine-bar-interior': 'bar-startup',
  'daegu-cafe-interior': '', residential: 'apartment',
  'daegu-commercial-interior': 'daegu-commercial', 'daegu-apartment-interior': 'daegu-apartment',
  'house-remodeling-guide': 'house-remodeling', 'industry-guides': '',
  'daegu-interior-space-branding': 'daegu-interior', 'water-damage-restoration-interior': 'water-damage'
};
const home = read('index.html');
for (const [name, context] of Object.entries(plans)) {
  const file = `${name}.html`;
  const html = read(file);
  assert.match(html, /weco-guide-family\.css\?v=1/, file);
  assert.ok(html.includes(`https://wecocompany.com/${file}`), `${file} retains its published URL.`);
  assert.ok(home.includes(`href="${file}`), `${file} is reachable from the homepage.`);
  assert.equal((html.match(/<h1\b/g) || []).length, 1, file);
  assert.equal((html.match(/class="guide-entry"/g) || []).length, 1, file);
  const link = `index.html${context ? '?inquiry=' + context : ''}#contact`;
  assert.ok(html.includes(`class="guide-primary" href="${link}"`), `${file} preserves its inquiry context.`);
  const shortcut = html.match(/class="guide-secondary" href="#([^"#]+)"/)?.[1];
  assert.ok(shortcut && html.includes(`id="${shortcut}"`), `${file} has a working guide shortcut.`);
  if (html.includes('guide-entry-concept')) assert.match(html, /<figcaption>[^<]+디자인 예시<\/figcaption>/);
  if (html.includes('guide-case-visual')) assert.match(html, /class="local-case-photo local-case-hero"/);
  assert.match(html, /insight-tracking\.js\?v=6/, file);
}
console.log(`PASS: ${Object.keys(plans).length} linked guides preserve inquiry paths, tracking and existing URLs.`);
