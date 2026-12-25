import {attribution,actor,stamp,csvDownload} from './attribution.js'
import {$,esc as e,post,field as f,brand,flash,takeKey,fmt} from './common.js'
import {todayInIndia} from './reservation.js'
import {money,offset,period,exportCSV,first} from './finance.js'
import {editor,privateEditor,editEvent,editField,saveEdits,initAttribution} from './editor.js'
const art={
 Overview:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
 Calendar:'M4 5h16v16H4z M8 3v4m8-4v4M4 10h16M8 14h2m4 0h2m-8 3h2',
 Bookings:'M5 5h14v16H5zM9 3h6v4H9zM9 12h6M9 16h4',
 Finances:'M3 4v16h18M7 15v-4m5 4V6m5 9V9',
 Properties:'M3 10l9-7 9 7v11h-7v-7h-4v7H3z',
 Website:'M3 10l9-7 9 7v11h-7v-7h-4v7H3z',
 Gallery:'M3 4h18v16H3z M3 17l5-5 4 4 4-6 5 7 M8 8h1',
 Reviews:'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z',
 Itineraries:'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2z M9 3v16m6-14v16',
 'Guest guide':'M5 10h14v11H5zM8 10V7a4 4 0 018 0v3m-4 4v3',
 Activity:'M4 6h16M4 12h16M4 18h16M7 3v6M12 9v6M17 15v6',
 Family:'M16 20v-2a6 5 0 00-12 0v2 M10 3a4 4 0 100 8 4 4 0 100-8M17 4q6 4 0 7m1 3q4 1 4 6',
 Plus:'M12 5v14M5 12h14',Close:'M6 6l12 12M6 18L18 6',Arrow:'M6 18L18 6H8M18 6v10',
 Rupee:'M6 4h12M6 9h12M6 4h4a5 5 0 010 10H7l8 7'
}
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+art[k]+'"/></svg>'
const app=$('#app'),modal=$('#modal'),token=takeKey(),today=todayInIndia()
const months='January February March April May June July August September October November December'.split(' ')
const button=(text,a,id='',css='')=>'<button type="button" class="'+css+'" data-action="'+a+'" data-id="'+e(id)+'">'+text+'</button>'
const badge=b=>'<span class="badge '+b+'">'+b+'</span>'
const blank=(title,sub)=>'<div class="blank"><b>'+title+'</b><small>'+sub+'</small></div>'
const pageUrl=slug=>slug==='hospet'?'/':'/'+slug+'/'
let slug='hospet',s,page='Overview',m=Number(today.slice(5,7))-1,y=+today.slice(0,4),dirty=false,busy=false,visibleYear=false
const api=(a,b)=>post(a,{slug,...b})
function error(err){
 const box=modal.open?$('#modal .error'):$('#login .error')
 if(box){box.textContent=err.message;box.scrollIntoView({block:'nearest'})}
 else flash(err.message)
}
const auth=async()=>{
 const status=await post('status')
 if(status.email&&!token)return refresh()
 const mode=token?'join':status.setup?'setup':'login'
 app.innerHTML='<div class="center"><form class="card stack" id="login">'+brand+'<h1>'+({join:'Join your family',setup:'Set up your home',login:'Welcome back'})[mode]+'</h1><p>'+({join:'Use the email your invitation was issued for.',setup:'Create your first owner account. The one-time code is in your local terminal or private hosting settings.',login:'Sign in to manage your properties and bookings.'})[mode]+'</p>'+
 (status.setup?f('Private setup code','code','','password','required autocomplete="off"'):'')+f('Email address','email','','email','required autocomplete="username"')+(mode==='setup'||mode==='join'?f('Full name','name','','text',mode==='join'?'maxlength="80" placeholder="Name from invitation if provided"':'required maxlength="80"'):'')+
 f(mode==='login'?'Password':'Choose a password · 12+ characters','password','','password','required minlength="12" maxlength="160" autocomplete="'+(mode==='login'?'current':'new')+'-password"')+
 '<div class="error"></div><button class="primary">'+(mode==='login'?'Sign in':'Create account')+'</button><a href="/">← Visit website</a></form></div>'
 $('#login').dataset.form=mode
}
async function refresh(){
 s=await api('state');s.bookings.sort((a,b)=>a.start.localeCompare(b.start));s.expenses.sort((a,b)=>b.date.localeCompare(a.date))
 initAttribution(s);if(page==='Activity')await loadActivity();dirty=false;draw()
}
function dialog(title,content){
 modal.innerHTML='<div class="bar"><h2>'+e(title)+'</h2><button aria-label="Close" type="button" data-action="close" class="plain">'+icon('Close')+'</button></div>'+content+'<p class="error"></p>'
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
function changeOK(){return !dirty||confirm('Leave and discard unsaved changes?')}
window.onbeforeunload=ev=>{if(dirty){ev.preventDefault();ev.returnValue=true}}
const descriptions={Overview:'A snapshot of your property',Bookings:'Enter Airbnb reservations here. The calendar reflects manual entries.',Calendar:'Check-in nights are included. Checkout nights are free.',Finances:'Amounts in INR · revenue is assigned to the month of check-in.',Properties:'Manage your portfolio and public availability.',Website:'Update your public listing and publish when ready.',Gallery:'The first five photos form the homepage grid.',Reviews:'Update your Airbnb snapshot manually. Publish only authorised quotes.',Itineraries:'Edit the six route days used by your five travel plans.','Guest guide':'Private settings for confirmed guests. Keep these out of public content.',Family:'Manage sign-in and property access.',Activity:'Private history of saved changes across all properties. Times are in IST.'}
const addBooking=()=>button(icon('Plus')+' Add booking','booking','','primary')
function draw(){
 const nav=Object.keys(descriptions).map((name,i)=>({0:'<small>Manage</small>',4:'<small>Public site</small>',9:'<small>Settings</small>'}[i]||'')+button(icon(name)+name,'nav',name,name===page?'selected':'')).join('')
 app.innerHTML=`<div class="layout"><aside>${brand}<nav>${nav}</nav><footer><small>${actor(s.profile||{name:s.email})}<br>${e(s.email)}<br>${s.owner?'Owner':'Family admin'}</small>${button('Sign out','logout')}</footer></aside>
 <div><header><div class="row">${icon('Website')}<select id="home" aria-label="Current property">${s.homes.map(([id,n,live,status])=>'<option value="'+id+'" '+(id===slug?'selected':'')+'>'+e(n)+(status==='Unavailable'?' (unavailable)':live?'':' (draft)')+'</option>').join('')}</select></div>
 <a href="${s.live&&!s.hidden?pageUrl(slug):'/preview?home='+slug}" target="_blank" rel="noopener">${s.live&&!s.hidden?'View site':'Preview'} ${icon('Arrow')}</a></header>
 <main><div class="bar heading"><div><h1>${page}</h1><p>${descriptions[page]}</p></div><div class="row">
 ${['Overview','Calendar','Bookings'].includes(page)?addBooking():page==='Finances'?button('Export '+y+' CSV','export')+button('+ Expense','expense','','primary'):''}</div></div>
 <div class="stack" id="content">${content()}</div></main></div></div>`
 $('nav .selected')?.scrollIntoView({block:'nearest',inline:'nearest'})
}
function content(){
 if(page==='Activity')return activityView()
 if(page==='Family')return family()
 if(page==='Properties')return propertyManager()
 if(page==='Website')return '<div class="card bar"><span>Public status: '+(s.hidden?'Unavailable':s.live?'Published':'Draft')+'</span>'+(s.live?button(s.hidden?'Make available':'Hide property','visibility'):'')+attribution(s.attribution?.properties?.[slug]?.property)+(s.attribution?.properties?.[slug]?.published?'<div><small>Last publication</small>'+attribution(s.attribution.properties[slug].published)+'</div>':'')+'</div>'+editor(page,s)
 if(page==='Guest guide')return privateEditor(s)
 if(['Website','Reviews','Gallery','Itineraries'].includes(page))return editor(page,s)
 if(page==='Bookings')return '<div class="card stack"><div class="bar"><h2>Reservations · '+s.bookings.length+'</h2><input type="search" id="search" placeholder="Find a guest or status" aria-label="Find a guest or status"></div><div id="records">'+list(s.bookings.slice().reverse())+'</div></div>'
 if(page==='Calendar')return calendar(true)
 const annual=page==='Finances'&&visibleYear
 const stats=period(s,y,annual?0:m,annual?12:1)
 const metric=(k,n,value,cap)=>'<section class="card metric"><div class="bar"><span>'+n+'</span><span class="chip">'+icon(k)+'</span></div><b>'+value+'</b><small>'+cap+'</small></section>'
 const metrics='<div class="metrics">'+metric('Rupee','Revenue',money(stats.revenue),stats.count+' confirmed arrivals')+metric('Finances','Net income',money(stats.net),'After expenses')+metric('Bookings','Expenses',money(stats.expenses),money(stats.balance)+' outstanding')+metric('Calendar','Occupancy',stats.occupancy+'%',stats.nights+' booked nights')+'</div>'
 const controls='<div class="bar"><h2>'+(annual?'Full year':months[m])+' '+y+'</h2><div class="row">'+(page==='Finances'?button(annual?'Monthly view':'Yearly view','annual'):'')+button('‹ Previous','step',-1)+button('Next ›','step',1)+'</div></div>'
 const section=page==='Overview'?'<div class="duo">'+chart()+calendar(false)+'</div><div class="card"><div class="bar"><h2>Current & upcoming stays</h2>'+button('All bookings →','nav','Bookings','plain')+'</div>'+list(s.bookings.filter(b=>b.status==='Confirmed'&&b.end>today).slice(0,5))+'</div>':chart()+ledger(annual)
 return controls+metrics+section
}
function ledger(annual){
 const matches=d=>d.startsWith(first(y,m).slice(0,annual?4:7))
 return '<div class="card stack"><h2>Expenses</h2>'+(s.expenses.filter(b=>matches(b.date)).map(b=>'<div class="bar line"><div><b>'+e(b.category)+' · '+money(b.amount)+'</b><p>'+fmt(b.date)+' · '+e(b.note)+'</p>'+recordNote(b)+'</div>'+button('Edit','expense',b.id)+'</div>').join('')||'<p>No expenses in this period.</p>')+'</div><div class="card"><h2>Confirmed arrivals</h2>'+list(s.bookings.filter(b=>matches(b.start)&&b.status==='Confirmed'))+'</div><small>Enter net Airbnb payouts as revenue. Record expenses separately, without counting Airbnb fees twice. Occupancy counts booked nights across months. CSV includes all statuses and expenses for the selected year.</small>'
}
function chart(){
 const data=months.map((_,i)=>period(s,y,i)),max=Math.max(1,...data.flatMap(d=>[d.revenue,d.expenses]))
 return '<section class="card"><div class="bar"><h2>Revenue & expenses · '+y+'</h2><div class="row"><small><b class="dot"></b>Revenue</small><small><b class="dot" style="background:#86c9c1"></b>Expenses</small></div></div><div class="plot">'+data.map((d,i)=>{
 const label=months[i]+' · '+money(d.revenue)+' income · '+money(d.expenses)+' expenses'
 return '<button data-action="month" data-id="'+i+'" class="'+(i===m?'active':'')+'" title="'+label+'" aria-label="'+label+'"><i style="height:'+100*d.revenue/max+'%"></i><i style="height:'+100*d.expenses/max+'%"></i><span>'+months[i].slice(0,3)+'</span></button>'}).join('')+'</div><p style="margin-top:2rem">'+(max===1?'Add your first confirmed payout or expense to see it here.':'Select a month to view its figures.')+'</p></section>'
}
function calendar(full){
 const from=first(y,m)
 let grid='Sun Mon Tue Wed Thu Fri Sat'.split(' ').map(k=>'<small>'+k+'</small>').join('')+'<div></div>'.repeat(new Date(from).getUTCDay())
 for(let d=from;d<first(y,m+1);d=offset(d,1)){
   const row=s.bookings.filter(b=>b.status!=='Cancelled'&&b.start<=d&&b.end>d).sort((a,b)=>Number(a.status==='Pending')-Number(b.status==='Pending'))[0]
   grid+='<button data-action="booking" data-id="'+(row?.id||'')+'" data-day="'+d+'" class="'+(row?.status||'shade')+(today===d?' today':'')+'" title="'+e(row?.name||'Add booking')+'">'+Number(d.slice(-2))+(full?'<span>'+e(row?.name||'')+'</span>':'')+'</button>'
 }
 return '<section class="card stack"><div class="bar"><h2>'+months[m]+' '+y+'</h2><div class="row">'+(full?button('‹','step',-1)+button('Today','today')+button('›','step',1):button('Open →','nav','Calendar','plain'))+'</div></div><div class="calendar '+(full?'full':'')+'">'+grid+'</div><div class="row">'+badge('Confirmed')+badge('Pending')+badge('Blocked')+'</div></section>'
}
const recordNote=b=>attribution(s.attribution?.records?.[b.id])
function list(rows){
 return rows.map(b=>`<div class="bar line"><div><div class="row"><b>${e(b.name)}</b>${badge(b.status)}</div><p>${fmt(b.start)} – ${fmt(b.end)} ${b.people?' · '+b.people+' guests':''}</p>
 ${b.reply?'<p>Arrival confirmed for '+e(b.reply.time)+' · '+b.reply.people+' guests</p>':''}
 ${b.verified?'<small>ID checked in person</small>':''}${recordNote(b)}</div>
 <div class="row"><div><strong>${money(b.amount)}</strong>${s.attribution?.records?.[b.id+':revenue']?'<small>Revenue entry</small>'+attribution(s.attribution.records[b.id+':revenue']):''}</div>${b.status==='Confirmed'&&b.end>=today?button('Welcome','welcome',b.id):''}${button('Edit','booking',b.id)}</div></div>`).join('')||blank('No stays to show','Add a reservation or change your filters.')
}
function family(){
 return '<form class="card stack" data-form="rename"><h2>Your profile</h2>'+actor(s.profile||{name:s.email})+f('Display name','name',s.profile?.name||'','text','required maxlength="80"')+attribution(s.attribution?.accounts?.[s.profile?.actor])+'<button>Save name</button></form><div class="card stack"><h2>Change your password</h2><form class="stack" data-form="password"><div class="cols">'+f('Current password','current','','password')+f('New password · 12+ characters','password','','password')+'</div><button>Update password</button></form></div>'+
 (s.owner?'<div class="card stack"><h2>Family access</h2><p>Family admins can manage every home, reservation, guest guide and financial record. Only the owner manages accounts and creates properties.</p>'+s.users.map(u=>'<div class="bar line"><div>'+actor({...u,name:u.name||u.email})+'<p>'+e(u.email)+'</p>'+attribution(s.attribution?.accounts?.[u.actor])+'</div>'+(u.owner?'Owner':(u.expires?'Invitation pending':'Active')+(u.actor?button('Rename','renameMember',u.email):'')+button('Remove','remove',u.email,'danger'))+'</div>').join('')+
 '<form data-form="invite" class="stack">'+f('Full name','name','','text','required maxlength="80"')+f('Family member email','email','','email')+'<button class="primary">Create private invitation link</button></form></div>':'')
}
function propertyManager(){
 return '<div class="card stack"><h2>Your properties</h2>'+s.homes.map(([id,name,live,status])=>'<div class="bar line"><div><b>'+e(name)+'</b><p>'+e(status||(live?'Published':'Draft'))+'</p>'+attribution(s.attribution?.properties?.[id]?.property)+'</div>'+button('Manage','manageHome',id)+'</div>').join('')+'</div>'+(s.owner?'<form class="card stack" data-form="addHome"><h2>Add a property</h2><p>New properties stay private until published. Add their own listing, details and photos.</p><div class="cols">'+f('Display name','name')+f('URL slug, e.g. hampi-north','id')+'</div><button class="primary">Create unpublished property</button></form>':'<p>Only the owner can create properties.</p>')
}
let filters={},activityRows=[],activityActors=[],activityActions=[],moreActivity=false
async function loadActivity(append=false){
 const r=await api('activity',{...filters,before:append?activityRows.at(-1)?.id:undefined})
 moreActivity=r.rows.length>200;activityRows=(append?activityRows:[]).concat(r.rows.slice(0,200));activityActors=r.actors;activityActions=r.actions
}
function activityView(){
 const options=(name,label,items)=>'<label>'+label+'<select name="'+name+'"><option value="">All</option>'+items.map(([v,l])=>'<option value="'+e(v)+'" '+(filters[name]===v?'selected':'')+'>'+e(l)+'</option>').join('')+'</select></label>'
 return '<form class="card stack" data-form="activityFilter"><div class="cols">'+options('actor','Family member',activityActors.map(a=>[a.id,a.name||'Unnamed account']))+options('property','Property',s.homes.map(([id,name])=>[id,name]))+options('action','Action',activityActions.map(a=>[a,a]))+f('From','from',filters.from||'','date','')+f('To','to',filters.to||'','date','')+'</div><div class="row"><button class="primary">Apply filters</button>'+(s.owner?button('Export filtered CSV','activityExport'):'')+'</div></form><div class="card stack"><h2>Activity history</h2>'+ (activityRows.map(r=>'<article class="bar line"><div><div>'+actor(r)+'</div><b>'+e(r.action)+' · '+e(r.target)+'</b><p>'+e(r.slug||'Family account')+' · '+e(r.detail||'')+'</p></div><small>'+e(stamp(r.at))+'</small></article>').join('')||'<p>No recorded activity matches these filters.</p>')+(moreActivity?button('Load older activity','activityMore'):'')+'</div>'
}
async function exportActivity(){
 let before,rows=[]
 do{const r=await api('activity',{...filters,export:true,before});rows.push(...r.rows.slice(0,200));before=r.rows.length>200?r.rows[199].id:null}while(before)
 csvDownload(rows)
}
const find=(kind,id)=>s[kind==='expense'?'expenses':'bookings'].find(r=>r.id===id)
const cash=(label,key,v)=>f(label,key,(v||0)/100,'number','min="0" step="0.01" required')
function record(kind,id,date=today){
 const b=find(kind,id)||{},stay=kind==='booking',options=['Confirmed','Pending','Blocked','Cancelled']
 const body=stay?`<label>Status<select name="status" id="status">${options.map(o=>'<option '+(b.status===o?'selected':'')+'>'+o+'</option>').join('')}</select></label>
 <div class="cols">${f('Check-in','start',b.start||date,'date')}${f('Checkout','end',b.end||offset(date,1),'date')}</div>
 <div class="stack" id="guestFields"><div class="cols">${f('Guest name','name',b.name)}${f('Guests','people',b.people||1,'number','min="1" required')}${f('WhatsApp with country code','phone',b.phone,'tel','')}${f('Agreed check-in (IST)','time',b.time,'time','')}</div>
 ${f('Guest has opted in to WhatsApp updates','consent',b.consent,'checkbox')}
 ${s.private.checkID?f('IDs checked in person','verified',b.verified,'checkbox'):''}
 <div class="cols">${cash('Net payout expected (₹)','amount',b.amount)}${cash('Received (₹)','paid',b.paid)}</div><small>Changing dates, status, name, number or group size invalidates the guest link and clears the arrival reply.</small></div>`:
 f('Expense date','date',b.date||today,'date')+f('Category','category',b.category||'Housekeeping')+cash('Amount (₹)','amount',b.amount)
 dialog((id?'Edit ':'Add ')+kind,'<form class="stack" data-form="'+kind+'" data-id="'+id+'">'+body+f('Internal note · no IDs or passwords','note',b.note,'text','maxlength="250"')+(id?recordNote(b):'')+'<div class="bar"><button class="primary">Save '+kind+'</button>'+(id?button('Delete','delete',id,'danger'):'')+'</div></form>')
 if(stay){
   $('#status').onchange=()=>{const hidden=$('#status').value==='Blocked';$('#guestFields').hidden=hidden;$('#guestFields').querySelectorAll('input').forEach(el=>el.disabled=hidden)}
   $('#status').onchange()
 }
}
function welcome(id,key){
 const b=find('booking',id),p=s.live||s.draft,g=s.private
 const local=location.protocol!=='https:'
 const link=key?location.origin+'/guest#'+key:''
 const msg=['Hi '+b.name+',','',g.welcome,'','Check-in • '+fmt(b.start)+(b.time?' at '+b.time+' IST':''),'Checkout • '+fmt(b.end),'Guests • '+b.people,'','Property contact • '+p.phone,g.arrival,'',link?'Private directions, house rules & arrival details\n'+link:'Please contact us for arrival details.','', 'Have a pleasant journey!', 'Team '+p.brand].join('\n')
 dialog('Welcome · '+b.name,`<div class="stack">
 ${local?'<div class="callout">Local preview only. Guest links on this computer cannot be opened remotely. Host over HTTPS before sharing.</div>':''}
 ${!g.address||!g.pin?'<p>Add the private address and map link under Guest guide before sharing.</p>':''}
 <p>Use the Airbnb inbox by default. For consenting guests, open the verified WhatsApp chat with the message already filled in. Review and press Send. Opening a chat does not send a message.</p>
 <textarea id="message" rows="11" aria-label="Welcome message">${e(msg)}</textarea>
 <div class="row">${button('Copy message','copy','message','primary')}
 ${b.consent&&b.phone?'<a class="btn" target="_blank" rel="noreferrer" href="https://wa.me/'+b.phone.replace('+','')+'?text='+encodeURIComponent(msg)+'" id="sendchat">Send via WhatsApp ↗</a>':'<small>WhatsApp requires a number and consent.</small>'}</div>
 ${link?'<label>Private guide link<input readonly id="link" value="'+e(link)+'"></label><div class="row">'+button('Copy link','copy','link')+'<a target="_blank" rel="noreferrer" href="'+e(link)+'">Preview guide ↗</a></div>':''}
 ${attribution(s.attribution?.records?.[b.id+':guide'])}<p>${b.expiry>Date.now()?'A link is active until '+new Date(b.expiry).toLocaleString('en-IN',{timeZone:'Asia/Kolkata'})+' IST. Creating another revokes it.':'A link expires after 30 days or at the end of checkout day, whichever comes first.'} Only the newly generated link is shown. Share with the confirmed guest privately.</p>
 <div class="row">${button(b.expiry>Date.now()?'Replace link':'Create private guide','issue',id)}${b.expiry?button('Revoke','revoke',id,'danger'):''}</div></div>`)
}
async function handle(btn){
 const {action:a,id,day}=btn.dataset
 if(a==='close')return modal.close()
 if(a==='renameMember'){const u=s.users.find(u=>u.email===id);dialog('Rename family member','<form data-form="rename" class="stack"><input type="hidden" name="email" value="'+e(id)+'">'+f('Full name','name',u.name,'text','required maxlength="80"')+'<button class="primary">Save name</button></form>');return}
 if(a==='activityMore'){await loadActivity(true);draw();return}
 if(a==='activityExport'){await exportActivity();return}
 if(a==='copy'){
   const field=$('#'+id);field.select()
   try{await navigator.clipboard.writeText(field.value);btn.textContent='Copied ✓'}catch{btn.textContent='Use Ctrl+C'}
   return
 }
 if(a==='manageHome'){if(changeOK()){slug=id;page='Website';await refresh()}return}
 if(a==='visibility'){if(changeOK()&&confirm(s.hidden?'Make this property public?':'Hide this property from customers?')){await api('visibility',{rev:s.rev,hidden:!s.hidden});await refresh();flash('Availability updated')}return}
 if(a==='logout'){if(changeOK()){await api('logout');dirty=false;location.replace('/admin')}return}
 if(a==='nav'&&id===page&&dirty)return
 if(a==='nav'){
    if(!changeOK())return
    page=id;await refresh();scrollTo(0,0);return
 }
 if(a==='booking'||a==='expense')return record(a,id,day)
 if(a==='welcome')return welcome(id)
 if(a==='export')return exportCSV(s,y)
 if(a==='issue'||a==='revoke'||a==='delete'){
   const kind=a==='delete'?$('#modal form').dataset.form:'booking'
   const b=find(kind,id)
   if(a==='delete'&&!confirm('Permanently delete this entry?'))return
   if(a==='issue'&&b.expiry>Date.now()&&!confirm('Invalidate the previous guest link?'))return
   const r=await api(a,{id,rev:b.rev,kind})
   modal.close();await refresh()
   if(a==='issue')welcome(id,r.key)
   else flash(a==='delete'?'Deleted':'Guest link revoked')
   return
 }
 if(a==='remove'){
   if(confirm('Remove access for '+id+'?')){await api(a,{email:id});await refresh()}
   return
 }
 if(a==='step'){
   const d=first(y,m+Number(id)*(page==='Finances'&&visibleYear?12:1))
   if(+d.slice(0,4)<2000||+d.slice(0,4)>2099)return
   y=+d.slice(0,4);m=+d.slice(5,7)-1
 }else if(a==='month'){m=Number(id);visibleYear=false}
 else if(a==='today'){y=+today.slice(0,4);m=+today.slice(5,7)-1}
 else if(a==='annual')visibleYear=!visibleYear
 else if(a==='reset'){
    if(confirm('Discard the entire public draft and restore the published version?')){await api('reset',{rev:s.rev});await refresh()}
    return
 }else{
   if(await editEvent(btn,s,api)){if(a!=='select')dirty=true;$('#content').innerHTML=content()}
   return
 }
 draw()
}
async function submit(form,action){
 const mode=form.dataset.form,data=Object.fromEntries(new FormData(form))
 if(['setup','join','login'].includes(mode)){
   if(mode==='join')data.code=token
   await post(mode,data);return refresh()
 }
 if(mode==='activityFilter'){filters=data;await loadActivity();draw();return}
 if(mode==='editor'){
   for(const input of form.elements)if(input.name)editField(input,s)
   await saveEdits(action,s,api)
   dirty=false;await refresh()
   flash(action==='publish'?'Public site updated':action==='settings'?'Private settings saved':'Draft saved. Review it before publishing.');return
 }
 if(['booking','expense'].includes(mode)){
   const id=form.dataset.id
   data.amount=Math.round(100*Number(data.amount||0))
   if(mode==='booking'){
     data.paid=Math.round(100*Number(data.paid||0));data.people=Number(data.people)
     data.consent=!!data.consent;data.verified=!!data.verified
   }
   await api('save',{kind:mode,id,rev:find(mode,id)?.rev,data})
   if(mode==='expense'){y=Number(data.date.slice(0,4));m=Number(data.date.slice(5,7))-1;page='Finances'}
   modal.close();await refresh();flash(mode==='expense'?'Expense saved · totals updated':'Booking saved');return
 }
 const out=await api(mode,data)
 if(mode==='rename'){modal.close();await refresh();flash('Name saved');return}
 if(mode==='addHome'){slug=data.id;page='Website'}
 await refresh()
 if(mode==='invite'){
   dialog('Invitation created','<div class="stack"><p>Valid for 24 hours. Send privately to '+e(data.email)+'. '+(location.protocol==='http:'?'Local test link only.':'')+'</p><input id="invitation" readonly value="'+location.origin+'/admin#'+out.code+'">'+button('Copy link','copy','invitation','primary')+'</div>')
 }else flash(mode==='password'?'Password changed':'Draft created')
}
async function guarded(fn){
 if(busy)return
 busy=true
 try{await fn()}catch(err){error(err)}finally{busy=false}
}
document.addEventListener('submit',ev=>{ev.preventDefault();guarded(()=>submit(ev.target,ev.submitter?.value||'draft'))})
document.addEventListener('click',ev=>{
 const chat=ev.target.closest('#sendchat');if(chat)chat.href=chat.href.split('?')[0]+'?text='+encodeURIComponent($('#message').value)
 const b=ev.target.closest('[data-action]');if(b)guarded(()=>handle(b))})
document.addEventListener('change',ev=>{
 if(ev.target.id==='home'){
   if(!changeOK()){ev.target.value=slug;return}
   slug=ev.target.value;guarded(refresh)
 }
})
document.addEventListener('input',ev=>{
 if(ev.target.id==='search')$('#records').innerHTML=list(s.bookings.filter(b=>(b.name+' '+b.status).toLowerCase().includes(ev.target.value.toLowerCase())).reverse())
 if(ev.target.closest('[data-form="editor"]')){dirty=true;editField(ev.target,s)}
})
guarded(auth)
