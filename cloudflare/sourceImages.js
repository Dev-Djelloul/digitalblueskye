/*
 * Images des cartes de sources. La politique du site refuse les images externes : le
 * serveur les lit et les transmet en `data:`, pour l'affichage seulement.
 */
import { publicUrl } from './agentBrowser.js';

const MAX_HTML = 200000;
export const MAX_IMAGE_BYTES = 400000;
const TYPES = /^image\/(jpeg|png|gif|webp)$/;

export function toDataUrl(type, bytes) {
  let binary = '';
  for (let index = 0; index < bytes.length; index += 32768) binary += String.fromCharCode(...bytes.subarray(index, index + 32768));
  return `data:${type};base64,${btoa(binary)}`;
}

// Lit au plus `max` octets : une page lourde n'est pas chargée en entier.
async function readBytes(response, max) {
  const reader = response.body.getReader();
  const chunks = [];
  let size = 0;
  while (size <= max) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    size += value.length;
  }
  if (size > max) await reader.cancel();
  return new Uint8Array(await new Blob(chunks).arrayBuffer());
}

// L'image que la page déclare pour ses aperçus, ou une chaîne vide.
export async function readPageImage(url, fetchImpl = fetch) {
  try {
    const signal = AbortSignal.timeout(4000);
    const page = publicUrl(url);
    if (!page) return '';
    const response = await fetchImpl(page, { signal, headers: { Accept: 'text/html' } });
    if (!response.ok || !/text\/html/i.test(response.headers.get('Content-Type') || '')) return '';
    const html = new TextDecoder().decode(await readBytes(response, MAX_HTML));
    const tag = (html.match(/<meta[^>]+>/gi) || []).find((meta) => /(property|name)\s*=\s*["'](og:image|twitter:image)["']/i.test(meta));
    const declared = tag?.match(/content\s*=\s*["']([^"']+)["']/i)?.[1];
    if (!declared) return '';
    const address = publicUrl(new URL(declared.replaceAll('&amp;', '&'), response.url || page).href);
    if (!address) return '';
    const image = await fetchImpl(address, { signal });
    const type = String(image.headers.get('Content-Type') || '').split(';')[0].trim().toLowerCase();
    if (!image.ok || !TYPES.test(type)) return '';
    const bytes = await readBytes(image, MAX_IMAGE_BYTES);
    return bytes.length && bytes.length <= MAX_IMAGE_BYTES ? toDataUrl(type, bytes) : '';
  } catch (_) {
    return '';
  }
}
