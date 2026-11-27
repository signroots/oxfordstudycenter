require('ts-node/register/transpile-only');
const test = require('node:test');
const assert = require('node:assert/strict');
const jwt = require('jsonwebtoken');
const { CourseModel } = require('../src/modules/courses/course.model.ts');
const { AdminModel } = require('../src/modules/auth/auth.model.ts');
const courseService = require('../src/modules/courses/course.service.ts');
const app = require('../src/app.ts').default;

const course = { courseName: 'Course', category: 'General', description: 'Description', duration: '1 day', mode: ['online'], amount: 100 };

test('course model accepts an omitted image and preserves an uploaded image', async () => {
  const withoutImage = new CourseModel(course);
  const withImage = new CourseModel({ ...course, image: 'https://example.com/course.jpg' });
  await withoutImage.validate();
  await withImage.validate();
  assert.equal(withoutImage.image, undefined);
  assert.equal(withImage.image, 'https://example.com/course.jpg');
});

test('admin can create a course using multipart form data without an image', async () => {
  const oldSecret = process.env.JWT_SECRET;
  const oldExists = AdminModel.exists;
  const oldCreate = courseService.createCourse;
  process.env.JWT_SECRET = 'test-secret';
  AdminModel.exists = async () => ({ _id: '507f1f77bcf86cd799439011' });
  courseService.createCourse = async data => {
    const model = new CourseModel(data);
    await model.validate();
    return model;
  };
  const server = await new Promise(resolve => { const listener = app.listen(0, '127.0.0.1', () => resolve(listener)); });
  try {
    const form = new FormData();
    for (const [key, value] of Object.entries(course)) form.append(key, Array.isArray(value) ? value[0] : String(value));
    const token = jwt.sign({ adminId: '507f1f77bcf86cd799439011' }, process.env.JWT_SECRET);
    const response = await fetch(`http://127.0.0.1:${server.address().port}/api/courses`, { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: form });
    const body = await response.json();
    assert.equal(response.status, 201);
    assert.equal(body.success, true);
    assert.equal(body.data.courseName, course.courseName);
    assert.equal(body.data.image, undefined);
  } finally {
    AdminModel.exists = oldExists;
    courseService.createCourse = oldCreate;
    if (oldSecret === undefined) delete process.env.JWT_SECRET; else process.env.JWT_SECRET = oldSecret;
    await new Promise(resolve => server.close(resolve));
  }
});
