import {attribution} from './attribution.js'
import {$,esc as e,field as f} from './common.js'
const groups={faq:['Questions & answers','Question','Answer'],excerpts:['Airbnb reviews','Guest display name','Authorised review excerpt'],amenities:['Amenities','Icon','Amenity'],details:['Stay details','Heading','Description'],photos:['Gallery','Photo','Caption','Image description']}
const amenities=['wind','wifi','pot','car','plug','desk','tv','paw']
const control=(name,k,i,a)=>'<button type="button" data-action="'+a+'" data-key="'+k+'" data-index="'+i+'">'+name+'</button>'
const itemTools=(k,i,len)=>'<div class="row">'+(i>0?control('↑ Up',k,i,'up'):'')+(i<len-1?control('↓ Down',k,i,'down'):'')+control('Remove',k,i,'drop')+'</div>'
let draftMeta={},privateMeta={},rowMeta=new WeakMap()
export function initAttribution(s){
 draftMeta=s.attribution?.draft||{};privateMeta=s.attribution?.private||{};rowMeta=new WeakMap()
 const bind=(rows,path)=>rows.forEach((r,i)=>rowMeta.set(r,draftMeta[path+'.'+i]||null))
 for(const k of Object.keys(groups))bind(s.draft[k]||[],k)
 s.draft.days.forEach((d,i)=>bind(d[1],'days.'+i+'.1'))
}
const note=k=>attribution(draftMeta[k])
const priv=k=>attribution(privateMeta[k])
const rowNote=r=>attribution(rowMeta.get(r),rowMeta.has(r)?'No recorded editor yet':'New entry · save to record editor')
function collection(p,k){
 const [title,...labels]=groups[k]
 return '<div class="card stack"><h2>'+title+'</h2>'+note(k)+p[k].map((row,i)=>{
 const cells=labels.map((label,j)=>{
   const name=k+'.'+i+'.'+j
   if(k==='photos'&&!j)return '<img alt="" src="'+(row[0].startsWith('upload-')?'/image/'+row[0]:'/assets/'+row[0]+'.avif')+'">'
   if(k==='amenities'&&!j)return '<label>Icon<select name="'+name+'">'+amenities.map(a=>'<option '+(row[0]===a?'selected':'')+'>'+a+'</option>').join('')+'</select></label>'
   return f(label,name,row[j],j===1&&!['photos','amenities'].includes(k)?'area':'text')
 }).join('')
 return '<section class="line stack"><div class="'+(k==='photos'?'item':k==='amenities'?'cols':'stack')+'">'+cells+'</div>'+itemTools(k,i,p[k].length)+rowNote(row)+'</section>'
 }).join('')+(k==='photos'?'':control('+ Add entry',k,0,'add'))+'</div>'
}
const fields=(p,rows,notes=note)=>'<div class="cols">'+rows.map(([k,n,t='text',a='required'])=>'<div class="field-with-editor">'+f(n,k,p[k],t,a)+notes(k)+'</div>').join('')+'</div>'
function website(p){
 return '<section class="card stack"><h2>Listing</h2>'+fields(p,[['brand','Property name'],['host','Host name'],['town','Town'],['region','State'],['listing','Airbnb room URL','url'],['whatsapp','WhatsApp · digits with country code','tel'],['area','Approximate area for Maps'],['max','Maximum guests','number'],['bedrooms','Bedrooms','number'],['bathrooms','Bathrooms','number'],['pet','Pet friendly','checkbox']])+
 '<small>Use a neighbourhood or town only. Put the exact directions in Guest guide.</small></section>'+
 '<section class="card stack"><h2>Homepage</h2>'+fields(p,[['title','Headline'],['subtitle','Italic line'],['tagline','Stay heading'],['tagline2','Stay italic line']])+f('Short introduction','intro',p.intro,'area','required maxlength="300"')+note('intro')+f('Description','description',p.description,'area')+note('description')+'</section>'+['amenities','details','faq'].map(k=>collection(p,k)).join('')
}
let selected=0
function routes(p){
 const [title,stops]=p.days[selected],k='days.'+selected+'.1'
 return '<section class="card stack"><p>One-day visitors see the highlights route. The other plans share days 1–2 and add one day at a time.</p><div class="row">'+p.days.map((_,i)=>'<button type="button" class="'+(selected===i?'primary':'')+'" data-index="'+i+'" data-action="select">'+(i?'Day '+i:'1-day highlights')+'</button>').join('')+'</div>'+f('Route name','days.'+selected+'.0',title)+note('days.'+selected+'.0')+note('days.'+selected)+
 stops.map((row,j)=>'<div class="line stack"><div class="cols">'+row.map((v,i)=>f(['Time','Stop','Advice','Google Maps search'][i],k+'.'+j+'.'+i,v,i===2?'area':'text')).join('')+'</div>'+itemTools(k,j,stops.length)+rowNote(row)+'</div>').join('')+control('+ Add stop',k,0,'add')+'</section>'
}
export function editor(page,s){
 const p=s.draft,changed=JSON.stringify(s.live)!==JSON.stringify(p)
 const main=page==='Website'?website(p):page==='Gallery'?'<section class="card stack"><h2>Add photos</h2><p>Choose a JPEG, WebP or PNG under 15 MB. We resize the image and remove metadata before upload. Keep at least five images.</p><input type="file" accept="image/png,image/jpeg,image/webp" id="upload"><button type="button" data-action="upload">Upload to draft</button></section>'+collection(p,'photos'):
 page==='Reviews'?'<section class="card stack">'+fields(p,[['rating','Airbnb rating / 5','number','required min="0" max="5" step=".01"'],['reviewCount','Number of reviews','number','required min="0"'],['reviewed','Snapshot month and year']])+'</section>'+collection(p,'excerpts'):routes(p)
 return '<form class="stack" data-form="editor">'+(changed?'<div class="callout">Unpublished changes. Publishing updates all public sections for this home.</div>':'')+main+
 '<div class="bar tools"><div class="row"><button value="draft" formnovalidate>Save draft</button><a class="btn" target="_blank" rel="noopener" href="/preview?home='+s.slug+'">Preview saved ↗</a></div><div class="row">'+(s.live?'<button type="button" data-action="reset" class="plain">Discard draft</button>':'')+'<button class="primary" value="publish">Publish all</button></div></div></form>'
}
export function privateEditor(s){
 const p=s.private
 return '<form class="stack" data-form="editor"><section class="stack card"><h2>Arrival & contacts</h2><div class="callout">Leave unknown details blank. Saving updates all active private guides for this property. Anyone with a valid link can read these details.</div>'+fields(p,[['address','Full address','area',''],['pin','Google Maps share link','url',''],['manager','Manager name','text',''],['contact','Manager phone','text',''],['ssid','Guest Wi-Fi network','text','autocomplete="off"'],['wifi','Guest Wi-Fi password','password','autocomplete="new-password"']],priv)+'</section><section class="card stack"><h2>Welcome message</h2><p>The greeting and instructions appear in WhatsApp drafts. Keep access codes and Wi-Fi passwords out of these two fields.</p>'+
 f('Greeting after the guest’s name','welcome',p.welcome,'area','')+priv('welcome')+f('Arrival instructions','arrival',p.arrival,'area','')+priv('arrival')+f('House rules · private guide','rules',p.rules,'area','')+priv('rules')+
 f('I have disclosed an in-person ID check in my Airbnb rules. Enable it for this home.','checkID',p.checkID,'checkbox')+priv('checkID')+
 '<small>Record only whether IDs were checked. Never enter ID numbers or copies here.</small></section><button class="primary" value="settings">Save private settings</button></form>'
}
const at=(p,k)=>k.split('.').reduce((a,b)=>a[b],p)
export function editField(input,s){
 if(!input.name)return
 const path=input.name.split('.'),k=path.pop()
 const p=Object.hasOwn(s.private,k)&&!path.length?s.private:s.draft
 const target=path.reduce((a,b)=>a[b],p)
 target[k]=input.type==='checkbox'?input.checked:input.type==='number'?Number(input.value):input.value
}
export async function editEvent(btn,s,api){
 const {action:a,key}=btn.dataset,i=Number(btn.dataset.index),p=s.draft
 if(a==='select'){selected=i;return true}
 if(a==='upload'){
   if(p.photos.length>=40)throw Error('Remove a photo before uploading another.')
   const file=$('#upload').files[0]
   if(!file||file.size>15*1024*1024||!['image/png','image/jpeg','image/webp'].includes(file.type))throw Error('Select a JPEG, WebP or PNG under 15 MB.')
   const img=await createImageBitmap(file),ratio=Math.min(1,2000/Math.max(img.width,img.height))
   const c=document.createElement('canvas');c.width=Math.round(img.width*ratio);c.height=Math.round(img.height*ratio)
   c.getContext('2d').drawImage(img,0,0,c.width,c.height);img.close()
   const {id}=await api('upload',{data:c.toDataURL('image/webp',.85).split(',')[1]})
   p.photos.unshift([id,'','']);return true
 }
 const rows=at(p,key)
 if(a==='add')rows.push(key.startsWith('days')?['','','','']:key==='amenities'?['wind','']:['',''])
 if(a==='drop')rows.splice(i,1)
 if(a==='up'||a==='down')rows.splice(i+(a==='up'?-1:1),0,rows.splice(i,1)[0])
 return true
}
export async function saveEdits(action,s,api){
 if(action==='publish'&&!confirm('Publish all public draft sections for this home?'))throw Error('Your draft is still open.')
 await api(action,{rev:s.rev,data:action==='settings'?s.private:s.draft})
}
