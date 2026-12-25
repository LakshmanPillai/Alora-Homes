const days=JSON.parse(document.querySelector('#routes').textContent);
const find=id=>document.getElementById(id)
function add(parent,tag,text){
 const el=document.createElement(tag);el.textContent=text;parent.append(el);return el
}
function show(n){
 const path=n===1?[days[0]]:days.slice(1,n+1)
 const url=new URL(location.href);url.searchParams.set('days',n);url.hash='trip'
 find('shareTrip').href='https://wa.me/?text='+encodeURIComponent('Hampi in '+n+(n===1?' day':' days')+' with Alora Homes\n'+url)
 for(const b of find('lengths').children)b.setAttribute('aria-pressed',+b.value===n)
 const root=find('itinerary');root.replaceChildren()
 path.forEach(([title,stops],i)=>{
  const section=add(root,'article','')
  add(section,'h3','Day '+(i+1)+' · '+title)
  for(const [time,stop,note,query] of stops){
   const row=add(section,'div','')
   add(row,'strong',time)
   const box=add(row,'div','');add(box,'b',stop);add(box,'p',note)
   const map=add(row,'a','Map ↗');map.href='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(query)
   map.target='_blank';map.rel='noopener noreferrer';map.setAttribute('aria-label','Map for '+stop)
  }
 })
}
for(let n=1;n<=5;n++){
 const b=add(find('lengths'),'button',n+(n===1?' day':' days'));b.value=n
 b.onclick=()=>{show(n);history.replaceState(null,'','?days='+n+'#trip')}
}
const len=Number(new URL(location.href).searchParams.get('days'))
show([1,2,3,4,5].includes(len)?len:2)
find('printTrip').onclick=()=>window.print()
