import type { Plugin } from 'vite';
import { getOrgInfo } from '@salesforce/ui-bundle/app';

function readBody(req: import('http').IncomingMessage): Promise<Buffer | undefined> {
  if (req.method === 'GET' || req.method === 'HEAD') return Promise.resolve(undefined);
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on('data', (c) => chunks.push(c));
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

export function apexRestDevProxy(orgAlias: string): Plugin {
  return {
    name: 'apex-rest-dev-proxy',
    enforce: 'pre',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = req.url ?? '';
        if (!url.startsWith('/services/apexrest')) {
          return next();
        }

        const orgInfo = await getOrgInfo(orgAlias);
        if (!orgInfo?.rawInstanceUrl || !orgInfo.accessToken) {
          res.statusCode = 503;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ error: 'No Salesforce org connected' }));
          return;
        }

        const targetUrl = `${orgInfo.rawInstanceUrl}${url}`;
        const body = await readBody(req);

        const response = await fetch(targetUrl, {
          method: req.method,
          headers: {
            Authorization: `Bearer ${orgInfo.accessToken}`,
            Accept: req.headers.accept ?? 'application/json',
            'Content-Type': req.headers['content-type'] ?? 'application/json',
          },
          body: body as BodyInit | undefined,
        });

        res.statusCode = response.status;
        response.headers.forEach((value, key) => {
          if (!['content-encoding', 'content-length', 'transfer-encoding'].includes(key.toLowerCase())) {
            res.setHeader(key, value);
          }
        });
        res.end(Buffer.from(await response.arrayBuffer()));
      });
    },
  };
}
