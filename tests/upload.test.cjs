require('ts-node/register/transpile-only');
const test = require('node:test');
const assert = require('node:assert/strict');
const { Writable } = require('node:stream');
const express = require('express');
const cloudinary = require('cloudinary').v2;
const { upload } = require('../src/middleware/upload.middleware.ts');

test('upload middleware returns the Cloudinary URL and reports missing credentials', async () => {
  const oldUpload = cloudinary.uploader.upload_stream;
  const keys = ['CLOUDINARY_CLOUD_NAME', 'CLOUDINARY_API_KEY', 'CLOUDINARY_API_SECRET', 'CLOUDINARY_UPLOAD_FOLDER'];
  const previous = keys.map(key => process.env[key]);
  const app = express();
  app.post('/upload', upload.single('image'), (req, res) => res.json({ location: req.file.location }));
  app.use((err, _req, res, _next) => res.status(500).json({ message: err.message }));
  const server = await new Promise(resolve => { const listener = app.listen(0, '127.0.0.1', () => resolve(listener)); });
  async function send() {
    const data = new FormData();
    data.append('image', new Blob(['image']), 'test.png');
    const response = await fetch(`http://127.0.0.1:${server.address().port}/upload`, { method: 'POST', body: data });
    return { status: response.status, body: await response.json() };
  }
  try {
    keys.forEach(key => delete process.env[key]);
    const missing = await send();
    assert.equal(missing.status, 500);
    assert.match(missing.body.message, /credentials are not configured/);
    keys.forEach(key => { process.env[key] = 'test'; });
    cloudinary.uploader.upload_stream = (options, callback) => {
      assert.equal(options.folder, 'test');
      return new Writable({
      write(_chunk, _encoding, done) { done(); },
      final(done) { callback(null, { secure_url: 'https://example.com/image.png', public_id: 'oxford/test' }); done(); },
      });
    };
    const success = await send();
    assert.equal(success.status, 200);
    assert.equal(success.body.location, 'https://example.com/image.png');
  } finally {
    cloudinary.uploader.upload_stream = oldUpload;
    keys.forEach((key, index) => previous[index] === undefined ? delete process.env[key] : process.env[key] = previous[index]);
    await new Promise(resolve => server.close(resolve));
  }
});
