require('ts-node/register/transpile-only');
const test = require('node:test');
const assert = require('node:assert/strict');
const jwt = require('jsonwebtoken');
const { AdminModel } = require('../src/modules/auth/auth.model.ts');
const { CourseModel } = require('../src/modules/courses/course.model.ts');
const { CourseFeeEnquiryModel } = require('../src/modules/course-fee-enquiries/course-fee-enquiry.model.ts');
const app = require('../src/app.ts').default;

test('public fee enquiry creation and protected populated admin list', async () => {
  const previousSecret = process.env.JWT_SECRET;
  const oldAdminExists = AdminModel.exists;
  const oldCourseExists = CourseModel.exists;
  const oldCreate = CourseFeeEnquiryModel.create;
  const oldEnquiryExists = CourseFeeEnquiryModel.exists;
  const oldFind = CourseFeeEnquiryModel.find;
  const oldCount = CourseFeeEnquiryModel.countDocuments;
  const courseId = '507f1f77bcf86cd799439011';
  let created;
  let forceNoExisting = false;
  const seen = new Set();
  process.env.JWT_SECRET = 'test-secret';
  AdminModel.exists = async () => ({ _id: courseId });
  CourseModel.exists = async ({ _id }) => [courseId, '507f1f77bcf86cd799439013'].includes(_id) ? { _id } : null;
  CourseFeeEnquiryModel.exists = async ({ course, phoneNumber }) => !forceNoExisting && seen.has(`${course}:${phoneNumber}`) ? { _id: courseId } : null;
  CourseFeeEnquiryModel.create = async data => {
    const doc = new CourseFeeEnquiryModel(data);
    await doc.validate();
    const key = `${doc.course}:${doc.phoneNumber}`;
    if (seen.has(key)) throw Object.assign(new Error('duplicate'), { code: 11000 });
    seen.add(key);
    created = doc;
    return doc;
  };
  let receivedFilter;
  let receivedSkip;
  let receivedLimit;
  CourseFeeEnquiryModel.countDocuments = async filter => { assert.deepEqual(filter, receivedFilter); return 3; };
  CourseFeeEnquiryModel.find = filter => { receivedFilter = filter; return ({ sort: sort => ({ skip: skip => ({ limit: limit => ({ populate: path => ({ lean: async () => {
    assert.deepEqual(sort, { createdAt: -1, _id: -1 });
    receivedSkip = skip;
    receivedLimit = limit;
    assert.equal(path, 'course');
    return [
      { fullName: 'Anu', phoneNumber: '1234567890', course: { _id: courseId, courseName: 'Course', mode: ['online', 'offline'], amount: 100, onlineAmount: 0, offlineAmount: 200, hidePriceFromPublic: true } },
      { course: { courseName: 'Legacy', mode: ['online', 'offline'], amount: 300 } },
      { course: null },
    ];
  } }) }) }) }) }); };
  const server = await new Promise(resolve => { const listener = app.listen(0, '127.0.0.1', () => resolve(listener)); });
  const base = `http://127.0.0.1:${server.address().port}/api/course-fee-enquiries`;
  const post = data => fetch(base, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
  try {
    assert.equal((await fetch(base)).status, 401);
    for (const data of [
      { fullName: ' ', phoneNumber: '123', course: courseId },
      { fullName: 'Anu', phoneNumber: '', course: courseId },
      { fullName: 'Anu', phoneNumber: '123', course: 'invalid' },
      { fullName: 'Anu', phoneNumber: '123', course: courseId, email: 'invalid' },
    ]) assert.equal((await post(data)).status, 400);
    assert.equal((await post({ fullName: 'Anu', phoneNumber: '123', course: '507f1f77bcf86cd799439012' })).status, 404);
    const response = await post({ fullName: ' Anu ', phoneNumber: ' 1234567890 ', course: courseId });
    assert.equal(response.status, 201);
    assert.equal(created.fullName, 'Anu');
    assert.equal(created.phoneNumber, '1234567890');
    assert.equal(created.email, undefined);
    assert.equal(created.status, 'pending');
    assert.equal(String(created.course), courseId);
    assert.equal((await post({ fullName: 'Anu', phoneNumber: ' 1234567890 ', course: courseId })).status, 409);
    forceNoExisting = true;
    assert.equal((await post({ fullName: 'Anu', phoneNumber: '1234567890', course: courseId })).status, 409);
    forceNoExisting = false;
    assert.equal((await post({ fullName: 'Anu', phoneNumber: '1234567890', course: '507f1f77bcf86cd799439013' })).status, 201);
    assert.equal((await post({ fullName: 'Anu', phoneNumber: '123', course: courseId, email: 'anu@example.com' })).status, 201);
    assert.equal(created.email, 'anu@example.com');
    const token = jwt.sign({ adminId: courseId }, process.env.JWT_SECRET);
    const list = await fetch(base, { headers: { Authorization: `Bearer ${token}` } });
    assert.equal(list.status, 200);
    const body = await list.json();
    assert.equal(body.data[0].course.courseName, 'Course');
    assert.equal(body.data[0].course.onlineAmount, 0);
    assert.equal(body.data[0].course.offlineAmount, 200);
    assert.equal(body.data[0].course.amount, 100);
    assert.equal(body.data[0].course.hidePriceFromPublic, true);
    assert.equal(body.data[1].course.onlineAmount, 300);
    assert.equal(body.data[1].course.offlineAmount, 300);
    assert.equal(body.data[2].course, null);
    assert.equal(body.data[0].status, 'pending');
    assert.deepEqual(body.pagination, { page: 1, limit: 20, total: 3, totalPages: 1 });
    const filtered = await fetch(`${base}?page=2&limit=2&status=pending`, { headers: { Authorization: `Bearer ${token}` } });
    assert.equal(filtered.status, 200);
    assert.deepEqual((await filtered.json()).pagination, { page: 2, limit: 2, total: 3, totalPages: 2 });
    assert.deepEqual(receivedFilter, { $or: [{ status: 'pending' }, { status: { $exists: false } }, { status: { $type: 'null' } }] });
    assert.equal(receivedSkip, 2);
    assert.equal(receivedLimit, 2);
    const called = await fetch(`${base}?status=called`, { headers: { Authorization: `Bearer ${token}` } });
    assert.equal(called.status, 200);
    assert.deepEqual(receivedFilter, { status: 'called' });
    assert.equal((await fetch(`${base}?course=${courseId}`, { headers: { Authorization: `Bearer ${token}` } })).status, 200);
    assert.deepEqual(receivedFilter, { course: courseId });
    assert.equal((await fetch(`${base}?course=${courseId}&status=pending`, { headers: { Authorization: `Bearer ${token}` } })).status, 200);
    assert.deepEqual(receivedFilter, { course: courseId, $or: [{ status: 'pending' }, { status: { $exists: false } }, { status: { $type: 'null' } }] });
    for (const query of ['page=0', 'page=1.2', 'limit=101', 'status=other', 'course=invalid', 'course=']) {
      assert.equal((await fetch(`${base}?${query}`, { headers: { Authorization: `Bearer ${token}` } })).status, 400);
    }
  } finally {
    AdminModel.exists = oldAdminExists;
    CourseModel.exists = oldCourseExists;
    CourseFeeEnquiryModel.create = oldCreate;
    CourseFeeEnquiryModel.exists = oldEnquiryExists;
    CourseFeeEnquiryModel.find = oldFind;
    CourseFeeEnquiryModel.countDocuments = oldCount;
    if (previousSecret === undefined) delete process.env.JWT_SECRET; else process.env.JWT_SECRET = previousSecret;
    await new Promise(resolve => server.close(resolve));
  }
});

test('only admins can update enquiry status and invalid requests are rejected', async () => {
  const previousSecret = process.env.JWT_SECRET;
  const oldAdminExists = AdminModel.exists;
  const oldUpdate = CourseFeeEnquiryModel.findByIdAndUpdate;
  const id = '507f1f77bcf86cd799439011';
  process.env.JWT_SECRET = 'test-secret';
  AdminModel.exists = async () => ({ _id: id });
  CourseFeeEnquiryModel.findByIdAndUpdate = (enquiryId, update, options) => ({ populate: async path => {
    assert.deepEqual(options, { new: true, runValidators: true });
    assert.equal(path, 'course');
    return enquiryId === id ? { _id: id, status: update.status, course: { courseName: 'Course' } } : null;
  } });
  const server = await new Promise(resolve => { const listener = app.listen(0, '127.0.0.1', () => resolve(listener)); });
  const base = `http://127.0.0.1:${server.address().port}/api/course-fee-enquiries`;
  const token = jwt.sign({ adminId: id }, process.env.JWT_SECRET);
  const patch = (enquiryId, status, authorized = true) => fetch(`${base}/${enquiryId}/status`, { method: 'PATCH', headers: { 'Content-Type': 'application/json', ...(authorized ? { Authorization: `Bearer ${token}` } : {}) }, body: JSON.stringify({ status }) });
  try {
    assert.equal((await patch(id, 'called', false)).status, 401);
    assert.equal((await patch('bad-id', 'called')).status, 400);
    assert.equal((await patch(id, 'other')).status, 400);
    assert.equal((await patch('507f1f77bcf86cd799439012', 'called')).status, 404);
    for (const status of ['pending', 'called', 'cancelled']) {
      const response = await patch(id, status);
      assert.equal(response.status, 200);
      const body = await response.json();
      assert.equal(body.data.status, status);
      assert.equal(body.data.course.courseName, 'Course');
    }
  } finally {
    AdminModel.exists = oldAdminExists;
    CourseFeeEnquiryModel.findByIdAndUpdate = oldUpdate;
    if (previousSecret === undefined) delete process.env.JWT_SECRET; else process.env.JWT_SECRET = previousSecret;
    await new Promise(resolve => server.close(resolve));
  }
});

test('fee enquiries have a unique course and phone index', () => {
  assert.ok(CourseFeeEnquiryModel.schema.indexes().some(([keys, options]) =>
    keys.course === 1 && keys.phoneNumber === 1 && options.unique === true));
});

test('only admins can delete an existing fee enquiry', async () => {
  const previousSecret = process.env.JWT_SECRET;
  const oldAdminExists = AdminModel.exists;
  const oldDelete = CourseFeeEnquiryModel.findByIdAndDelete;
  const id = '507f1f77bcf86cd799439011';
  let deleteCalls = 0;
  process.env.JWT_SECRET = 'test-secret';
  AdminModel.exists = async () => ({ _id: id });
  CourseFeeEnquiryModel.findByIdAndDelete = async enquiryId => {
    deleteCalls++;
    return enquiryId === id ? { _id: id } : null;
  };
  const server = await new Promise(resolve => { const listener = app.listen(0, '127.0.0.1', () => resolve(listener)); });
  const base = `http://127.0.0.1:${server.address().port}/api/course-fee-enquiries`;
  const headers = { Authorization: `Bearer ${jwt.sign({ adminId: id }, process.env.JWT_SECRET)}` };
  try {
    assert.equal((await fetch(`${base}/${id}`, { method: 'DELETE' })).status, 401);
    assert.equal((await fetch(`${base}/invalid`, { method: 'DELETE', headers })).status, 400);
    assert.equal(deleteCalls, 0);
    assert.equal((await fetch(`${base}/507f1f77bcf86cd799439012`, { method: 'DELETE', headers })).status, 404);
    const response = await fetch(`${base}/${id}`, { method: 'DELETE', headers });
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { success: true, message: 'Enquiry deleted successfully' });
    assert.equal(deleteCalls, 2);
  } finally {
    AdminModel.exists = oldAdminExists;
    CourseFeeEnquiryModel.findByIdAndDelete = oldDelete;
    if (previousSecret === undefined) delete process.env.JWT_SECRET; else process.env.JWT_SECRET = previousSecret;
    await new Promise(resolve => server.close(resolve));
  }
});

