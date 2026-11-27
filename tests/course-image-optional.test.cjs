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

test('hidden course prices are only available on authenticated admin endpoints', async () => {
  const oldSecret = process.env.JWT_SECRET;
  const oldExists = AdminModel.exists;
  const oldFind = CourseModel.find;
  const oldFindById = CourseModel.findById;
  const hidden = { ...course, mode: ['online', 'offline'], onlineAmount: 0, offlineAmount: 200, hidePriceFromPublic: true };
  process.env.JWT_SECRET = 'test-secret';
  AdminModel.exists = async () => ({ _id: '507f1f77bcf86cd799439011' });
  CourseModel.find = () => ({ sort: () => ({ lean: async () => [hidden] }) });
  CourseModel.findById = () => ({ lean: async () => hidden });
  const server = await new Promise(resolve => { const listener = app.listen(0, '127.0.0.1', () => resolve(listener)); });
  try {
    const base = `http://127.0.0.1:${server.address().port}/api/courses`;
    const id = '507f1f77bcf86cd799439011';
    for (const path of ['', '/category/General', `/${id}`]) {
      const response = await fetch(base + path);
      const body = await response.json();
      const data = Array.isArray(body.data) ? body.data[0] : body.data;
      for (const key of ['amount', 'onlineAmount', 'offlineAmount', 'hidePriceFromPublic']) assert.equal(Object.hasOwn(data, key), false);
    }
    assert.equal((await fetch(`${base}/admin/all`)).status, 401);
    assert.equal((await fetch(`${base}/admin/${id}`)).status, 401);
    const token = jwt.sign({ adminId: id }, process.env.JWT_SECRET);
    for (const path of ['/admin/all', `/admin/${id}`]) {
      const response = await fetch(base + path, { headers: { Authorization: `Bearer ${token}` } });
      const body = await response.json();
      const data = Array.isArray(body.data) ? body.data[0] : body.data;
      assert.equal(response.status, 200);
      assert.equal(data.hidePriceFromPublic, true);
      assert.equal(data.amount, 100);
      assert.equal(data.onlineAmount, 0);
      assert.equal(data.offlineAmount, 200);
    }
    for (const value of ['true', 'false']) {
      const model = new CourseModel({ ...course, hidePriceFromPublic: value });
      await model.validate();
      assert.equal(model.hidePriceFromPublic, value === 'true');
    }
  } finally {
    AdminModel.exists = oldExists;
    CourseModel.find = oldFind;
    CourseModel.findById = oldFindById;
    if (oldSecret === undefined) delete process.env.JWT_SECRET; else process.env.JWT_SECRET = oldSecret;
    await new Promise(resolve => server.close(resolve));
  }
});

test('course read APIs return prices by mode, including legacy courses', async () => {
  const oldFindById = CourseModel.findById;
  const oldFind = CourseModel.find;
  const records = [
    { ...course, amount: 0, mode: ['online', 'offline'], onlineAmount: 0, offlineAmount: 200 },
    { ...course, mode: ['online', 'offline'] },
    { ...course, mode: ['offline'] },
    { ...course, amount: 0, mode: ['online', 'offline'] },
  ];
  CourseModel.findById = () => ({ lean: async () => records[0] });
  CourseModel.find = () => ({ sort: () => ({ lean: async () => records }) });
  const server = await new Promise(resolve => { const listener = app.listen(0, '127.0.0.1', () => resolve(listener)); });
  try {
    const base = `http://127.0.0.1:${server.address().port}/api/courses`;
    const single = await (await fetch(`${base}/507f1f77bcf86cd799439011`)).json();
    assert.equal(single.data.onlineAmount, 0);
    assert.equal(single.data.offlineAmount, 200);
    assert.equal(single.data.amount, 0);
    for (const path of ['', '/category/General']) {
      const list = await (await fetch(base + path)).json();
      assert.equal(list.data[1].onlineAmount, 100);
      assert.equal(list.data[1].offlineAmount, 100);
      assert.equal(list.data[1].amount, 100);
      assert.equal(list.data[2].onlineAmount, undefined);
      assert.equal(list.data[2].offlineAmount, 100);
      assert.equal(list.data[3].amount, 0);
      assert.equal(list.data[3].onlineAmount, 0);
      assert.equal(list.data[3].offlineAmount, 0);
    }
    CourseModel.findById = () => ({ lean: async () => null });
    assert.equal((await (await fetch(`${base}/507f1f77bcf86cd799439011`)).json()).data, null);
  } finally {
    CourseModel.findById = oldFindById;
    CourseModel.find = oldFind;
    await new Promise(resolve => server.close(resolve));
  }
});

