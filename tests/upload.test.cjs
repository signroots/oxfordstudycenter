require('ts-node/register/transpile-only');
const test = require('node:test');
const assert = require('node:assert/strict');
const { Writable } = require('node:stream');
const express = require('express');
const cloudinary = require('cloudinary').v2;
const sharp = require('sharp');
const { upload } = require('../src/middleware/upload.middleware.ts');

test('upload middleware returns the Cloudinary URL and reports missing credentials', async () => {
  const oldUpload = cloudinary.uploader.upload_stream;
  const keys = ['CLOUDINARY_CLOUD_NAME', 'CLOUDINARY_API_KEY', 'CLOUDINARY_API_SECRET', 'CLOUDINARY_UPLOAD_FOLDER'];
  const previous = keys.map(key => process.env[key]);
  const app = express();
  app.post('/upload', upload.single('image'), (req, res) => res.json({ location: req.file.location }));
  app.use((err, _req, res, _next) => res.status(err.status || 500).json({ message: err.message }));
  const server = await new Promise(resolve => { const listener = app.listen(0, '127.0.0.1', () => resolve(listener)); });
  async function send(content) {
    const data = new FormData();
    data.append('image', new Blob([content]), 'test.png');
    const response = await fetch(`http://127.0.0.1:${server.address().port}/upload`, { method: 'POST', body: data });
    return { status: response.status, body: await response.json() };
  }
  try {
    keys.forEach(key => delete process.env[key]);
    const image = await sharp({ create: { width: 3000, height: 1000, channels: 4, background: { r: 255, g: 0, b: 0, alpha: 0.5 } } }).png().toBuffer();
    const missing = await send(image);
    assert.equal(missing.status, 500);
    assert.match(missing.body.message, /credentials are not configured/);
    keys.forEach(key => { process.env[key] = 'test'; });
    let uploaded;
    cloudinary.uploader.upload_stream = (options, callback) => {
      assert.equal(options.folder, 'test');
      const chunks = [];
      return new Writable({
      write(chunk, _encoding, done) { chunks.push(chunk); done(); },
      final(done) { uploaded = Buffer.concat(chunks); callback(null, { secure_url: 'https://example.com/image.webp', public_id: 'oxford/test' }); done(); },
      });
    };
    const success = await send(image);
    assert.equal(success.status, 200);
    assert.equal(success.body.location, 'https://example.com/image.webp');
    const metadata = await sharp(uploaded).metadata();
    assert.equal(metadata.format, 'webp');
    assert.equal(metadata.width, 2560);
    assert.equal(metadata.hasAlpha, true);
    const invalid = await send(Buffer.from('not an image'));
    assert.equal(invalid.status, 400);
  } finally {
    cloudinary.uploader.upload_stream = oldUpload;
    keys.forEach((key, index) => previous[index] === undefined ? delete process.env[key] : process.env[key] = previous[index]);
    await new Promise(resolve => server.close(resolve));
  }
});
