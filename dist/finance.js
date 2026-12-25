export const ms=86400000
export const money=v=>'₹'+(v/100).toLocaleString('en-IN',{maximumFractionDigits:2})
export const iso=t=>new Date(t).toISOString().slice(0,10)
export const offset=(date,n)=>iso(Date.parse(date)+n*ms)
export const first=(year,month)=>iso(Date.UTC(year,month,1))
export function period(s,year,m,months=1){
 const from=first(year,m),until=first(year,m+months)
 const bookings=s.bookings.filter(b=>b.status==='Confirmed')
 const starts=bookings.filter(b=>b.start>=from&&b.start<until)
 const nights=bookings.reduce((n,b)=>n+Math.max(0,(Math.min(Date.parse(b.end),Date.parse(until))-Math.max(Date.parse(b.start),Date.parse(from)))/ms),0)
 const revenue=starts.reduce((n,b)=>n+b.amount,0)
 const balance=starts.reduce((n,b)=>n+b.amount-b.paid,0)
 const expenses=s.expenses.reduce((n,b)=>n+(b.date>=from&&b.date<until?b.amount:0),0)
 return {count:starts.length,nights,revenue,balance,expenses,net:revenue-expenses,occupancy:Math.round(nights*100*ms/(Date.parse(until)-Date.parse(from)))}
}
export function csvText(s,year){
 const rows=[['Type','From','Until','Status or category','Guests','Value (INR)','Received (INR)','Outstanding (INR)']]
 for(const b of s.bookings)if(b.start.startsWith(String(year)))rows.push(['Stay',b.start,b.end,b.status,b.people||0,b.amount/100,b.paid/100,(b.amount-b.paid)/100])
 for(const x of s.expenses)if(x.date.startsWith(String(year)))rows.push(['Expense',x.date,'',x.category,'',x.amount/100,'',''])
 const csv=rows.map(r=>r.map(x=>'"'+String(x).replace(/^([\s]*[=+@-])/,"'$1").replaceAll('"','""')+'"').join(',')).join('\r\n')
 return csv
}
export function exportCSV(s,year){
 const csv=csvText(s,year);
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\uFEFF'+csv],{type:'text/csv'}));a.download=s.slug+'-'+year+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
