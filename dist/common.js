export const $=s=>document.querySelector(s)
export const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;")
export async function post(action,body={}){
 const r=await fetch('/api/'+action,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})
 const data=await r.json()
 if(!r.ok){if(r.status===401&&action!=='login')location.reload();throw Error(data.error||'Try again.')}
 return data
}
export const fmt=d=>new Date(d+'T12:00:00Z').toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'})
export const field=(label,key,value='',type='text',attrs='required')=>type==='checkbox'?
 '<label class="row"><input type="checkbox" name="'+key+'" '+(value?'checked':'')+'>'+esc(label)+'</label>':
 '<label>'+esc(label)+(type==='area'?'<textarea name="'+key+'" '+attrs+'>'+esc(value)+'</textarea>':'<input name="'+key+'" type="'+type+'" value="'+esc(value)+'" '+attrs+'>')+'</label>'
export const brand='<div class="brand"><img src="/assets/alora.svg" alt=""><div>Alora Homes<small>Management</small></div></div>'
export const flash=msg=>{
 const n=$('#notice');n.textContent=msg;n.hidden=false
 clearTimeout(flash.t);flash.t=setTimeout(()=>n.hidden=true,4500)
}
export const takeKey=()=>{const key=location.hash.slice(1);if(key)history.replaceState({},'',location.pathname);return key}
addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
