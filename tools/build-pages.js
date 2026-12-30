// Maakt voor elke pagina een eigen adres (bandroom.eu/student/ enz.).
// Gebruik: node tools/build-pages.js  (na elke wijziging in index.html)
const fs=require('fs'),path=require('path'),http=require('http');const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..');const src=fs.readFileSync(path.join(root,'index.html'),'utf8');
const srv=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0]));
 if(fs.existsSync(f)&&fs.statSync(f).isFile()){r.end(fs.readFileSync(f));return}r.setHeader('content-type','text/html');r.end(src)}).listen(0);
const esc=s=>s.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
(async()=>{const port=srv.address().port;const b=await chromium.launch();const p=await b.newPage();
 await p.goto(`http://localhost:${port}/`);
 const {top,phases,lib}=await p.evaluate(()=>window.brRoutes());
 const routes=[...top,...phases,...phases.flatMap(ph=>[...lib,'instrument'].map(x=>ph+'-'+x))];
 const old=fs.readdirSync(root).filter(d=>fs.existsSync(path.join(root,d,'.generated')));old.forEach(d=>fs.rmSync(path.join(root,d),{recursive:true}));
 const defDesc=src.match(/<meta name="description" content="([^"]*)">/)[1];
 for(const k of routes){await p.goto(`http://localhost:${port}/${k}/`);await p.waitForTimeout(150);
  const title=await p.title();let d=await p.evaluate(()=>{const e=document.querySelector('#main .pagehead p, #main .lead, #main p');return e?e.textContent.trim():''});
  if(!d||d.length<40)d=defDesc;if(d!==defDesc&&d.length>160)d=d.slice(0,157).replace(/\s+\S*$/,'')+'…';
  const url=`https://bandroom.eu/${k}/`;
  let h=src.replace(/<title>[^<]*<\/title>/,`<title>${esc(title)}</title>`)
   .replace(/<meta name="description" content="[^"]*">/,`<meta name="description" content="${esc(d)}">`)
   .replace(/<link rel="canonical" href="[^"]*">/,`<link rel="canonical" href="${url}">`)
   .replace(/<meta property="og:url" content="[^"]*">/,`<meta property="og:url" content="${url}">`)
   .replace(/<meta property="og:title" content="[^"]*">/,`<meta property="og:title" content="${esc(title)}">`);
  fs.mkdirSync(path.join(root,k),{recursive:true});fs.writeFileSync(path.join(root,k,'index.html'),h);fs.writeFileSync(path.join(root,k,'.generated'),'');}
 fs.writeFileSync(path.join(root,'404.html'),src);
 const today=new Date().toISOString().slice(0,10);const inMap=['',...top,...phases];
 fs.writeFileSync(path.join(root,'sitemap.xml'),`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${inMap.map(k=>`  <url><loc>https://bandroom.eu/${k?k+'/':''}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>\n`);
 console.log(routes.length+' pagina\'s, sitemap '+inMap.length);await b.close();srv.close()})();