test('admin export includes all matching enquiries and escapes spreadsheet formulas', async () => {
  const previousSecret = process.env.JWT_SECRET;
  const oldAdminExists = AdminModel.exists;
  const oldFind = CourseFeeEnquiryModel.find;
  const id = '507f1f77bcf86cd799439011';
  process.env.JWT_SECRET = 'test-secret';
  AdminModel.exists = async () => ({ _id: id });
  CourseFeeEnquiryModel.find = filter => {
    assert.deepEqual(filter, { status: 'called', course: id });
    return { sort: sort => {
      assert.deepEqual(sort, { createdAt: -1, _id: -1 });
      return { populate: () => ({ lean: async () => [
        { fullName: '=1+1', phoneNumber: '123', email: 'a@example.com', course: { courseName: 'A, "Course"' }, status: 'called', createdAt: new Date('2026-01-01T00:00:00Z') },
        { fullName: 'Other', phoneNumber: '456', course: null },
      ] }) };
    } };
  };
  const server = await new Promise(resolve => { const listener = app.listen(0, '127.0.0.1', () => resolve(listener)); });
  const base = `http://127.0.0.1:${server.address().port}/api/course-fee-enquiries/export`;
  const headers = { Authorization: `Bearer ${jwt.sign({ adminId: id }, process.env.JWT_SECRET)}` };
  try {
    assert.equal((await fetch(base)).status, 401);
    assert.equal((await fetch(`${base}?status=invalid`, { headers })).status, 400);
    assert.equal((await fetch(`${base}?course=invalid`, { headers })).status, 400);
    const response = await fetch(`${base}?status=called&course=${id}`, { headers });
    assert.equal(response.status, 200);
    assert.match(response.headers.get('content-disposition'), /course-enquiries\.csv/);
    const csv = await response.text();
    assert.match(csv, /"'=1\+1","123","a@example.com","A, ""Course""","called","2026-01-01T00:00:00.000Z"/);
    assert.match(csv, /"Other","456","","","pending",""/);
  } finally {
    AdminModel.exists = oldAdminExists;
    CourseFeeEnquiryModel.find = oldFind;
    if (previousSecret === undefined) delete process.env.JWT_SECRET; else process.env.JWT_SECRET = previousSecret;
    await new Promise(resolve => server.close(resolve));
  }
});
