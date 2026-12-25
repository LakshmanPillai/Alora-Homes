import {$,esc as e,post,field as f,takeKey,fmt} from './common.js'
const key=takeKey()
const root=$('#app')
async function load(v){
 try{
 const g=await post('guest',{key,...v})
 const p=(k,t)=>t?'<div><h3>'+k+'</h3><p>'+e(t)+'</p></div>':''
 root.innerHTML=`<main class="stack"><div class="cover"><strong>${e(g.brand)}</strong><h1>Welcome, ${e(g.name)}</h1><p>${fmt(g.start)} – ${fmt(g.end)} · ${g.people} guests</p></div>
 <section class="card stack"><h2>Getting here</h2>${p('Agreed check-in time',g.time)}${p('Address',g.address||'Contact your host for the exact address.')}
 ${g.pin?'<a class="btn primary" target="_blank" rel="noreferrer" href="'+e(g.pin)+'">Open directions ↗</a>':''}
 ${p('On arrival',g.arrival)}${p('Property manager',[g.manager,g.contact].filter(Boolean).join(' · '))}
 <a class="btn" href="tel:${e(g.phone.replaceAll(' ',''))}">Call ${e(g.phone)}</a></section>
 <section class="card stack">${p('Wi-Fi network',g.ssid)}${p('Password',g.wifi)}${p('House rules',g.rules)}
 ${g.checkID?'<p>Show your ID in person at arrival. No document upload is needed.</p>':''}
 <a href="/${g.slug==='hospet'?'':g.slug+'/'}#trip" target="_blank" rel="noreferrer">Explore the Hampi itineraries ↗</a></section>
 <form id="confirm" class="card stack"><h2>${g.reply?'Arrival saved ✓':'Tell us when to expect you'}</h2>
 <p>Optional. Your host will see these details. Changes to the reservation must be made on Airbnb.</p>
 <div class="cols">${f('Expected arrival (IST)','time',g.reply?.time||g.time,'time')}${f('Guests arriving','people',g.reply?.people||g.people,'number','required min="1" max="'+g.people+'"')}</div>
 <label class="row"><input type="checkbox" required>I’ve read the house rules.</label>
 <button class="primary">${g.reply?'Update arrival':'Confirm arrival plans'}</button></form>
 <small>Keep this private link within your group. Reopen the original link anytime to see this guide.</small></main>`
 $('#confirm').onsubmit=ev=>{ev.preventDefault();load({...Object.fromEntries(new FormData(ev.target)),ack:true,rev:g.rev})}
 if(v)$('#confirm').scrollIntoView()
 }catch(err){root.innerHTML='<main><div class="card"><h2>Private guest guide</h2><p>'+e(err.message)+'</p><p>Please reopen the latest link from your host.</p></div></main>'}
}
load()
