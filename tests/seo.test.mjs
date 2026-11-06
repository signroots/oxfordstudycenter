import test from 'node:test';
import assert from 'node:assert/strict';
import { canonicalUrl, courseSchema, plainDescription, serializeSchema, absoluteImage, SOCIAL_IMAGE } from '../utils/seo.mjs';

test('canonicals discard tracking/search while preserving distinct collection tabs and categories', () => {
  assert.equal(canonicalUrl('/academy/', '?utm_source=whatsapp'), 'https://oxfordstudycenter.com/academy');
  assert.equal(canonicalUrl('/academy/courses', '?category=School+of+Fashion+Design&q=diploma'), 'https://oxfordstudycenter.com/academy/courses/category/School%20of%20Fashion%20Design');
  assert.equal(canonicalUrl('/academy/news', '?tab=blog&utm_source=search'), 'https://oxfordstudycenter.com/academy/news?tab=blog');
  assert.equal(canonicalUrl('/academy/events-gallery', '?tab=gallery'), 'https://oxfordstudycenter.com/academy/events-gallery?tab=gallery');
});
test('descriptions remove markup and fall back for missing content', () => {
  assert.equal(plainDescription('<p>Fashion &amp; design</p>'), 'Fashion & design');
  assert.ok(plainDescription('').includes('women empowerment'));
  assert.ok(plainDescription('A course overview '.repeat(30)).length <= 170);
});
test('course markup uses real data without invented ratings, awards, or offers', () => {
  const schema = courseSchema({ title: 'Fashion Designing', description: 'Learn garment skills.' }, 'https://oxfordstudycenter.com/academy/course/123');
  assert.equal(schema.name, 'Fashion Designing');
  assert.equal(schema.provider.name, 'Oxford Women Empowerment Online & Offline Center');
  for (const key of ['aggregateRating', 'offers', 'award', 'timeRequired']) assert.equal(schema[key], undefined);
  assert.equal(courseSchema(null, ''), null);
});
test('structured-data serialization cannot close its script element', () => {
  const value = { name: '</script><script>alert(1)</script>' };
  const serialized = serializeSchema(value);
  assert.ok(!serialized.includes('<'));
  assert.deepEqual(JSON.parse(serialized), value);
  assert.equal(absoluteImage('javascript:alert(1)'), SOCIAL_IMAGE);
});
