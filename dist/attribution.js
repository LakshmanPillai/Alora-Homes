import {esc as e} from './common.js'
export const stamp=t=>new Date(t).toLocaleString('en-IN',{day:'numeric',month:'short',year:'numeric',hour:'numeric',minute:'2-digit',timeZone:'Asia/Kolkata'})+' IST'
export const dot=u=>'<span class="member-dot" aria-hidden="true" style="background:'+(/^#[0-9a-f]{6}$/i.test(u?.color||'')?u.color:'#9ca3af')+'"></span>'
export function attribution(meta,missing='No recorded editor yet'){
 const u=meta?.updated,c=meta?.created
 if(!u)return '<small class="attribution unknown">'+e(missing)+'</small>'
 return '<small class="attribution">'+dot(u)+'<span>Updated by <b>'+e(u.name)+'</b> · '+e(stamp(u.at))+(c?'<span class="created-label">Created by '+e(c.name)+' · '+e(stamp(c.at))+'</span>':'<span class="created-label">Original creator not recorded</span>')+'</span></small>'
}
export function actor(u){return dot(u)+'<b>'+e(u?.name||'Name not set')+'</b>'}
export function activityCSV(rows){
 const cell=x=>'"'+String(x??'').replace(/^[\s]*[=+@-]/,"'$&").replaceAll('"','""')+'"'
 const csv=[['Date/time (IST)','Member','Account ID','Action','Property','Record','Details'],...rows.map(r=>[stamp(r.at),r.name,r.actor,r.action,r.slug,r.target,r.detail])].map(r=>r.map(cell).join(',')).join('\r\n')
 return csv
}
export function csvDownload(rows){
 const csv=activityCSV(rows)
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\uFEFF'+csv],{type:'text/csv'}));a.download='alora-activity.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
