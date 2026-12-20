(() => {
  'use strict';
  const app = document.getElementById('neca-preview-wrap');
  const button = document.getElementById('neca-launch');
  const fileLink = document.getElementById('neca-download');
  const status = document.getElementById('neca-load-status');
  const frame = document.getElementById('neca-frame');
  if (!app || !button || !fileLink || !status || !frame ||
      !window.crypto?.subtle || typeof DecompressionStream !== 'function') return;
  button.hidden = false;
  status.textContent = 'Ready. No installation or account is needed.';
  const ORIGINAL_BYTES = 27203712, GZIP_BYTES = 13589573, PARTS = 12;
  async function getRelease(root, name) {
    const reply = await fetch(new URL(name, root), {
      credentials:'omit', referrerPolicy:'no-referrer', redirect:'error'
    });
    if (!reply.ok) throw new Error('Release unavailable');
    return reply;
  }
  const checksum = async (data) => Array.from(
    new Uint8Array(await crypto.subtle.digest('SHA-256', data)),
    (byte) => byte.toString(16).padStart(2, '0')
  ).join('');
  button.addEventListener('click', async () => {
    button.disabled = true;
    status.textContent = 'Loading NECA Portable from GitHub…';
    try {
      const root = new URL(app.dataset.url);
      if (root.origin !== 'https://raw.githubusercontent.com' || root.search || root.hash ||
          !/^\/JullLune\/rajwaxalya\/[a-f0-9]{40}\/portable\/$/.test(root.pathname)) throw new Error('Release URL mismatch');
      const m = await (await getRelease(root, 'manifest.json')).json();
      if (!Array.isArray(m.parts) || m.parts.length !== PARTS ||
          m.original_bytes !== ORIGINAL_BYTES || m.sha256 !== app.dataset.digest ||
          m.compression !== 'gzip') throw new Error('Release manifest mismatch');
      let finished = 0;
      const parts = [];
      for (let offset = 0; offset < PARTS; offset += 4) {
        const group = await Promise.all(m.parts.slice(offset, offset + 4).map(async (part, i) => {
          const index = offset + i;
          const name = 'part-' + String(index).padStart(2, '0') + '.bin';
          if (part.file !== name || part.size !== (index < PARTS - 1 ? 1200000 : 389573)) throw new Error('Release chunk mismatch');
          const data = await (await getRelease(root, name)).arrayBuffer();
          if (data.byteLength !== part.size) throw new Error('Release size mismatch');
          finished += data.byteLength;
          status.textContent = 'Loading NECA Portable… ' + Math.round(100 * finished / GZIP_BYTES) + '%';
          return data;
        }));
        parts.push(...group);
      }
      const unpacked = new Blob(parts).stream().pipeThrough(new DecompressionStream('gzip'));
      const data = await new Response(unpacked).arrayBuffer();
      if (data.byteLength !== ORIGINAL_BYTES || await checksum(data) !== app.dataset.digest) throw new Error('Release checksum mismatch');
      const html = new TextDecoder('utf-8',{fatal:true}).decode(data);
      const download = URL.createObjectURL(new Blob([data],{type:'text/html;charset=utf-8'}));
      fileLink.href = download;
      fileLink.hidden = false;
      window.addEventListener('pagehide', () => URL.revokeObjectURL(download), {once:true});
      frame.addEventListener('load', () => {
        status.textContent = 'Preview loaded. Scroll within the preview to explore.';
        button.hidden = true;
      }, {once:true});
      frame.hidden = false;
      frame.srcdoc = html;
    } catch (_error) {
      status.textContent = 'Could not load the preview. Try again, or open the release files on GitHub.';
      button.disabled = false;
    }
  });
})();
