// Dates on this page represent calendar days in Hospet, regardless of the guest's time zone.
export function todayInIndia(instant=new Date()) {
  return new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).format(instant);
}
const MS_DAY=86400000;
const dateValue = value => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return NaN;
  const time=Date.parse(value+'T00:00:00Z');
  return Number.isFinite(time) && new Date(time).toISOString().slice(0,10)===value ? time : NaN;
};
export const tomorrow = value => new Date(dateValue(value)+MS_DAY).toISOString().slice(0,10);
export function travelLink(home, {arrival,departure,adults,children}, mode, today=todayInIndia()){
  const total=adults+children;
  const flexible=!arrival&&!departure;
  const a=dateValue(arrival), b=dateValue(departure);
  if(!Number.isInteger(adults)||!Number.isInteger(children)||adults<1||children<0||total>home.max) return {error:'Please choose 1–'+home.max+' guests, including at least one adult.'};
  if(!(flexible&&mode==='chat')){
    if(!Number.isFinite(a)||arrival<today)return {error:'Select a check-in date from today onwards.'};
    if(!Number.isFinite(b)||b<=a)return {error:'Select a checkout date after check-in.'};
  }
  const nights=flexible?0:(b-a)/MS_DAY;
  const guests=adults+' adult'+(adults===1?'':'s')+(children?' and '+children+(children===1?' child':' children'):'');
  const summary=nights?(nights+' night'+(nights===1?'':'s')+' · '+guests):guests;
  if(mode==='chat'){
    const dateText=ms=>new Date(ms).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
    const when=flexible?'Our dates are flexible.':'Check-in '+dateText(a)+', checkout '+dateText(b)+' ('+nights+' night'+(nights===1?'':'s')+').';
    const msg='Hello '+home.host+'! I’d like to enquire about '+home.brand+' in '+home.town+' for '+guests+'. '+when+' Could you share availability and the price?'+(total>4?' Please also confirm extra bedding and any extra charges.':'');
    return {url:'https://wa.me/'+home.whatsapp+'?text='+encodeURIComponent(msg),summary};
  }
  const url=new URL(home.listing);
  url.search=new URLSearchParams({check_in:arrival,check_out:departure,adults:String(adults),children:String(children)});
  return {url:url.href,summary};
}
