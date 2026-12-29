require('ts-node/register/transpile-only');
const test = require('node:test');
const assert = require('node:assert/strict');
const jwt = require('jsonwebtoken');
const { AdminModel } = require('../src/modules/auth/auth.model.ts');
const { CourseModel } = require('../src/modules/courses/course.model.ts');
const { EventModel } = require('../src/modules/event/event.model.ts');
const { GalleryModel } = require('../src/modules/gallery/gallery.model.ts');
const { HeroModel } = require('../src/modules/hero/hero.model.ts');
const { NewsModel } = require('../src/modules/news/news.model.ts');
const { InstructorModel } = require('../src/modules/instructor/instructor.model.ts');
const { ContactModel } = require('../src/modules/contact/contact.model.ts');
const { DemoModel } = require('../src/modules/demo/demo.model.ts');
const { EnrollModel } = require('../src/modules/enroll/enroll.model.ts');
const { CourseFeeEnquiryModel } = require('../src/modules/course-fee-enquiries/course-fee-enquiry.model.ts');
const { EventRegistrationModel } = require('../src/modules/event-registrations/event-registration.model.ts');
const app = require('../src/app.ts').default;

test('admin dashboard counts each category and requires authentication', async () => {
  const models = [CourseModel, EventModel, GalleryModel, HeroModel, NewsModel, InstructorModel, ContactModel, DemoModel, EnrollModel, CourseFeeEnquiryModel, EventRegistrationModel];
  const originals = models.map(model => model.countDocuments);
  const oldAdminExists = AdminModel.exists;
  const oldSecret = process.env.JWT_SECRET;
  process.env.JWT_SECRET = 'test-secret';
  AdminModel.exists = async () => ({ _id: '507f1f77bcf86cd799439011' });
  let calls = 0;
  models.forEach((model, index) => { model.countDocuments = async () => { calls++; return index; }; });
  const server = await new Promise(resolve => { const listener = app.listen(0, '127.0.0.1', () => resolve(listener)); });
  const url = `http://127.0.0.1:${server.address().port}/api/admin/dashboard/stats`;
  try {
    assert.equal((await fetch(url)).status, 401);
    assert.equal(calls, 0);
    const token = jwt.sign({ adminId: '507f1f77bcf86cd799439011' }, process.env.JWT_SECRET);
    const response = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { success: true, data: { courses: 0, events: 1, gallery: 2, hero: 3, news: 4, instructors: 5, contacts: 6, demoRequests: 7, enrollments: 8, courseFeeEnquiries: 9, eventRegistrations: 10 } });
    assert.equal(calls, 11);
  } finally {
    models.forEach((model, index) => { model.countDocuments = originals[index]; });
    AdminModel.exists = oldAdminExists;
    if (oldSecret === undefined) delete process.env.JWT_SECRET; else process.env.JWT_SECRET = oldSecret;
    await new Promise(resolve => server.close(resolve));
  }
});
