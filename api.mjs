import {member,displayName,createIdentity,actorLabel,log,mark,metadata,contentAudit,recordAudit,history} from './audit.mjs'
import {db,run,one,all,rand,digest,json,properties,property,records,update,transaction,email,password,authenticate} from './storage.mjs'
import {privateDefaults} from './home.mjs'
import {check,str,content,settings,expense,booking,time} from './validation.mjs'
import {todayInIndia} from './dist/reservation.js'

const configured=()=>!!one('SELECT 1 FROM users')
const sessionDuration=12*3600*1000
const cookie=(ctx,value,seconds)=>ctx.setHeader('Set-Cookie',(ctx.secure?'__Host-':'')+'alora='+value+'; HttpOnly; SameSite=Strict; Path=/; Max-Age='+seconds+(ctx.secure?'; Secure':''))
export const setupCode=configured()?null:(process.env.SETUP_TOKEN||rand())
if(setupCode)check(setupCode.length>=24,'SETUP_TOKEN must have at least 24 random characters.')
export function userFor(req,secure){
 const token=(req.headers.cookie||'').split(';').map(s=>s.trim()).find(s=>s.startsWith((secure?'__Host-':'')+'alora='))?.split('=')[1]||''
 return one('SELECT users.email,owner,code,users.actor,identities.name,identities.color FROM sessions JOIN users USING(email) JOIN identities ON identities.id=users.actor WHERE code=? AND expires>?',digest(token),Date.now())
}
const attempts=[]
function throttle(){
 while(attempts[0]<Date.now()-60000)attempts.shift()
 check(attempts.length<15,'Please wait a minute before trying again.',429)
 attempts.push(Date.now())
}
function signIn(res,m){
 const token=rand()
 run('DELETE FROM sessions WHERE expires<=?',Date.now())
 run('INSERT INTO sessions VALUES (?,?,?)',digest(token),m,Date.now()+sessionDuration)
 cookie(res,token,sessionDuration/1000)
 return {ok:true}
}
function guest(v){
 check(typeof v.key==='string'&&v.key.length===64,'Invalid guide link.',404)
 const r=one('SELECT * FROM records WHERE token=? AND expiry>?',digest(v.key),Date.now())
 check(r,'This guide has expired or was withdrawn. Contact your host on Airbnb.',410)
 const b=JSON.parse(r.body),{live:p,private:f}=property(r.slug)
 check(p&&b.status==='Confirmed','Stay unavailable.',410)
 if(v.ack===true){
   const reply={time:time(v.time),people:Number(v.people),at:Date.now()}
   check(Number.isInteger(reply.people)&&reply.people>=1&&reply.people<=b.people,'Confirm the group size with your host.')
   transaction(()=>{update(r,v.rev,{reply:json(reply)});log({actor:null,name:'Guest (private guide)',color:'#9ca3af'},'Guest arrival reply',r.slug,'Booking '+r.id.slice(0,10),'Arrival response saved')})
   r.reply=json(reply);r.rev++
 }
 return {rev:r.rev,reply:JSON.parse(r.reply),name:b.name.split(' ')[0],start:b.start,end:b.end,time:b.time,people:b.people,phone:p.phone,brand:p.brand,slug:p.slug,...f}
}
export function api(action,v,user,res){
 if(['status','state','activity','guest'].includes(action))return processAction(action,v,user,res)
 return transaction(()=>processAction(action,v,user,res))
}
function processAction(action,v,user,res){
 if(action==='guest')return guest(v)
 if(action==='status')return {setup:!configured(),email:user?.email}
 if(['setup','login','join'].includes(action)){
   throttle()
   const m=email(v.email)
   if(action==='login'){
    check(authenticate(one('SELECT * FROM users WHERE email=?',m),v.password),'Email or password incorrect.',401)
   }else{
    if(action==='setup')check(!configured()&&setupCode&&v.code===setupCode,'Check the setup code.',403)
    else check(one('SELECT * FROM invites WHERE email=? AND code=? AND expires>?',m,digest(str(v.code)),Date.now()),'Invitation invalid or expired.',403)
    check(!one('SELECT 1 FROM users WHERE email=?',m),'An account already exists.')
    const name=action==='join'?(one('SELECT name FROM invites WHERE email=?',m).name||displayName(v.name||m)):displayName(v.name||m)
    run('INSERT INTO users(email,owner,hash,salt,actor) VALUES (?,?,?,?,?)',m,+(action==='setup'),...password(v.password),createIdentity(name))
    const a=member(m);mark('accounts',a.actor,log(a,'Account created','','Family account'),true)
    run('DELETE FROM invites WHERE email=?',m)
   }
   log(member(m),'Sign in','','Family account');return signIn(res,m)
 }
 check(user,'Sign in again.',401)
 if(action==='activity'){if(v.export)check(user.owner,'Owner access required.',403);return history(v)}
 if(action==='rename'){
   const m=v.email?email(v.email):user.email;check(m===user.email||user.owner,'Owner access required.',403);const a=member(m);check(a,'Account unavailable.',404);const name=displayName(v.name);if(name!==a.name){run('UPDATE identities SET name=? WHERE id=?',name,a.actor);mark('accounts',a.actor,log({...user,name:m===user.email?name:user.name},'Rename account','','Family account','Display name changed for account '+a.actor.slice(0,10)))}return {}
 }
 if(action==='logout'){
    log(user,'Sign out','','Family account');
    run('DELETE FROM sessions WHERE code=?',user.code);cookie(res,'',0);return {}
 }
 if(action==='password'){
   throttle()
   check(authenticate(one('SELECT * FROM users WHERE email=?',user.email),v.current),'Check your current password.')
   run('UPDATE users SET hash=?,salt=? WHERE email=?',...password(v.password),user.email)
   run('DELETE FROM sessions WHERE email=?',user.email)
   mark('accounts',user.actor,log(user,'Change password','','Family account','Password changed'));return signIn(res,user.email)
 }
 if(['invite','remove'].includes(action)){
   check(user.owner,'Owner access required.',403)
   const m=email(v.email)
   check(m!==user.email,'Cannot remove yourself.')
   if(action==='remove'){
     const a=member(m);run('DELETE FROM users WHERE email=? AND owner=0',m)
     run('DELETE FROM invites WHERE email=?',m)
     log(user,'Remove access','','Family account',a?'Account '+a.actor.slice(0,10)+' removed':'Invitation revoked');return {}
   }
   check(!one('SELECT * FROM users WHERE email=?',m),'Account already exists.')
   const code=rand()
   run('INSERT OR REPLACE INTO invites(code,email,expires,name) VALUES(?,?,?,?)',digest(code),m,Date.now()+86400000,displayName(v.name||m));log(user,'Invite family','','Family account','Invitation created')
   return {code}
 }
 const h=property(str(v.slug,50)),slug=h.slug
 if(action==='state')return {email:user.email,owner:user.owner,profile:actorLabel(user),attribution:{draft:metadata('draft:'+slug),private:metadata('private:'+slug),records:metadata('records'),accounts:metadata('accounts'),properties:Object.fromEntries(properties().map(p=>[p.slug,metadata('home:'+p.slug)]))},homes:properties().map(p=>[p.slug,JSON.parse(p.draft).brand,!!p.live&&!p.hidden,p.hidden?'Unavailable':p.live?'Published':'Draft']),...h,
 bookings:records(slug,'booking'),expenses:records(slug,'expense'),
 users:user.owner?all("SELECT email,owner,0 AS expires,actor,name,color FROM users JOIN identities ON users.actor=identities.id UNION ALL SELECT email,0,expires,NULL,name,NULL FROM invites WHERE expires>?",Date.now()):[]}
 if(action==='addHome'){
   check(user.owner,'Owner access required.',403)
   const id=str(v.id,36)
   check(/^[a-z][a-z0-9-]{1,35}$/.test(id)&&!['api','assets','admin','image','guest','preview','health','data'].includes(id)&&!one('SELECT 1 FROM homes WHERE slug=?',id),'Pick a new URL using lowercase letters, numbers and hyphens.')
   const copy={...h.draft,slug:id,brand:str(v.name),listing:'',photos:[],excerpts:[],rating:'0.0',reviewCount:0,reviewed:'Awaiting reviews',title:'',subtitle:'',intro:'',description:'',tagline:'',tagline2:'',details:[],faq:[],amenities:[]}
   run('INSERT INTO homes(slug,draft,private) VALUES (?,?,?)',id,json(copy),json(privateDefaults));mark('home:'+id,'property',log(user,'Create property',id,'Property'),true)
   return {}
 }
 if(action==='visibility'){
   check(h.live,'Publish the property first.');check(typeof v.hidden==='boolean');
   update(h,v.rev,{hidden:+v.hidden});mark('home:'+slug,'property',log(user,'Change availability',slug,'Property',v.hidden?'Hidden':'Available'));return {}
 }
 if(action==='upload'){
   const data=Buffer.from(str(v.data,4200000),'base64')
   check(data.length<3100000&&data.toString('ascii',0,4)==='RIFF'&&data.toString('ascii',8,12)==='WEBP','Use a smaller photo.')
   const id='upload-'+rand().slice(0,32)
   run('INSERT INTO media VALUES (?,?,?)',id,slug,data);log(user,'Upload photo',slug,'Gallery','Photo uploaded');return {id}
 }
 if(action==='settings'){const d=settings(v.data);update(h,v.rev,{private:json(d)});contentAudit(user,slug,'private:'+slug,h.private,d,'Update settings');return {}}
 if(['draft','publish','reset'].includes(action)){
   const d=action==='reset'?h.live:content(v.data,slug,key=>one('SELECT 1 FROM media WHERE id=? AND slug=?',key,slug),action==='draft')
   check(d,'No published version yet.')
   if(action==='publish'&&slug!=='hospet')check(!properties().some(p=>p.slug!==slug&&p.live&&JSON.parse(p.live).listing===d.listing),'Give the new property its own Airbnb listing before publishing.')
   update(h,v.rev,action==='publish'?{draft:json(d),live:json(d),hidden:0}:{draft:json(d)})
   contentAudit(user,slug,'draft:'+slug,h.draft,d,action==='reset'?'Reset draft':'Edit content');
   if(action==='publish'){mark('home:'+slug,'property',log(user,'Publish property',slug,'Property','Published saved content'));mark('home:'+slug,'published',log(user,'Publish content',slug,'Public website'))}
   else log(user,action==='reset'?'Reset draft':'Save draft',slug,'Website draft')
   return {}
 }
 check(['save','delete','issue','revoke'].includes(action),'Unknown action.',404)
 const kind=v.kind
 check(['booking','expense'].includes(kind))
 return (()=>{
   const row=v.id?one('SELECT * FROM records WHERE id=? AND kind=? AND slug=?',str(v.id),kind,slug):null
   if(v.id)check(row&&v.rev===row.rev,'This record changed. Reload the page.',409)
   if(action==='save'){
     const obj=kind==='expense'?expense(v.data):booking(v.data,h.live||h.draft,h.private)
     if(kind==='booking'&&['Confirmed','Blocked'].includes(obj.status)){
       const clash=records(slug,kind).some(b=>b.id!==v.id&&['Confirmed','Blocked'].includes(b.status)&&b.start<obj.end&&b.end>obj.start)
       check(!clash,'These dates overlap a confirmed booking or maintenance block.',409)
     }
     const id=row?.id||rand()
     if(row){
       const old=JSON.parse(row.body)
       const reset=kind==='booking'&&['status','start','end','name','phone','people'].some(k=>old[k]!==obj[k])
       update(row,v.rev,{body:json(obj),...(reset?{token:null,expiry:null,reply:null}:{})})
     }else run('INSERT INTO records(id,slug,kind,body) VALUES(?,?,?,?)',id,slug,kind,json(obj))
     recordAudit(user,slug,kind,id,row?'Edit':'Create',row?JSON.parse(row.body):null,obj);return {id}
   }
   check(row,'Select a record.')
   if(action==='delete'){run('DELETE FROM records WHERE id=?',row.id);recordAudit(user,slug,kind,row.id,'Delete',JSON.parse(row.body),null);return {}}
   check(kind==='booking')
   if(action==='revoke'){update(row,v.rev,{token:null,expiry:null});mark('records',row.id+':guide',log(user,'Revoke guest guide',slug,'Booking '+row.id.slice(0,10)));return {}}
   const b=JSON.parse(row.body)
   check(h.live&&b.status==='Confirmed'&&b.end>=todayInIndia(),'Only active or upcoming confirmed stays can receive a guide.')
   const key=rand()
   update(row,v.rev,{token:digest(key),expiry:Math.min(Date.now()+30*86400000,Date.parse(b.end+'T23:59:59+05:30'))})
   mark('records',row.id+':guide',log(user,'Issue guest guide',slug,'Booking '+row.id.slice(0,10)));return {key}
 })()
}
