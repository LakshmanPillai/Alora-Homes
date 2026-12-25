import {spawn} from 'node:child_process'
import {tmpdir} from 'node:os'
import {mkdtempSync,rmSync,readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {once} from 'node:events'
import assert from 'node:assert/strict'
import {randomBytes} from 'node:crypto'
import {todayInIndia} from './dist/reservation.js'
import {period,offset,csvText} from './dist/finance.js'
const port=21000+Math.floor(Math.random()*20000),origin='http://127.0.0.1:'+port
const tmp=mkdtempSync(resolve(tmpdir(),'alora-test-')),code=randomBytes(32).toString('hex')
let server=spawn(process.execPath,['serve.mjs'],{env:{...process.env,DATA_DIR:tmp,NODE_ENV:'test',SETUP_TOKEN:code,PORT:String(port)},stdio:['ignore','pipe','inherit']})
let cookie=''
async function call(action,params={},status=200,as=cookie,from=origin){
 const res=await fetch(origin+'/api/'+action,{method:'POST',headers:{origin:from,'content-type':'application/json',cookie:as},body:JSON.stringify({slug:'hospet',...params})})
 const result=await res.json()
 assert.equal(res.status,status,action+': '+(result.error||'Unexpected status'))
 if(res.headers.get('set-cookie'))cookie=res.headers.get('set-cookie').split(';')[0]
 return result
}
const read=async(path='/',auth='')=>(await fetch(origin+path,{headers:{cookie:auth}})).text()
try{
 await Promise.race([once(server.stdout,'data'),once(server,'exit').then(()=>{throw Error('Could not start test server')})])
 await call('state',{},401)
 await call('setup',{email:'example@test.org',code:'invalid'},403)
 const credentials={email:'owner@example.org',password:'Example-test-pass-34'}
 await call('setup',{...credentials,code})
 const owner=cookie
 await call('setup',{...credentials,code},403)
 await call('state',{},403,cookie,'https://other.invalid')
 let s=await call('state')
 assert.equal(s.draft.days.length,6)
 assert((await read('/admin')).includes('admin.js'))
 assert(!(await read('/data/alora.db')).includes('SQLite format'))
 const d=s.draft
 d.title='Sample <title> & "test"'
 d.excerpts.push(['A','An excellent stay.'])
 d.reviewCount=30
 await call('draft',{rev:s.rev,data:d})
 assert(!(await read()).includes('Sample &lt;'))
 assert((await read('/preview',cookie)).includes('Sample &lt;'))
 await call('draft',{rev:s.rev,data:d},409)
 await call('publish',{rev:1,data:{...d,listing:'incorrect'}},400)
 await call('publish',{rev:1,data:d})
 assert((await read()).includes('30 Airbnb reviews'))
 assert((await read()).includes('Sample &lt;title&gt;'))
 await call('settings',{rev:2,data:{...s.private,address:'PRIVATE SAMPLE ADDRESS',wifi:'PRIVATE TEST WIFI',pin:'https://maps.app.goo.gl/example'}})
 assert(!(await read()).includes('PRIVATE'))
 const {id:photo}=await call('upload',{data:readFileSync('dist/assets/hampi.webp').toString('base64')})
 assert.equal((await fetch(origin+'/image/'+photo)).status,404)
 d.photos.unshift([photo,'Custom','Uploaded image'])
 await call('publish',{rev:3,data:d})
 assert.equal((await fetch(origin+'/image/'+photo)).status,200)
 const start=todayInIndia(),end=offset(start,3)
 const b={start,end,status:'Confirmed',name:'Example Guest',time:'17:25',phone:'',consent:false,people:4,amount:600000,paid:400000,note:'',verified:false}
 const {id}=await call('save',{kind:'booking',data:b})
 const change={kind:'booking',id}
 await call('save',{kind:'booking',data:b},409)
 await call('save',{kind:'booking',data:{...b,status:'Blocked'}},409)
 await call('save',{kind:'booking',data:{...b,status:'Blocked',start:end,end:offset(end,1)}})
 const expenseData={date:start,category:'Cleaning',amount:50000,note:''};const ex=await call('save',{kind:'expense',data:expenseData});
 await call('save',{kind:'expense',id:ex.id,rev:0,data:{...expenseData,amount:70000}});
 assert.equal(period(await call('state'),+start.slice(0,4),+start.slice(5,7)-1).expenses,70000);
 await call('delete',{kind:'expense',id:ex.id,rev:1});assert.equal((await call('state')).expenses.length,0);
 await call('save',{kind:'expense',data:expenseData})
 const report=period(await call('state'),Number(start.slice(0,4)),0,12)
 assert.equal(report.net,550000);assert.equal(report.balance,200000)
 const edge={bookings:[{...b,start:'2028-02-28',end:'2028-03-02'}],expenses:[]}
 assert.equal(period(edge,2028,1).nights,2);assert.equal(period(edge,2028,2).nights,1)
 const {key}=await call('issue',{...change,rev:0})
 const guide=await call('guest',{key},200,'')
 assert.equal(guide.address,'PRIVATE SAMPLE ADDRESS');assert(!('paid' in guide))
 await call('guest',{key,ack:true,rev:guide.rev,people:4,time:'17:15'},200,'')
 assert.equal((await call('state')).bookings.find(r=>r.id===id).reply.time,'17:15')
 await call('revoke',{...change,rev:2})
 await call('guest',{key},410,'')
 const next=await call('issue',{...change,rev:3})
 await call('save',{...change,rev:4,data:{...b,status:'Cancelled'}})
 await call('guest',{key:next.key},410,'')
 const email='family@example.org'
 const invite=await call('invite',{email})
 await call('join',{email,code:invite.code,password:credentials.password})
 await call('invite',{email:'another@example.org'},403)
 assert.equal((await call('state')).owner,0)
 const member=cookie
 cookie=owner
 await call('remove',{email});await call('state',{},401,member)
 await call('addHome',{id:'new-home',name:'New Home'})
 assert.equal((await fetch(origin+'/new-home/')).status,404)
 const other=await call('state',{slug:'new-home'})
 assert.equal(other.bookings.length,0)
 const otherPhotos=[];for(let i=0;i<5;i++){const {id}=await call('upload',{slug:'new-home',data:readFileSync('dist/assets/hampi.webp').toString('base64')});otherPhotos.push([id,'Sample','Sample photo'])}
 await call('publish',{slug:'new-home',data:{...d,brand:'New Home',photos:otherPhotos,listing:'https://www.airbnb.com/rooms/1111'},rev:0})
 assert((await read()).includes('id="properties"'));assert.equal((await call('state',{slug:'new-home'})).expenses.length,0);
 await call('visibility',{slug:'new-home',rev:1,hidden:true});assert.equal((await fetch(origin+'/new-home/')).status,404);assert(!(await read()).includes('id="properties"'));
 await call('visibility',{slug:'new-home',rev:2,hidden:false});
 assert((await read('/new-home/')).includes('New Home'))
 await call('logout');await call('state',{},401)
 await call('login',credentials)
 assert.equal((await call('state')).bookings.length,2)
 const year=+start.slice(0,4);assert.match(csvText(await call('state'),year),/"Expense".*"Cleaning".*"500"/);assert(!csvText(await call('state',{slug:'new-home'}),year).includes('Cleaning'));
 const exited=once(server,'exit');server.kill();await exited;server=spawn(process.execPath,['serve.mjs'],{env:{...process.env,DATA_DIR:tmp,NODE_ENV:'test',SETUP_TOKEN:code,PORT:String(port)},stdio:['ignore','pipe','inherit']});await once(server.stdout,'data');await call('login',credentials);assert.equal((await call('state')).expenses[0].amount,50000);assert((await read()).includes('id="properties"'))
 console.log('Passed account, family, permissions, preview, publish, photos, reservations, expenses, dates, guest links, revocation and additional property tests.')
}finally{
 if(server.exitCode===null){const exit=once(server,'exit');server.kill();await exit}
 rmSync(tmp,{recursive:true,force:true})
}
