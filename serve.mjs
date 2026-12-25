import {fileURLToPath} from 'node:url'
import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {spawn} from 'node:child_process'
import {api,setupCode,userFor} from './api.mjs'
import {one,property,properties} from './storage.mjs'
import {check} from './validation.mjs'
import {render} from './render.mjs'
const root=fileURLToPath(new URL('./dist/',import.meta.url))
const port=Number(process.env.PORT||4173)
const production=process.env.NODE_ENV==='production'
const origin=production?process.env.PUBLIC_ORIGIN:'http://127.0.0.1:'+port
if(production&&(!origin?.startsWith('https://')||new URL(origin).origin!==origin||!process.env.DATA_DIR||(setupCode&&!process.env.SETUP_TOKEN)))throw Error('Set PUBLIC_ORIGIN (HTTPS, no trailing slash), DATA_DIR and an initial SETUP_TOKEN.')
const types={html:'text/html; charset=utf-8',css:'text/css',js:'text/javascript',svg:'image/svg+xml',webp:'image/webp',avif:'image/avif',jpg:'image/jpeg',woff:'font/woff',xml:'application/xml',txt:'text/plain',json:'application/json'}
const server=createServer(async(req,res)=>{
 const send=(ext,body,status=200)=>{
   res.writeHead(status,{'Content-Type':types[ext]});res.end(ext==='json'?JSON.stringify(body):body)
 }
 res.secure=production
 res.setHeader('Cache-Control','no-store')
 res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' blob:; object-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'")
 res.setHeader('X-Content-Type-Options','nosniff')
 res.setHeader('Referrer-Policy','no-referrer')
 res.setHeader('X-Frame-Options','DENY')
 if(production)res.setHeader('Strict-Transport-Security','max-age=31536000')
 try{
  const u=new URL(req.url,origin),p=u.pathname
  check(req.headers.host===new URL(origin).host||(!production&&req.headers.host==='localhost:'+port),'Invalid host.',403)
  const privateRoute=/^\/(api|admin|preview|guest)(\/|$)/.test(p)
  if(privateRoute)res.setHeader('X-Robots-Tag','noindex, nofollow')
  if(p.startsWith('/api/')){
   check(req.method==='POST'&&req.headers.origin===(production?origin:'http://'+req.headers.host)&&req.headers['content-type']==='application/json','Use the configured site address.',403)
   const chunks=[];let count=0
   for await(const chunk of req){count+=chunk.length;check(count<=(p==='/api/upload'?4300000:500000),'Request too large.',413);chunks.push(chunk)}
   const body=JSON.parse(Buffer.concat(chunks).toString())
   check(body&&typeof body==='object')
   return send('json',api(p.slice(5),body,userFor(req,production),res))
  }
  check(['GET','HEAD'].includes(req.method),'Method unavailable.',405)
  if(p==='/health')return send('txt','OK')
  if(/^\/(admin|guest)\/?$/.test(p))return send('html',await readFile(root+p.split('/')[1]+'.html'))
  if(/^\/(assets\/)?[a-z0-9_-]+\.(css|js|woff|webp|avif|jpg|svg)$/.test(p)){
   res.setHeader('Cache-Control','public, max-age=0, must-revalidate')
   return send(p.split('.').pop(),await readFile(root+p.slice(1)))
  }
  const published=properties().filter(i=>i.live&&!i.hidden).map(i=>JSON.parse(i.live))
  if(p.startsWith('/image/')){
    const key=p.slice(7)
    check(published.some(h=>h.photos.some(a=>a[0]===key))||userFor(req,production),'Unavailable.',404)
    const data=one('SELECT bytes FROM media WHERE id=?',key);check(data,'Unavailable.',404);return send('webp',data.bytes)
  }
  const route=slug=>slug==='hospet'?'':slug+'/'
  if(p==='/robots.txt')return send('txt','User-agent: *\nDisallow: /admin\nDisallow: /api/\nDisallow: /guest\nSitemap: '+origin+'/sitemap.xml')
  if(p==='/sitemap.xml')return send('xml','<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+published.map(h=>'<url><loc>'+origin+'/'+route(h.slug)+'</loc></url>').join('')+'</urlset>')
  if(p==='/preview'){
   check(userFor(req,production),'Sign in first.',401)
   const h=property(u.searchParams.get('home')||'hospet')
   check(h.draft.photos.length>=5,'Add at least five photos before previewing.');return send('html',render(h.draft,published,origin,route(h.slug)))
  }
  const h=published.find(h=>'/'+route(h.slug)===p)||(p==='/'?published[0]:null)
  check(h,'Page unavailable.',404)
  send('html',render(h,published,origin,route(h.slug)))
 }catch(e){
   const status=e.status||(e.code==='ENOENT'?404:e instanceof SyntaxError?400:500)
   if(status===500)console.error('Server error',e.code||e.name)
   send('json',{error:e.status?e.message:'Request unavailable.'},status)
 }
})
server.on('error',err=>{
 if(err.code==='EADDRINUSE'){console.error('Port '+port+' is already in use. Stop the old Alora server (Ctrl+C), or set PORT to another number and try again.');process.exitCode=1}
 else{console.error(err.message);process.exitCode=1}
})
server.listen(port,production?'0.0.0.0':'127.0.0.1',()=>{
 console.log('Alora Homes • '+origin+'\nFamily dashboard • '+origin+'/admin')
 if(setupCode&&!production)console.log('Private initial setup code • '+setupCode)
 if(process.platform==='win32'&&process.argv.includes('--open'))spawn('explorer.exe',[origin+'/admin'])
})
