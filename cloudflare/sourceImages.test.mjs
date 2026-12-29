import test from 'node:test';
import assert from 'node:assert/strict';
import { readPageImage, MAX_IMAGE_BYTES } from './sourceImages.js';
import { readMailMessage } from './googleMail.js';

const reply = (body, type) => new Response(body, { headers: { 'Content-Type': type } });

test('l’image d’aperçu d’une page publique est transmise en data:, sinon rien', async () => {
  const asked = [];
  const site = async (url) => {
    asked.push(url);
    return url.endsWith('/og.png') ? reply(new Uint8Array([1, 2, 3]), 'image/png') : reply('<meta property="og:image" content="/og.png">', 'text/html');
  };
  assert.equal(await readPageImage('https://exemple.fr/page', site), 'data:image/png;base64,AQID');
  assert.equal(asked[1], 'https://exemple.fr/og.png');
  assert.equal(await readPageImage('http://localhost/page', site), '');
  assert.equal(asked.length, 2);
  const huge = async (url) => (url.endsWith('.png') ? reply(new Uint8Array(MAX_IMAGE_BYTES + 1), 'image/png') : reply('<meta name="twitter:image" content="/a.png">', 'text/html'));
  assert.equal(await readPageImage('https://exemple.fr/', huge), '');
});

test('seules les images jointes d’un mail sont lues, jamais les images distantes', async () => {
  const asked = [];
  const gmail = async (url) => {
    asked.push(url);
    return { ok: true, json: async () => (url.includes('/attachments/') ? { data: 'AQID' } : { payload: { parts: [
      { mimeType: 'text/html', body: { data: Buffer.from('<img src="https://piste.example/pixel.gif">Bonjour').toString('base64url') } },
      { mimeType: 'image/png', filename: 'photo.png', body: { attachmentId: 'a1', size: 3 } }
    ] } }) };
  };
  const mail = await readMailMessage({ token: 't', id: '1' }, gmail);
  assert.deepEqual(mail.images, ['data:image/png;base64,AQID']);
  assert.equal(asked.some((url) => url.includes('piste.example')), false);
});