test('zero prices are accepted in multipart create and edit for every course mode', async () => {
  const oldSecret = process.env.JWT_SECRET;
  const oldExists = AdminModel.exists;
  const oldCreate = courseService.createCourse;
  const oldUpdate = courseService.updateCourse;
  process.env.JWT_SECRET = 'test-secret';
  AdminModel.exists = async () => ({ _id: '507f1f77bcf86cd799439011' });
  courseService.createCourse = async data => {
    const model = new CourseModel(data);
    await model.validate();
    return model;
  };
  courseService.updateCourse = async (_id, data) => {
    const model = new CourseModel({ ...course, ...data });
    await model.validate();
    return model;
  };
  const server = await new Promise(resolve => { const listener = app.listen(0, '127.0.0.1', () => resolve(listener)); });
  try {
    const token = jwt.sign({ adminId: '507f1f77bcf86cd799439011' }, process.env.JWT_SECRET);
    const url = `http://127.0.0.1:${server.address().port}/api/courses`;
    for (const modes of [['online'], ['offline'], ['online', 'offline']]) {
      for (const method of ['POST', 'PUT']) {
        const form = new FormData();
        for (const key of ['courseName', 'category', 'description', 'duration']) form.append(key, course[key]);
        for (const mode of modes) {
          form.append('mode', mode);
          form.append(`${mode}Amount`, '0');
        }
        form.append('amount', '0');
        const response = await fetch(method === 'POST' ? url : `${url}/507f1f77bcf86cd799439011`, { method, headers: { Authorization: `Bearer ${token}` }, body: form });
        const body = await response.json();
        assert.equal(response.status, method === 'POST' ? 201 : 200);
        assert.equal(body.data.amount, 0);
        for (const mode of modes) assert.equal(body.data[`${mode}Amount`], 0);
      }
    }
  } finally {
    AdminModel.exists = oldExists;
    courseService.createCourse = oldCreate;
    courseService.updateCourse = oldUpdate;
    if (oldSecret === undefined) delete process.env.JWT_SECRET; else process.env.JWT_SECRET = oldSecret;
    await new Promise(resolve => server.close(resolve));
  }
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

test('hybrid course prices survive multipart creation and updates', async () => {
  const oldSecret = process.env.JWT_SECRET;
  const oldExists = AdminModel.exists;
  const oldCreate = courseService.createCourse;
  const oldUpdate = courseService.updateCourse;
  process.env.JWT_SECRET = 'test-secret';
  AdminModel.exists = async () => ({ _id: '507f1f77bcf86cd799439011' });
  courseService.createCourse = async data => {
    const model = new CourseModel(data);
    await model.validate();
    return model;
  };
  courseService.updateCourse = async (_id, data) => {
    const model = new CourseModel({ ...course, mode: ['online', 'offline'], onlineAmount: 100, offlineAmount: 200, ...data });
    await model.validate();
    return model;
  };
  const server = await new Promise(resolve => { const listener = app.listen(0, '127.0.0.1', () => resolve(listener)); });
  try {
    const token = jwt.sign({ adminId: '507f1f77bcf86cd799439011' }, process.env.JWT_SECRET);
    const url = `http://127.0.0.1:${server.address().port}/api/courses`;
    const form = new FormData();
    for (const key of ['courseName', 'category', 'description', 'duration']) form.append(key, course[key]);
    form.append('mode', 'online');
    form.append('mode', 'offline');
    form.append('onlineAmount', '100');
    form.append('offlineAmount', '200');
    form.append('amount', 'NaN');
    form.append('hidePriceFromPublic', 'true');
    const response = await fetch(url, { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: form });
    const body = await response.json();
    assert.equal(response.status, 201);
    assert.deepEqual(body.data.mode, ['online', 'offline']);
    assert.equal(body.data.onlineAmount, 100);
    assert.equal(body.data.offlineAmount, 200);
    assert.equal(body.data.amount, undefined);
    assert.equal(body.data.hidePriceFromPublic, true);

    const update = await fetch(`${url}/507f1f77bcf86cd799439011`, { method: 'PUT', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ onlineAmount: 0, offlineAmount: 250 }) });
    const updated = await update.json();
    assert.equal(update.status, 200);
    assert.equal(updated.data.onlineAmount, 0);
    assert.equal(updated.data.offlineAmount, 250);

    const editForm = new FormData();
    editForm.append('onlineAmount', '150');
    editForm.append('offlineAmount', '300');
    editForm.append('amount', 'NaN');
    editForm.append('hidePriceFromPublic', 'false');
    const edit = await fetch(`${url}/507f1f77bcf86cd799439011`, { method: 'PUT', headers: { Authorization: `Bearer ${token}` }, body: editForm });
    const edited = await edit.json();
    assert.equal(edit.status, 200);
    assert.equal(edited.data.onlineAmount, 150);
    assert.equal(edited.data.offlineAmount, 300);
    assert.equal(edited.data.amount, 100);
    assert.equal(edited.data.hidePriceFromPublic, false);
    assert.equal(edited.data.courseName, course.courseName);
  } finally {
    AdminModel.exists = oldExists;
    courseService.createCourse = oldCreate;
    courseService.updateCourse = oldUpdate;
    if (oldSecret === undefined) delete process.env.JWT_SECRET; else process.env.JWT_SECRET = oldSecret;
    await new Promise(resolve => server.close(resolve));
  }
});
