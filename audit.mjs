import {db,run,one,all,rand,json,transaction} from './storage.mjs'
import {check,str} from './validation.mjs'

db.exec(`
CREATE TABLE IF NOT EXISTS identities(id TEXT PRIMARY KEY,name TEXT NOT NULL,color TEXT NOT NULL UNIQUE);
CREATE TABLE IF NOT EXISTS activity(id INTEGER PRIMARY KEY AUTOINCREMENT,at INTEGER NOT NULL,actor TEXT,name TEXT NOT NULL,color TEXT NOT NULL,action TEXT NOT NULL,slug TEXT NOT NULL,target TEXT NOT NULL,detail TEXT NOT NULL);
CREATE INDEX IF NOT EXISTS activity_filter ON activity(slug,actor,at);
CREATE TABLE IF NOT EXISTS attribution(scope TEXT NOT NULL,key TEXT NOT NULL,created INTEGER REFERENCES activity(id),updated INTEGER NOT NULL REFERENCES activity(id),PRIMARY KEY(scope,key));
CREATE TRIGGER IF NOT EXISTS activity_no_update BEFORE UPDATE ON activity BEGIN SELECT RAISE(ABORT,'Activity history is append-only');END;
CREATE TRIGGER IF NOT EXISTS activity_no_delete BEFORE DELETE ON activity BEGIN SELECT RAISE(ABORT,'Activity history is append-only');END;
`)
if(!all('PRAGMA table_info(users)').some(c=>c.name==='actor'))db.exec('ALTER TABLE users ADD COLUMN actor TEXT REFERENCES identities(id)')
if(!all('PRAGMA table_info(invites)').some(c=>c.name==='name'))db.exec("ALTER TABLE invites ADD COLUMN name TEXT NOT NULL DEFAULT ''")
const palette=['#3976d2','#23865f','#8960c1','#bf661d','#ca456d','#168c9c','#966e22','#5366bc','#ad4938','#708a26','#8a5084','#387b79']
function identity(name){
 const id=rand(),used=new Set(all('SELECT color FROM identities').map(r=>r.color))
 let color=palette.find(c=>!used.has(c))
 if(!color){do{color='#'+rand().slice(0,6)}while(used.has(color))}
 run('INSERT INTO identities VALUES(?,?,?)',id,name,color);return id
}
transaction(()=>{for(const u of all('SELECT email FROM users WHERE actor IS NULL'))run('UPDATE users SET actor=? WHERE email=?',identity(''),u.email)})
export function displayName(v){return str(v,80)}
export function createIdentity(name){return identity(name)}
export const member=m=>one('SELECT u.email,u.owner,u.actor,i.name,i.color FROM users u JOIN identities i ON i.id=u.actor WHERE u.email=?',m)
export const actorLabel=u=>({actor:u.actor,name:u.name||u.email||'Unnamed account',color:u.color})
export function log(u,action,slug='',target='',detail=''){
 const a=actorLabel(u)
 const id=run('INSERT INTO activity(at,actor,name,color,action,slug,target,detail) VALUES(?,?,?,?,?,?,?,?)',Date.now(),a.actor,a.name,a.color,action,slug,target,detail).lastInsertRowid
 return Number(id)
}
export function mark(scope,key,event,created=false){
 run('INSERT INTO attribution(scope,key,created,updated) VALUES(?,?,?,?) ON CONFLICT(scope,key) DO UPDATE SET updated=excluded.updated',scope,key,created?event:null,event)
}
export const lookup=(scope,key)=>one('SELECT created,updated FROM attribution WHERE scope=? AND key=?',scope,key)
export function metadata(scope){
 const rows=all('SELECT a.key,a.created,a.updated,c.at AS ca,c.name AS cn,c.color AS cc,u.at,u.name,u.color FROM attribution a LEFT JOIN activity c ON a.created=c.id JOIN activity u ON a.updated=u.id WHERE a.scope=?',scope)
 return Object.fromEntries(rows.map(r=>[r.key,{updated:{at:r.at,name:r.name,color:r.color},created:r.created?{at:r.ca,name:r.cn,color:r.cc}:null}]))
}
const eq=(a,b)=>json(a)===json(b)
const collections=['photos','excerpts','faq','amenities','details']
const labels={photos:'Gallery photo',excerpts:'Review',faq:'FAQ',amenities:'Amenity',details:'Stay detail',days:'Itinerary stop'}
function rowsChange(u,slug,scope,path,old,next,action,label){
 if(eq(old,next))return false
 const prior=old.map((_,i)=>lookup(scope,path+'.'+i))
 const matched=new Map(),used=new Set()
 // Exact matches keep the same author even when an entry is reordered.
 next.forEach((r,i)=>{const j=old.findIndex((a,k)=>!used.has(k)&&eq(r,a));if(j>=0){matched.set(i,j);used.add(j)}})
 // A unique identifying column (photo ID, label, guest display name, stop name) matches edits.
 next.forEach((r,i)=>{if(matched.has(i))return;const col=label==='Itinerary stop'?1:0;const candidates=old.map((a,k)=>!used.has(k)&&a[col]===r[col]?k:-1).filter(k=>k>=0);if(candidates.length===1){matched.set(i,candidates[0]);used.add(candidates[0])}})
 const remaining=next.map((_,i)=>matched.has(i)?-1:i).filter(i=>i>=0)
 const unmatched=old.map((_,i)=>used.has(i)?-1:i).filter(i=>i>=0)
 if(remaining.length===1&&unmatched.length===1&&old.length===next.length){matched.set(remaining[0],unmatched[0]);used.add(unmatched[0])}
 for(let i=0;i<old.length;i++)run('DELETE FROM attribution WHERE scope=? AND key=?',scope,path+'.'+i)
 next.forEach((r,i)=>{
   const j=matched.get(i),prev=j===undefined?null:prior[j],same=j!==undefined&&eq(r,old[j])
   if(same){if(prev)run('INSERT INTO attribution VALUES(?,?,?,?)',scope,path+'.'+i,prev.created,prev.updated);return}
   const ev=log(u,action,slug,label+' '+(i+1),j===undefined?'Entry added or replaced':'Entry edited')
   // When old rows cannot be confidently matched, creation attribution remains unknown.
   run('INSERT INTO attribution VALUES(?,?,?,?)',scope,path+'.'+i,prev?.created??(j===undefined&&unmatched.length===0?ev:null),ev)
 })
 old.forEach((_,j)=>{if(!used.has(j))log(u,action,slug,label+' '+(j+1),'Previous entry removed or replaced')})
 mark(scope,path,log(u,action,slug,label+' list','Entries or order changed'))
 return true
}
export function contentAudit(u,slug,scope,old,next,action){
 let changed=false
 for(const k of Object.keys(next)){
   if(k==='slug'||eq(old[k],next[k]))continue
   if(collections.includes(k)){changed=rowsChange(u,slug,scope,k,old[k]||[],next[k],action,labels[k])||changed;continue}
   if(k==='days'){
     next.days.forEach((d,i)=>{
       const before=old.days?.[i]||['',[]],p='days.'+i
       if(!eq(before[0],d[0]))mark(scope,p+'.0',log(u,action,slug,'Itinerary day '+(i+1),'Route name changed'))
       rowsChange(u,slug,scope,p+'.1',before[1],d[1],action,'Itinerary stop')
       if(!eq(before,d))mark(scope,p,log(u,action,slug,'Itinerary day '+(i+1),'Route changed'))
     });changed=true;continue
   }
   // Only fixed field names, never raw strings, guest details or credentials.
   mark(scope,k,log(u,action,slug,k,'Field changed'),!Object.hasOwn(old,k));changed=true
 }
 if(changed)mark('home:'+slug,'property',log(u,action,slug,'Property','Content changed'))
 return changed
}
export function recordAudit(u,slug,kind,id,action,old,next){
 const fields=Object.keys(next||old||{}).filter(k=>!eq(old?.[k],next?.[k]))
 const details=fields.map(k=>['amount','paid'].includes(k)?k+' (paise): '+(old?.[k]??'—')+' → '+(next?.[k]??'—'):k)
 const ev=log(u,action,slug,kind+' '+id.slice(0,10),details.join(', ')||'Saved')
 if(action!=='Delete'&&fields.length)mark('records',id,ev,!old)
 if(kind==='booking'&&action!=='Delete'&&fields.some(k=>k==='amount'||k==='paid'))mark('records',id+':revenue',ev,!old)
}
export function history(v){
 const clauses=[],params=[]
 for(const [key,col] of [['actor','actor'],['property','slug'],['action','action']])if(v[key]){clauses.push(col+'=?');params.push(str(v[key],150))}
 for(const [key,op,extra] of [['from','>=','T00:00:00+05:30'],['to','<=','T23:59:59.999+05:30']])if(v[key]){
   check(/^\d{4}-\d{2}-\d{2}$/.test(v[key])&&Number.isFinite(Date.parse(v[key]+extra)),'Invalid date filter.')
   clauses.push('at'+op+'?');params.push(Date.parse(v[key]+extra))
 }
 if(v.before){check(Number.isSafeInteger(v.before)&&v.before>0);clauses.push('id<?');params.push(v.before)}
 return {rows:all('SELECT * FROM activity '+(clauses.length?'WHERE '+clauses.join(' AND '):'')+' ORDER BY id DESC LIMIT 201',...params),actors:all('SELECT id,name,color FROM identities ORDER BY rowid'),actions:all('SELECT DISTINCT action FROM activity ORDER BY action').map(r=>r.action)}
}
