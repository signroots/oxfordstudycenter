import test from 'node:test';
import assert from 'node:assert/strict';
import { academyResourcePlan } from '../utils/academyResourcePlan.mjs';

test('pages request only the collections they use', () => {
  assert.deepEqual(academyResourcePlan('/'), ['courses', 'gallery']);
  assert.deepEqual(academyResourcePlan('/courses/category/'), ['categories']);
  assert.deepEqual(academyResourcePlan('/courses/category/Fashion'), ['categories', 'courses']);
  assert.deepEqual(academyResourcePlan('/about'), ['categories', 'gallery', 'instructors']);
  assert.deepEqual(academyResourcePlan('/events'), ['categories', 'events']);
  assert.deepEqual(academyResourcePlan('/gallery'), ['categories', 'gallery']);
  assert.deepEqual(academyResourcePlan('/news'), ['categories', 'news']);
  assert.deepEqual(academyResourcePlan('/news', '?tab=blog'), ['categories', 'blog']);
  assert.deepEqual(academyResourcePlan('/contact'), ['categories']);
  assert.deepEqual(academyResourcePlan('/event/123'), ['categories']);
});
