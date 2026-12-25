import assert from 'node:assert/strict'
import {mkdtempSync,rmSync,readFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {DatabaseSync} from 'node:sqlite'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {scryptSync,randomBytes} from 'node:crypto'
const dir=mkdtempSync(join(tmpdir(),'alora-audit-'))
const db=new DatabaseSync(join(dir,'alora.db'))
// Simulate an existing V2.1 database with an owner and a legacy expense.
db.exec('CREATE TABLE users(email TEXT PRIMARY KEY, owner INTEGER, hash TEXT, salt TEXT);CREATE TABLE records(id TEXT PRIMARY KEY,slug TEXT,kind TEXT,body TEXT,rev INTEGER DEFAULT 0,token TEXT UNIQUE,expiry INTEGER,reply TEXT)')
const password='test-password-long',salt=randomBytes(32).toString('hex')
db.prepare('INSERT INTO users VALUES(?,?,?,?)').run('owner@example.org',1,scryptSync(password,salt,64,{N:131072,r:8,p:1,maxmem:160*1024*1024}).toString('hex'),salt)
db.prepare('INSERT INTO records(id,slug,kind,body) VALUES(?,?,?,?)').run('legacy','hospet','expense',JSON.stringify({date:'2026-12-23',category:'Electricity',note:'PRIVATE NOTE',amount:10000}))
db.close()
const port=25000+Math.floor(Math.random()*12000),origin='http://127.0.0.1:'+port
let child,cookie='',ownerCookie,memberCookie
async function start(){child=spawn(process.execPath,['serve.mjs'],{env:{...process.env,DATA_DIR:dir,NODE_ENV:'test',PORT:''+port},stdio:['ignore','pipe','inherit']});await Promise.race([once(child.stdout,'data'),once(child,'exit').then(()=>{throw Error('Startup failed')})])}
async function stop(){if(child&&child.exitCode===null){const ended=once(child,'exit');child.kill();await ended}}
async function call(a,v={},status=200,auth=cookie){
 const res=await fetch(origin+'/api/'+a,{method:'POST',headers:{origin,'content-type':'application/json',cookie:auth},body:JSON.stringify({slug:'hospet',...v})})
 const result=await res.json();assert.equal(res.status,status,a+' '+JSON.stringify(result).slice(0,150));if(res.headers.get('set-cookie'))cookie=res.headers.get('set-cookie').split(';')[0];return result
}
try{
 await start()
 await call('activity',{},401)
 await call('login',{email:'owner@example.org',password});ownerCookie=cookie
 let s=await call('state');assert.equal(s.expenses[0].id,'legacy');assert.equal(s.attribution.records.legacy,undefined)
 const ownerId=s.profile.actor,color=s.profile.color
 await call('rename',{name:'Lakshman'});s=await call('state');assert.equal(s.profile.color,color)
 const expense={date:'2026-12-23',category:'Electricity',note:'PRIVATE NOTE',amount:20000}
 await call('save',{kind:'expense',id:'legacy',rev:0,data:expense,actor:'FORGED'});s=await call('state');assert.equal(s.attribution.records.legacy.updated.name,'Lakshman');assert.equal(s.attribution.records.legacy.created,null)
 const ex=await call('save',{kind:'expense',data:expense})
 const invite=await call('invite',{email:'member@example.org',name:'Family Member'})
 await call('join',{email:'member@example.org',password,code:invite.code,name:'Spoofed name'});memberCookie=cookie
 s=await call('state');assert.equal(s.profile.name,'Family Member');assert.notEqual(s.profile.color,color)
 const memberId=s.profile.actor,memberColor=s.profile.color
 await call('rename',{email:'owner@example.org',name:'Forged owner'},403)
 await call('activity',{export:true},403)
 await call('save',{kind:'expense',id:ex.id,rev:0,data:{...expense,amount:25000}})
 s=await call('state');assert.equal(s.attribution.records[ex.id].created.name,'Lakshman');assert.equal(s.attribution.records[ex.id].updated.name,'Family Member')
 const previousCount=(await call('activity')).rows.length;await call('save',{kind:'expense',id:ex.id,rev:0,data:expense},409);assert.equal((await call('activity')).rows.length,previousCount)
 const d=s.draft;d.title='Audit test title';d.photos[0][1]='New caption';d.excerpts[0][1]='Edited review';d.days[0][1][0][2]='Edited stop advice'
 await call('draft',{rev:s.rev,data:d});s=await call('state')
 for(const key of ['title','photos.0','excerpts.0','days.0.1.0'])assert.equal(s.attribution.draft[key].updated.name,'Family Member',key)
 const old=s.attribution.draft['photos.0'].updated.at
 cookie=ownerCookie;const draft=s.draft;draft.photos.push(draft.photos.shift());await call('draft',{rev:s.rev,data:draft})
 s=await call('state');assert.equal(s.attribution.draft['photos.'+(draft.photos.length-1)].updated.at,old)
 await call('settings',{rev:s.rev,data:{...s.private,wifi:'SECRET WIFI TEST'}})
 s=await call('state');assert.equal(s.attribution.private.wifi.updated.name,'Lakshman')
 await call('publish',{rev:s.rev,data:s.draft})
 await call('remove',{email:'member@example.org'});await call('state',{},401,memberCookie)
 const hist=await call('activity',{actor:memberId,property:'hospet',from:'2000-01-01',to:'2099-12-31',export:true});assert(hist.rows.length>0);assert(hist.rows.every(r=>r.actor===memberId&&r.slug==='hospet'&&r.color===memberColor))
 assert(!JSON.stringify(await call('activity')).includes('SECRET WIFI TEST'));assert(!JSON.stringify(await call('activity')).includes('PRIVATE NOTE'))
 const page=await (await fetch(origin)).text();assert(!page.includes('Family Member'));assert(!page.includes('Lakshman'));assert(!page.includes('SECRET WIFI TEST'))
 await call('delete',{kind:'expense',id:ex.id,rev:1});assert((await call('activity',{action:'Delete'})).rows.length===1)
 await stop();await start();await call('login',{email:'owner@example.org',password})
 s=await call('state');assert.equal(s.profile.color,color);assert.equal(s.profile.actor,ownerId);assert.equal(s.attribution.records.legacy.updated.name,'Lakshman')
 const raw=new DatabaseSync(join(dir,'alora.db'));assert.throws(()=>raw.exec('DELETE FROM activity'));assert.throws(()=>raw.exec("UPDATE activity SET name='fake'"));raw.close()
 console.log('Passed V2.1 migration, unique persistent colors, authenticated attribution, legacy unknown creators, item reorder, field edits, privacy, filters, rollback, removal, restart and append-only history.')
}finally{await stop();rmSync(dir,{recursive:true,force:true})}
