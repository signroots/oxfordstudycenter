import test from 'node:test';
import assert from 'node:assert/strict';
import { categoryHref, categoryName, imageSource, normalizeCourses, normalizeGallery, normalizeReviews, socialLinks } from '../utils/landingData.mjs';

test('courses preserve API identifiers and real metadata without inventing missing details', () => {
  const result = normalizeCourses({ data: [
    { _id: 'fashion-1', courseName: 'Fashion & Garment Technology', category: { name: 'Fashion Design' }, mode: 'offline', duration: '1 year', image: 'https://example.com/course.jpg' },
    { id: 'beauty-2', title: 'Beauty', category: 'Beauty & Cosmetology' },
    { title: 'Missing identifier' }, { _id: 'missing-title' },
  ] });
  assert.equal(result.length, 2);
  assert.equal(result[0].category, 'Fashion Design');
  assert.equal(result[0].id, 'fashion-1');
  assert.equal(result[0].duration, '1 year');
  assert.equal(result[1].studyMode, '');
  assert.equal(result[1].image, '');
  assert.deepEqual(normalizeCourses({ data: null }), []);
});
test('courses normalize multiple modes and retain optional mode-specific amounts', () => {
  const [course, missing] = normalizeCourses([
    { _id: 'one', courseName: 'Course', category: 'Design', mode: ['online', 'offline'], onlineAmount: 0, offlineAmount: 12500, createdAt: '2026-01-01', updatedAt: '2026-02-01' },
    { _id: 'two', courseName: 'Other', mode: [], onlineAmount: null },
  ]);
  assert.equal(course.studyMode, 'online, offline');
  assert.deepEqual(course.modes, ['online', 'offline']);
  assert.equal(course.onlineAmount, 0);
  assert.equal(course.offlineAmount, 12500);
  assert.equal(course.createdAt, '2026-01-01');
  assert.equal(course.updatedAt, '2026-02-01');
  assert.equal(missing.studyMode, '');
  assert.equal(missing.onlineAmount, null);
  assert.equal(missing.offlineAmount, null);
});
test('category links retain exact names with safe route encoding', () => {
  assert.equal(categoryName({ name: 'Commerce & Finance' }), 'Commerce & Finance');
  assert.equal(categoryHref('Commerce & Finance'), '/courses/category/Commerce%20%26%20Finance');
  assert.equal(categoryHref(''), '/courses');
});
test('gallery supports both legacy images and image entry arrays', () => {
  const result = normalizeGallery({ data: [
    { _id: 'one', image: 'https://example.com/one.jpg', caption: 'Workshop' },
    { id: 'two', image_url: [{ url: 'https://example.com/two.jpg', title: 'Embroidery' }, '/images/three.jpg'] },
  ] });
  assert.equal(result.length, 3);
  assert.equal(result[0].title, 'Workshop');
  assert.equal(result[1].id, 'two');
  assert.equal(result[1].title, 'Embroidery');
  assert.notEqual(result[1].key, result[2].key);
});
test('reviews retain original quotes and never invent ratings or names', () => {
  const result = normalizeReviews({ data: [
    { first_name: 'Test', last_name: 'Reviewer', description: 'Original quote', rating: '4.5' },
    { description: 'A second quote', rating: 8 },
    { description: '' },
  ] });
  assert.equal(result.length, 2);
  assert.equal(result[0].quote, 'Original quote');
  assert.equal(result[0].rating, 4.5);
  assert.equal(result[1].name, 'Anonymous reviewer');
  assert.equal(result[1].rating, null);
});
test('unsafe images and unconfigured social homepages are excluded', () => {
  assert.equal(imageSource('javascript:alert(1)'), '');
  assert.equal(imageSource('//untrusted.example/image.jpg'), '');
  assert.equal(imageSource([{ url: 'https://example.com/image.jpg' }]), 'https://example.com/image.jpg');
  assert.deepEqual(socialLinks({ facebook: 'https://facebook.com', instagram: 'https://instagram.com/oweoc', youtube: 'javascript:alert(1)' }), [['instagram', 'https://instagram.com/oweoc']]);
});
