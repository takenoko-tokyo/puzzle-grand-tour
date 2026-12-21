import http from 'node:http';
import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.dirname(fileURLToPath(import.meta.url));
http.createServer(async(req,res)=>{try{res.setHeader('Cache-Control','no-store');const name=decodeURIComponent(req.url.split('?')[0]); const file=path.resolve(root,'.'+(name.endsWith('/')?name+'index.html':name));if(!file.startsWith(root+path.sep))throw Error();res.setHeader('Content-Type',({'html':'text/html; charset=utf-8','js':'text/javascript','css':'text/css','json':'application/json','webmanifest':'application/manifest+json','svg':'image/svg+xml','png':'image/png'})[file.split('.').pop()]||'text/plain');res.end(await readFile(file));}catch{res.writeHead(404);res.end('Not found');}}).listen(Number(process.env.PORT)||4187,'127.0.0.1',()=>console.log('http://127.0.0.1:4187'));


