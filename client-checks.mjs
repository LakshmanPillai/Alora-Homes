// Smoke-test client render functions with a minimal DOM. No third-party packages.
import assert from 'node:assert/strict'
import {initial,privateDefaults} from './home.mjs'
globalThis.addEventListener=()=>{};const {editor,privateEditor,editField}=await import('./dist/editor.js')
import {todayInIndia} from './dist/reservation.js'
import {offset} from './dist/finance.js'
const date=todayInIndia()
const s={slug:'hospet',owner:1,email:'test@example.org',users:[{email:'test@example.org',owner:1}],draft:initial(),live:initial(),private:structuredClone(privateDefaults),homes:[['hospet','Alora Homes',true]],bookings:[{name:'Test guest',id:'abc',start:date,end:offset(date,1),amount:123456,paid:10000,people:3,status:'Confirmed',time:'16:00',consent:true,phone:'919999999999'}],expenses:[]}
const stamp={updated:{name:'Sample editor',color:'#3976d2',at:Date.now()},created:null}
s.profile={name:'Sample editor',color:'#3976d2',actor:'actor1'}
s.attribution={records:{abc:stamp},draft:{title:stamp,'photos.0':stamp,'excerpts.0':stamp,'days.0.1.0':stamp},private:{wifi:stamp},properties:{hospet:{property:stamp}},accounts:{actor1:stamp}}
editField({name:'faq.1.1',value:'Test & edit'},s)
assert.match(editor('Website',s),/Test &amp; edit/)
editField({name:'wifi',value:'test private'},s)
assert.match(privateEditor(s),/test private/)
const el=()=>({dataset:{},children:[],append(child){this.children.push(child)},replaceChildren(){this.children=[]},scrollIntoView(){},showModal(){this.open=true},close(){this.open=false},querySelectorAll(){return []},setAttribute(){}})
const dom=new Map()
const get=k=>{if(!dom.has(k))dom.set(k,el());return dom.get(k)}
const events={}
globalThis.location=new URL('https://example.org/admin')
globalThis.window=globalThis
globalThis.document={querySelector:get,getElementById:get,addEventListener:(k,fn)=>events[k]=fn,createElement:el}
globalThis.addEventListener=()=>{}
globalThis.scrollTo=()=>{}
globalThis.fetch=async(url)=>({ok:true,json:async()=>url.endsWith('/activity')?{rows:[{id:1,actor:'actor1',name:'Sample editor',color:'#3976d2',at:Date.now(),action:'Edit',slug:'hospet',target:'expense 1',detail:'amount changed'}],actors:[{id:'actor1',name:'Sample editor',color:'#3976d2'}],actions:['Edit']}:s})
await import('./dist/admin.js')
const wait=()=>new Promise(r=>setImmediate(r))
await wait()
const click=async(action,id='')=>{events.click({target:{closest:q=>q==='[data-action]'?{dataset:{action,id}}:null}});await wait();assert(!get('#notice').textContent,get('#notice').textContent)}
const html=()=>get('#app').innerHTML
assert.match(html(),/Test guest/)
for(const page of ['Overview','Calendar','Bookings','Finances','Properties','Family','Gallery','Reviews','Itineraries','Guest guide','Website','Activity']){
 await click('nav',page)
 assert(html().includes('<h1>'+page+'</h1>'))
 if(['Bookings','Website','Gallery','Reviews','Itineraries','Guest guide','Properties','Family'].includes(page))assert.match(html(),/Updated by <b>Sample editor/);if(page==='Activity')assert.match(html(),/Export filtered CSV/)
 assert(!html().includes('NaN')&&!html().includes('undefined'),page)
}
for(const action of ['booking','expense','welcome']){
 await click(action,action==='expense'?'':'abc')
 assert(get('#modal').open)
 if(action==='welcome'){assert.match(get('#modal').innerHTML,/wa.me/);const link=get('#modal').innerHTML.match(/href="(https:\/\/wa.me\/[^"]+)"/)[1];assert.match(new URL(link).searchParams.get('text'),/Hi Test guest,/);assert(!get('#modal').innerHTML.includes('test private'))}
 await click('close')
}
// Exercise the expense form submission and the date-filter refresh without a browser.
await click('nav','Finances');await click('expense');
const form={dataset:{form:'expense',id:''},values:{date:'2025-04-12',category:'Cleaning',amount:'1234.50',note:''}};
globalThis.FormData=class {constructor(f){this.values=f.values} [Symbol.iterator](){return Object.entries(this.values)[Symbol.iterator]()}};
globalThis.fetch=async(url,opts)=>{if(url.endsWith('/save')){const payload=JSON.parse(opts.body);assert.equal(payload.data.amount,123450);s.expenses=[{...payload.data,id:'expense-test',rev:0}];s.attribution.records['expense-test']=stamp;return {ok:true,json:async()=>({id:'expense-test'})}}return {ok:true,json:async()=>s}};
events.submit({preventDefault(){},target:form});await wait();assert.match(html(),/April 2025/);assert.match(html(),/Cleaning · ₹1,234.5/);assert.match(html(),/Updated by <b>Sample editor/);assert(!get('#modal').open);
get('#routes').textContent=JSON.stringify(s.draft.days);globalThis.history={replaceState(){}}
await import('./dist/trips.js')
for(const [i,b] of get('lengths').children.entries()){
 b.onclick();assert.equal(get('itinerary').children.length,i+1)
 assert(get('itinerary').children.every(d=>d.children.length>=5))
}
const {activityCSV}=await import('./dist/attribution.js')
const csv=activityCSV([{at:Date.now(),name:'=SUM(1,2)',actor:'actor1',action:'Edit',slug:'hospet',target:'Expense',detail:'amount: 100 → 200'}])
assert.match(csv,/Date\/time \(IST\)/);assert(csv.includes("'=SUM(1,2)"));assert.match(csv,/amount: 100 → 200/)
console.log('Passed client render checks for all eleven admin pages, three dialogs, content fields and five itinerary choices.')
