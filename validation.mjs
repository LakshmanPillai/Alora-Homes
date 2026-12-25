import {initial,privateDefaults} from './home.mjs'
export function check(condition,error='Check the form fields.',status=400){
 if(!condition)throw Object.assign(new Error(error),{status})
}
export function str(value,max=200,blank=false){
 check(typeof value==='string'&&value.length<=max&&(blank||value.trim()),'Please complete all required fields within the length limits.')
 return value.trim()
}
const integer=(v,lo,hi)=>{check(Number.isInteger(v)&&v>=lo&&v<=hi,'Number outside allowed range.');return v}
const bool=v=>{check(typeof v==='boolean');return v}
function list(v,min,max,fn){check(Array.isArray(v)&&v.length>=min&&v.length<=max,'Expected '+min+' to '+max+' entries.');return v.map(fn)}
const tuple=(v,...lengths)=>list(v,lengths.length,lengths.length,(s,i)=>str(s,lengths[i]))
const seed=initial()
export function content(v,slug,available,draft=false){
 const p={slug}
 for(const k of ['town','region','brand','title','subtitle','tagline','tagline2','intro','description','host','area','reviewed','listing','whatsapp']) p[k]=str(v[k],k==='description'?1800:300,draft)
 check(draft&&!p.listing||/^https:\/\/www\.airbnb\.(co\.in|com)\/rooms\/\d+\/?$/.test(p.listing),'Use an Airbnb room URL without search parameters.')
 check(/^\d{8,15}$/.test(p.whatsapp),'Use a WhatsApp number with country code, digits only.')
 p.phone='+'+p.whatsapp
 p.rating=(integer(Math.round(Number(v.rating)*100),0,500)/100).toFixed(2).replace(/(\.\d)0$/,'$1')
 p.reviewCount=integer(v.reviewCount,0,1000000)
 p.pet=bool(v.pet)
 for(const k of ['max','bedrooms','bathrooms'])p[k]=integer(v[k],1,50)
 p.photos=list(v.photos,draft?0:5,40,row=>{
   const a=tuple(row,80,100,250)
   check((slug==='hospet'&&seed.photos.some(([key])=>key===a[0]))||(/^upload-[a-f0-9]{32}$/.test(a[0])&&available(a[0])),'Choose a valid photo.')
   return a
 })
 p.amenities=list(v.amenities,draft?0:1,30,row=>{const a=tuple(row,20,90);check(seed.amenities.some(r=>r[0]===a[0]));return a})
 p.excerpts=list(v.excerpts,0,50,r=>tuple(r,80,600))
 for(const k of ['faq','details'])p[k]=list(v[k],draft?0:1,35,r=>tuple(r,250,1800))
 p.days=list(v.days,6,6,r=>[str(r[0],100),list(r[1],1,15,stop=>tuple(stop,30,120,750,180))])
 return p
}
export function settings(v){
 const p={}
 for(const k of Object.keys(privateDefaults))p[k]=k==='checkID'?bool(v[k]):str(v[k],1600,true)
 if(p.pin)check(/^https:\/\/(maps\.app\.goo\.gl\/|www\.google\.(com|co\.in)\/maps[/?]|maps\.google\.com\/)[^\s]+$/.test(p.pin),'Paste a Google Maps HTTPS link.')
 return p
}
export function date(v){
 check(typeof v==='string'&&/^20\d\d-\d\d-\d\d$/.test(v)&&isFinite(Date.parse(v))&&new Date(v).toISOString().startsWith(v),'Choose a valid date.')
 return v
}
export function time(v){check(typeof v==='string'&&(!v||/^([01]\d|2[0-3]):[0-5]\d$/.test(v)),'Use a valid arrival time.');return v}
const money=v=>integer(v,0,10000000000)
export function expense(v){return {date:date(v.date),category:str(v.category,60),note:str(v.note,250,true),amount:money(v.amount)}}
export function booking(v,p,priv){
 const b={status:v.status,start:date(v.start),end:date(v.end)}
 check(['Confirmed','Pending','Cancelled','Blocked'].includes(v.status))
 check(b.start<b.end,'Checkout must be after arrival.')
 if(b.status==='Blocked')return {...b,name:'Maintenance',note:str(v.note,300,true),amount:0,paid:0}
 const phone=str(v.phone,16,true)
 check(!phone||/^\+?[1-9]\d{7,14}$/.test(phone),'Check the guest number and include the country code.')
 check(!v.consent||phone,'Enter the guest’s WhatsApp number first.')
 check(v.paid<=v.amount,'Received amount exceeds revenue.')
 return {...b,name:str(v.name,100),phone,consent:bool(v.consent),time:time(v.time),people:integer(v.people,1,p.max),note:str(v.note,300,true),amount:money(v.amount),paid:money(v.paid),verified:priv.checkID&&bool(v.verified)}
}
