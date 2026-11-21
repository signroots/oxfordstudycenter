require('ts-node/register/transpile-only');
const test = require('node:test');
const assert = require('node:assert/strict');
const jwt = require('jsonwebtoken');
const { AdminModel } = require('../src/modules/auth/auth.model.ts');
const courseService = require('../src/modules/courses/course.service.ts');
const app = require('../src/app.ts').default;

test('admin routes require a valid token and existing admin while public courses remain available', async () => {
  const previousSecret = process.env.JWT_SECRET;
  const oldExists = AdminModel.exists;
  const oldList = courseService.getCourses;
  const oldUpdate = courseService.updateCourse;
  process.env.JWT_SECRET = 'test-secret';
  AdminModel.exists = async () => null;
  courseService.getCourses = async () => [];
  courseService.updateCourse = async (_id, data) => data;
  const server = await new Promise(resolve => { const listener = app.listen(0, '127.0.0.1', () => resolve(listener)); });
  const base = `http://127.0.0.1:${server.address().port}`;
  try {
    for (const [method, path] of [['PUT','/api/courses/123'], ['POST','/api/instructors'], ['POST','/api/admin/register'], ['GET','/api/demo'], ['GET','/api/enroll'], ['GET','/api/contact-management']]) {
      assert.equal((await fetch(base + path, { method })).status, 401, `${method} ${path}`);
    }
    assert.equal((await fetch(base + '/api/courses')).status, 200);
    const token = jwt.sign({ adminId: '507f1f77bcf86cd799439011' }, process.env.JWT_SECRET);
    const edit = () => fetch(base + '/api/courses/123', { method: 'PUT', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ courseName: 'Updated' }) });
    assert.equal((await edit()).status, 401, 'deleted admin');
    AdminModel.exists = async () => ({ _id: '507f1f77bcf86cd799439011' });
    const response = await edit();
    assert.equal(response.status, 200);
    assert.equal((await response.json()).data.courseName, 'Updated');
  } finally {
    AdminModel.exists = oldExists;
    courseService.getCourses = oldList;
    courseService.updateCourse = oldUpdate;
    if (previousSecret === undefined) delete process.env.JWT_SECRET; else process.env.JWT_SECRET = previousSecret;
    await new Promise(resolve => server.close(resolve));
  }
});
