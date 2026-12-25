import {DatabaseSync} from 'node:sqlite'
import {mkdirSync} from 'node:fs'
import {resolve} from 'node:path'
import {randomBytes,createHash,scryptSync,timingSafeEqual} from 'node:crypto'
import {initial,privateDefaults} from './home.mjs'
import {check,str} from './validation.mjs'
export const folder=resolve(process.env.DATA_DIR||'data')
mkdirSync(folder,{recursive:true,mode:0o700})
export const db=new DatabaseSync(resolve(folder,'alora.db'))
export const run=(q,...a)=>db.prepare(q).run(...a)
export const one=(q,...a)=>db.prepare(q).get(...a)
export const all=(q,...a)=>db.prepare(q).all(...a)
export const rand=()=>randomBytes(32).toString('hex')
export const digest=s=>createHash('sha256').update(s).digest('hex')
export const json=JSON.stringify
db.exec(`PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000; PRAGMA journal_mode=WAL; PRAGMA secure_delete=ON;
CREATE TABLE IF NOT EXISTS users(email TEXT PRIMARY KEY, owner INTEGER, hash TEXT, salt TEXT);
CREATE TABLE IF NOT EXISTS invites(code TEXT PRIMARY KEY, email TEXT UNIQUE, expires INTEGER);
CREATE TABLE IF NOT EXISTS sessions(code TEXT PRIMARY KEY,email TEXT REFERENCES users ON DELETE CASCADE,expires INTEGER);
CREATE TABLE IF NOT EXISTS homes(slug TEXT PRIMARY KEY, live TEXT,draft TEXT,private TEXT,rev INTEGER DEFAULT 0);
CREATE TABLE IF NOT EXISTS media(id TEXT PRIMARY KEY,slug TEXT REFERENCES homes,bytes BLOB);
CREATE TABLE IF NOT EXISTS records(id TEXT PRIMARY KEY,slug TEXT REFERENCES homes,kind TEXT,body TEXT,rev INTEGER DEFAULT 0,token TEXT UNIQUE,expiry INTEGER,reply TEXT);`)
if(!all('PRAGMA table_info(homes)').some(c=>c.name==='hidden'))db.exec('ALTER TABLE homes ADD COLUMN hidden INTEGER NOT NULL DEFAULT 0');
run('INSERT OR IGNORE INTO homes(slug,live,draft,private) VALUES(?,?,?,?)','hospet',json(initial()),json(initial()),json(privateDefaults))
export const properties=()=>all("SELECT slug,live,draft,hidden FROM homes ORDER BY slug!='hospet',rowid")
export const property=slug=>{const row=one('SELECT * FROM homes WHERE slug=?',slug);check(row,'Property unavailable.',404);return {...row,live:JSON.parse(row.live),draft:JSON.parse(row.draft),private:JSON.parse(row.private)}}
export const records=(slug,kind)=>all('SELECT * FROM records WHERE slug=? AND kind=? ORDER BY rowid DESC',slug,kind).map(({body,rev,id,reply,expiry})=>({...JSON.parse(body),id,rev,reply:JSON.parse(reply),expiry}))
export function update(row,rev,fields){
 check(row.rev===rev,'Another change was saved. Reload before editing again.',409)
 const table=row.slug&&!row.id?'homes':'records'
 const key=table==='homes'?'slug':'id'
 const result=run('UPDATE '+table+' SET rev=rev+1,'+Object.keys(fields).map(k=>k+'=?').join(',')+' WHERE '+key+'=? AND rev=?',...Object.values(fields),row[key],rev)
 check(result.changes===1,'Reload to see recent edits.',409)
}
export function transaction(f){
 db.exec('BEGIN IMMEDIATE')
 try{const result=f();db.exec('COMMIT');return result}catch(e){db.exec('ROLLBACK');throw e}
}
export function email(s){
 const m=str(s,200).toLowerCase()
 check(/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(m),'Enter a valid email.');return m
}
function hash(p,salt){
 return scryptSync(p,salt,64,{N:131072,r:8,p:1,maxmem:160*1024*1024})
}
export function password(p){
 check(typeof p==='string'&&p.length>=12&&p.length<=160,'Use 12–160 characters for your password.')
 const salt=rand()
 return [hash(p,salt).toString('hex'),salt]
}
export const authenticate=(row,p)=>typeof p==='string'&&p.length<=160&&timingSafeEqual(hash(p,row?.salt||'empty'),Buffer.from(row?.hash||'0'.repeat(128),'hex'))&&!!row
