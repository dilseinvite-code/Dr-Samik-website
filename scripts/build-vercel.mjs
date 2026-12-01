import { cp, rm, access, readFile } from 'node:fs/promises';
const target = 'vercel-public';
await rm(target, {recursive:true, force:true});
await cp('site', target, {recursive:true});
await access(`${target}/index.html`);
await access(`${target}/assets/ss-aesthetics-logo.svg`);
const html = await readFile(`${target}/index.html`, 'utf8');
if (!html.includes('admin.js') || !html.includes('app.js')) throw Error('Incomplete website build');
console.log('Vercel static assets ready. API functions will be built separately.');
