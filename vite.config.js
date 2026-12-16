import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';

// Dev only: icon-lab/export.html posts rendered PNGs here; they are written to assets-src/icons/.
const iconSave = {
  name: 'icon-save',
  apply: 'serve',
  configureServer(server) {
    server.middlewares.use('/__icon-save', (req, res) => {
      if (req.method !== 'POST') { res.statusCode = 405; return res.end(); }
      const ip = req.socket.remoteAddress || '';
      if (!/^(::1|127\.|::ffff:127\.)/.test(ip)) { res.statusCode = 403; return res.end(); } // this machine only, not the Wi-Fi
      let body = '';
      req.on('data', (c) => { body += c; });
      req.on('end', () => {
        try {
          const { name, data } = JSON.parse(body);
          if (!/^[a-z0-9-]+(@2x)?\.png$/.test(name) || !data.startsWith('data:image/png;base64,')) throw new Error('bad name or data');
          const dir = path.resolve('assets-src/icons');
          fs.mkdirSync(dir, { recursive: true });
          fs.writeFileSync(path.join(dir, name), Buffer.from(data.slice(22), 'base64'));
          res.end('ok');
        } catch (e) { res.statusCode = 400; res.end(String(e.message)); }
      });
    });
  },
};

export default defineConfig({
  plugins: [react(), iconSave],
  server: { host: true },
});
