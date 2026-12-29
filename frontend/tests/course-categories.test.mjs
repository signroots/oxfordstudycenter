import test from 'node:test';
import assert from 'node:assert/strict';
import { COURSE_CATEGORIES, courseInCategory, findCourseCategory } from '../utils/courseCategories.mjs';

test('main categories match relevant course records', () => {
  assert.deepEqual(COURSE_CATEGORIES.map(category => category.name), ['Fashion Designing', 'Cosmetology', 'Information Technology', 'Others']);
  assert.ok(courseInCategory({ category: 'Fashion Designing', title: 'Diploma' }, findCourseCategory('Fashion Design')));
  assert.ok(courseInCategory({ category: 'Cosmetology', title: 'Diploma' }, findCourseCategory('Beauty')));
  assert.ok(courseInCategory({ category: 'Computer Applications', title: 'Diploma' }, findCourseCategory('IT')));
  assert.ok(!courseInCategory({ category: 'Beauty', title: 'Beautician' }, findCourseCategory('IT')));
  assert.equal(findCourseCategory('Fashion Design and Garment Technology (FDGT)').key, 'fashion');
  assert.equal(findCourseCategory('Advanced Diploma in Cosmetology and Beauty Therapy').key, 'beauty');
  assert.equal(findCourseCategory('Information Technology (IT)').key, 'it');
  assert.ok(courseInCategory({ category: 'FDGT', title: 'Diploma' }, findCourseCategory('Fashion Design')));
  assert.ok(courseInCategory({ category: 'Others', title: 'Diploma' }, findCourseCategory('Others')));
  assert.ok(courseInCategory({ category: 'Other', title: 'Diploma' }, findCourseCategory('other')));
  assert.ok(!courseInCategory({ category: 'Beauty', title: 'Other skills' }, findCourseCategory('Others')));
});
