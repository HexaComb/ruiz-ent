import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { serviceAreas, serviceAreaPath } from '../src/data/service-areas.ts';
import { canonicalPath, serializeSchema, organizationSchema } from '../src/lib/seo.ts';

test('coverage matches the six supplied Google profile cities, with Kingsburg first', () => {
  assert.deepEqual(serviceAreas.map(area => area.name), ['Kingsburg', 'Fresno', 'Madera', 'Visalia', 'Fowler', 'Hanford']);
  assert.equal(new Set(serviceAreas.map(area => area.slug)).size, 6);
  assert.equal(organizationSchema.areaServed.length, 6);
  assert.equal(organizationSchema['@type'], 'Organization');
  assert.equal('address' in organizationSchema, false);
});
test('each service area has individual editorial content and an official planning resource', () => {
  for (const field of ['title', 'description', 'intro', 'planning', 'resource']) {
    assert.equal(new Set(serviceAreas.map(area => JSON.stringify(area[field]))).size, 6, `${field} is unique`);
  }
  for (const area of serviceAreas) {
    assert.ok(area.description.length <= 165);
    assert.ok(area.intro.length > 200);
    assert.ok(area.planning.length > 200);
    assert.ok(area.resource.text.length > 200);
    assert.equal(area.checklist.length, 3);
    assert.equal(area.questions.length, ['kingsburg', 'fresno'].includes(area.slug) ? 4 : 2);
    assert.ok(new URL(area.resource.url).hostname.endsWith('.gov') || new URL(area.resource.url).hostname === 'www.fowlercity.org');
    assert.equal(serviceAreaPath(area.slug), `/service-areas/${area.slug}/`);
  }
});
test('canonicals normalize trailing slashes and JSON-LD cannot terminate its script', () => {
  assert.equal(canonicalPath('/'), '/');
  assert.equal(canonicalPath('/service-areas/kingsburg'), '/service-areas/kingsburg/');
  assert.equal(canonicalPath('/service-areas/kingsburg/'), '/service-areas/kingsburg/');
  assert.equal(serializeSchema({ text: '</script>' }).includes('<'), false);
});
test('public summary matches coverage and does not retain withdrawn areas', () => {
  const summary = fs.readFileSync(new URL('../public/llms.txt', import.meta.url), 'utf8');
  for (const area of serviceAreas) assert.ok(summary.includes(serviceAreaPath(area.slug)));
  assert.doesNotMatch(summary, /Modesto|Selma|Clovis|Chowchilla|Merced|Atwater|Turlock/);
});


test('city pages keep visitors on-page for estimates and prioritize Kingsburg proof', () => {
  const city = fs.readFileSync(new URL('../src/pages/service-areas/[city].astro', import.meta.url), 'utf8');
  assert.match(city, /<QuoteBuilder defaultCity=\{area\.name\}/);
  assert.match(city, /href="#quote-builder"/);
  assert.doesNotMatch(city, /href="\/#quote-builder"/);
  assert.match(city, /area\.slug === 'kingsburg'/);
  assert.match(city, /city-proof-photos/);
  const form = fs.readFileSync(new URL('../src/components/QuoteBuilder.astro', import.meta.url), 'utf8');
  assert.match(form, /data-service-city=\{defaultCity\.toLowerCase\(\)\}/);
  assert.match(form, /value=\{defaultCity\}/);
});

test('Fresno answers estimate questions and is linked from both directories', () => {
  const fresno = serviceAreas.find(area => area.slug === 'fresno');
  assert.match(fresno.title, /Fresno Concrete Contractor/);
  const questions = fresno.questions.map(item => item.question).join(' ');
  for (const topic of ['driveway', 'patio', 'masonry', 'sidewalk']) assert.ok(questions.includes(topic));
  for (const directory of ['services', 'service-areas']) {
    const source = fs.readFileSync(new URL('../src/pages/' + directory + '/index.astro', import.meta.url), 'utf8');
    assert.ok(source.includes('href="/service-areas/fresno/"'));
  }
});
