import {scenes} from './home.mjs';
import {icon as i,logo,mark,badge} from './graphics.mjs';
export const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;");
const safe=v=>typeof v==='string'?esc(v):Array.isArray(v)?v.map(safe):typeof v==='object'?Object.fromEntries(Object.entries(v).map(([k,a])=>[k,safe(a)])):v;
export function render(raw,all,url,route=''){
const h=safe(raw),homes=all.map(safe);
const stars=!h.reviewCount?'':'<span class="stars" aria-label="'+h.rating+' out of 5">'+i('star').repeat(Math.round(Number(h.rating)))+'</span>';
const external='target="_blank" rel="noopener noreferrer"';
const map=place=>'https://www.google.com/maps/search/?api=1&amp;query='+encodeURIComponent(place);
const nav=[['home','Home'],['stay','The Stay'],['gallery','Gallery'],['hampi','Explore Hampi'],['reviews','Reviews'],['faq','FAQs']];
if(homes.length>1)nav.splice(1,0,['properties','Our homes']);
const links=nav.map(([id,label],idx)=>`<a href="#${id}" ${idx===0?'aria-current="location"':''}>${label}</a>`).join('');
const close='<button class="round close" aria-label="Close" type="button" data-close>'+i('close')+'</button>';
const controls=(which,desc)=>['prev','next'].map((d,j)=>`<button class="round" data-${which}="${j?1:-1}" aria-label="${j?'Next':'Previous'} ${desc}">${i(d)}</button>`).join('');
const label=text=>'<p class="eyebrow"><span class="sprig" aria-hidden="true"></span>'+text+'</p>';
const asset=(key)=>key.startsWith('upload-')?'/image/'+key:'/assets/'+key+'.avif';
const image=(key,alt,cls='')=>`<img src="${asset(key)}" alt="${alt}" loading="lazy" decoding="async" class="${cls}">`;
const numberButtons=(key,label,info,count)=>`<div class="counter"><div><b>${label}</b><small>${info}</small></div><div class="stepper"><button type="button" class="round" data-count="${key}" data-inc="-1" aria-label="Decrease ${key}">${i('minus')}</button><output id="${key}" aria-label="${label}">${count}</output><button type="button" data-count="${key}" data-inc="1" class="round" aria-label="Increase ${key}">${i('plus')}</button></div></div>`;
const list=homes.length>1?'<span class="other-homes">Our homes '+homes.map(p=>`<a href="/${p.slug==='hospet'?'':p.slug+'/'}">${p.brand} · ${p.town}</a>`).join('')+'</span>':'';
 const wa='https://wa.me/'+h.whatsapp+'?text='+encodeURIComponent('Hello '+raw.host+'! I’m interested in staying at '+raw.brand+', '+raw.town+'. Could you help me plan my visit?');
 const actions=`<div class="actions"><a href="${h.listing}" class="pill main-cta" ${external}>${i('airbnb')} Book on Airbnb</a><a href="${wa}" class="pill outline" ${external}>${i('wa')} WhatsApp us</a><a class="pill outline area-link" href="${map(raw.area)}" ${external}>${i('pin')} View area on Maps</a></div>`;
 const schema={'@context':'https://schema.org','@type':'VacationRental',name:raw.brand,url:url+'/'+route,description:raw.intro,address:{'@type':'PostalAddress',addressLocality:raw.town,addressRegion:raw.region,addressCountry:'IN'},telephone:'+'+h.whatsapp,sameAs:[h.listing],image:h.photos.map(p=>url+asset(p[0])),containsPlace:{'@type':'Accommodation',occupancy:{'@type':'QuantitativeValue',maxValue:h.max},numberOfBedrooms:h.bedrooms,numberOfBathroomsTotal:h.bathrooms,petsAllowed:h.pet}};
 const json=v=>JSON.stringify(v).replaceAll('<','\\u003c');
 return `<!doctype html>
<html lang="en-IN"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${h.brand} | Private ${h.bedrooms}BHK in ${h.town} near Hampi</title>
<meta name="description" content="${h.intro} Explore the rooms, check dates on Airbnb or chat with your host.">
<meta name="theme-color" content="#322b1e">
<meta property="og:type" content="website"><meta property="og:title" content="${h.brand} · ${h.town}, near Hampi">
<meta property="og:description" content="${h.intro}"><meta property="og:image" content="${url}${asset(h.photos[0][0])}">
<meta property="og:image:alt" content="${h.photos[0][2]}">
<meta property="og:url" content="${url}/${route}">
<link rel="canonical" href="${url}/${route}">
<link rel="icon" type="image/svg+xml" href="/assets/alora.svg">
<link rel="preload" as="font" type="font/woff" href="/assets/cg.woff" crossorigin>
<link rel="preload" as="font" type="font/woff" href="/assets/cg-italic.woff" crossorigin>
<link rel="preload" as="image" href="/assets/hampi.webp" fetchpriority="high">
<link rel="stylesheet" href="/style.css">
<script type="application/ld+json">${json(schema)}</script>
<script type="application/json" id="details">${json({listing:h.listing,whatsapp:h.whatsapp,host:raw.host,brand:raw.brand,town:raw.town,max:h.max,photos:raw.photos}).replaceAll('<','\\u003c')}</script>
<script type="module" src="/app.js"></script>
</head>
<body>
<a class="skip" href="#stay">Skip to the stay</a>
<header id="header"><div class="nav wrap">
${logo}<nav id="navigation" aria-label="Main">${links}</nav>
<div class="nav-cta"><button type="button" class="pill reserve" data-plan>${i('calendar')}<span>Book a stay</span></button>
<button type="button" id="burger" aria-controls="navigation" aria-expanded="false" aria-label="Open menu">${i('menu')}${i('close')}</button></div>
</div></header>
<main>
<section id="home" class="hero" aria-label="Alora Homes near Hampi">
 <div class="panorama" aria-hidden="true">${scenes.map(({key},j)=>`<div class="scene ${j?'':'active'}"><img class="${key}" src="/assets/${key}.webp" alt="" fetchpriority="${j?'low':'high'}"></div>`).join('')}</div>
 <div class="inner wrap"><div class="hero-copy">
 <p class="place">${i('pin')}${h.town}, ${h.region}</p>
 <h1>${h.title}<br><em>${h.subtitle}</em></h1>
 <p class="lead">${h.intro}</p>${actions}
 </div></div>
 <div class="hero-foot wrap">
  <a href="#reviews" class="rating"><span class="score">${h.reviewCount?badge+h.rating+badge:''}</span><span>${stars}<span>${h.reviewCount} Airbnb reviews</span></span></a>
  <a href="#stay" class="scroll" aria-label="Scroll to the stay"><span>Scroll</span><b></b></a>
  <div class="scene-nav"><div class="pager" aria-label="Hampi landscapes">${scenes.map(({name},j)=>`<button class="point" data-scene="${j}" aria-label="Show ${name}" aria-pressed="${j===0}"></button>`).join('')}</div>${controls('move','landscape')}</div>
  <span class="sr" id="current-scene" aria-live="polite">Virupaksha Temple</span>
 </div>
</section>
${homes.length>1?`<section id="properties" class="wrap property-section"><p class="eyebrow">Find your stay</p><h2>Our <em>homes.</em></h2><div class="property-grid">${homes.map(p=>`<article class="property-card"><a href="/${p.slug==='hospet'?'':p.slug+'/'}">${image(p.photos[0][0],p.photos[0][2])}<div><h3>${p.brand}</h3><p>${p.town} · ${p.bedrooms} bedrooms · Up to ${p.max} guests</p><span class="line-link">Explore property ↗</span></div></a></article>`).join('')}</div></section>`:''}
<div class="facts" aria-label="Stay at a glance"><ul class="wrap">${[['home','Entire home'],['guests','Up to '+h.max+' guests'],['bed',h.bedrooms+' bedrooms'],['bath',h.bathrooms+' bathrooms'],['paw',h.pet?'Pet friendly':'No pets']].map(([ic,s])=>`<li>${i(ic)}${s}</li>`).join('')}</ul></div>
<section class="wrap section stay" id="stay">
 <div class="stay-img enter"><button data-photo="${Math.max(0,h.photos.findIndex(p=>p[0]==='front'))}" aria-label="View the home">${image(...(h.photos.find(p=>p[0]==='front')||h.photos[0]).filter((_,i)=>i!==1))}</button><div class="stamp" aria-hidden="true"><svg viewBox="0 0 120 120"><defs><path id="orbit" d="M60 60m-47 0a47 47 0 1 1 94 0a47 47 0 1 1-94 0"/></defs><text><textPath href="#orbit" textLength="294">ALORA HOMES ✦ ${h.town.toUpperCase()} ✦ ${h.region.toUpperCase()} ✦ </textPath></text></svg>${mark}</div></div>
 <div class="story enter">${label('The stay')}<h2>${h.tagline}<br><em>${h.tagline2}</em></h2>
 <p>${h.description}</p>
 <ul class="amenities">${h.amenities.map(([ic,s])=>`<li>${i(ic)}${s}</li>`).join('')}</ul>
 <button class="line-link" data-open="amenity-dialog">${i('plus')} Stay details &amp; amenities</button>
 </div>
</section>
<section class="gallery section wrap" id="gallery">
 <div class="section-top enter"><div>${label('The gallery')}<h2>Inside <em>Alora.</em></h2></div><button class="pill border" data-photo="0">${i('grid')} View all ${h.photos.length} photos</button></div>
 <div class="gallery-grid enter">${h.photos.slice(0,5).map(([key,title,alt],j)=>`<button data-photo="${j}" class="tile" aria-label="View ${title}">${image(key,alt)}<span>${title}</span>${i('expand')}</button>`).join('')}</div>
</section>
<section id="hampi" class="guide section"><div class="wrap">
 <div class="section-top enter"><div>${label('A local guide')}<h2>Explore <em>Hampi.</em></h2></div><a class="pill outline" href="#trip">${i('book')} Plan 1–5 days</a></div>
 <div class="places enter">${scenes.map(({key,name,tag,focus})=>`<button class="tile guide-tile" data-open="guide-${key}"><img src="/assets/${key}.webp" alt="" style="object-position:${focus} center" loading="lazy"><span><small>${tag}</small>${name}</span><b>${i('plus')}</b></button>`).join('')}</div>
</div></section>
<section class="wrap section" id="trip">
 ${label('Plan your trip')}<h2>How many <em>days?</em></h2>
 <p class="tip">Start and finish in ${h.town}. Choose your length of stay for a day-by-day route.</p>
 <div id="lengths"></div><div id="itinerary"></div>
 <p class="tip">Suggested times in IST. Check temple hours, tickets, weather and access before leaving. Maps link to individual stops. Use designated visitor parking and local shuttles where required. <a href="https://karnatakatourism.org/en/destinations/hampi/" ${external}>Karnataka Tourism ↗</a></p>
 <div class="actions"><button class="pill border" id="printTrip">Print / Save PDF</button><a class="pill border" id="shareTrip" ${external}>Share via WhatsApp</a><button class="pill main-cta" data-plan>Plan your stay</button></div>
</section>
<script id="routes" type="application/json">${json(raw.days)}</script><script type="module" src="/trips.js"></script>
<section id="reviews" class="section reviews wrap enter">
 ${label('Guest reviews')}<h2>Words from <em>our guests.</em></h2>
 <div class="review-row"><div class="review-data"><div class="score">${h.reviewCount?badge+h.rating+badge:''}</div><h3>Airbnb rating</h3>
 <p>${h.reviewCount} reviews on Airbnb</p><small>As of ${h.reviewed}</small>
 <a class="line-link" href="${h.listing}#reviews" ${external}>Read reviews on Airbnb</a></div>
 <div class="quotes">${h.excerpts.length?'':'<p>Read the latest feedback on Airbnb.</p>'}<div aria-live="polite">${h.excerpts.map(([who,quote],j)=>`<figure ${j?'hidden':''}>${stars}<blockquote>“${quote}”</blockquote><figcaption>${who}<span>Airbnb guest</span></figcaption></figure>`).join('')}</div>
 <div class="quote-buttons" ${h.excerpts.length<2?'hidden':''}>${controls('quote','review')}</div></div>
 </div>
</section>
<section class="faq section wrap" id="faq">
 <div class="enter">${label('Before your visit')}<h2>Good to <em>know.</em></h2><p>Have a question for ${h.host}?</p><a class="line-link" href="${wa}" ${external}>${i('wa')} Ask on WhatsApp</a></div>
 <div class="questions enter">${h.faq.map(([q,a],idx)=>`<details name="faqs"><summary>${q}${i('plus')}</summary><p>${a}${idx===2&&h.slug==='hospet'?`<br><a class="line-link" href="${map('Hosapete Junction Karnataka')}" ${external}>${i('pin')} Station on Google Maps</a>`:''}</p></details>`).join('')}</div>
</section>
<section id="contact" class="end section"><div class="wrap enter">${mark}<h2>See you in <em>${h.town}.</em></h2>
 <div class="actions"><button class="pill main-cta" data-plan>${i('calendar')} Plan your stay</button><a class="pill outline" href="${wa}" ${external}>${i('wa')} WhatsApp us</a></div>
</div></section>
</main>
<footer><div class="wrap"><div class="bottom">${logo}<nav aria-label="Footer">${links.slice(links.indexOf('</a>')+4)}</nav>
<a href="${wa}" class="phone" ${external}>${i('wa')}${h.phone}</a></div>${list}
<div class="fine"><small>© <span id="year">2026</span> ${h.brand} · ${h.town}, ${h.region}</small><button data-open="privacy">Privacy &amp; site information</button></div></div></footer>
<dialog id="plan" class="panel" aria-labelledby="plan-name">${close}
 ${label(h.town+', '+h.region)}<h2 id="plan-name">Plan your <em>stay.</em></h2>
 <form id="booking">
 <div class="dates"><label>Check-in<input type="date" id="arrival" max="9999-12-30" required></label><label>Checkout<input type="date" id="departure" max="9999-12-31" required></label></div>
 <div class="date-note" id="date-note" aria-live="polite">Choose your travel dates.</div>
 ${numberButtons('adults','Adults','Ages 13 and over',2)}${numberButtons('children','Children','Ages 2 to 12',0)}
 <p class="help">Up to ${h.max} guests. Check bedding and house rules on Airbnb.</p>
 <div class="stack">
 <button class="pill main-cta" type="submit" value="airbnb">${i('airbnb')} Check dates on Airbnb</button>
 <button class="pill border" type="submit" value="chat" formnovalidate>${i('wa')} Enquire on WhatsApp</button>
 </div>
 <p class="hint">Airbnb shows live prices and availability.<br><a href="${h.listing}" ${external}>Browse without dates</a></p>
 </form>
</dialog>
<dialog id="tour" aria-label="Alora Homes photo gallery">${close}<div class="photo-top"><span>Alora Homes</span><output id="position"></output></div>
 <div class="big-pic">${controls('gallery','photo')}<img id="current-photo" alt=""></div>
 <div class="pic-name" aria-live="polite"></div>
 <div class="thumbs">${h.photos.map(([key,name,alt],j)=>`<button data-thumb="${j}" aria-label="Photo ${j+1}, ${name}">${image(key,alt)}</button>`).join('')}</div>
</dialog>
<dialog id="amenity-dialog" class="panel" aria-label="Stay details">${close}${label('Your private stay')}<h2>At <em>Alora.</em></h2>
 <div class="notes">${h.details.map(([title,text])=>`<h3>${title}</h3><p>${text}</p>`).join('')}</div>
 <a href="${h.listing}" class="pill main-cta" ${external}>${i('airbnb')} See full listing</a>
</dialog>
${scenes.map(({key,tag,name,map:where,text,note,source})=>`<dialog class="panel destination" id="guide-${key}" aria-label="${name}">${close}<img src="/assets/${key}.webp" alt="" loading="lazy"><div>${label(tag)}<h2>${name}</h2><p>${text}</p><p>${note}</p><div class="actions"><a class="pill main-cta" href="${map(where)}" ${external}>${i('pin')} Google Maps</a><a class="line-link" href="${source}" ${external}>Karnataka Tourism</a></div></div></dialog>`).join('')}
<dialog class="panel notes" id="privacy" aria-label="Privacy and site information">${close}${label(h.brand)}<h2>Site <em>information.</em></h2>
 <h3>Enquiries &amp; reservations</h3><p>Your date and guest selections stay in this page until you choose a service. Selecting Airbnb opens its listing with your search details. WhatsApp opens an editable message that you can review before sending. Those services have their own privacy policies.</p>
 <p>We do not collect payments here. Confirm your dates, final price, rules and cancellation terms on Airbnb. The hosting provider may process technical request data. For confirmed stays, the host keeps reservation and payment records. Optional arrival replies are visible to family administrators. Keep your private guide link confidential. Contact us below about your data or to withdraw WhatsApp permission.</p>
 <h3>Photography &amp; reviews</h3><p>The property photographs are from our Airbnb listing. The Hampi landscapes are AI-generated scenes inspired by local landmarks. They don’t represent views from the house. Guest comments are excerpts from our Airbnb reviews as of ${h.reviewed}.</p>
 <a class="line-link" href="${wa}" ${external}>${i('wa')} Contact Alora Homes</a>
</dialog>
<noscript><p>For bookings without JavaScript, <a href="${h.listing}">visit Alora Homes on Airbnb</a>.</p></noscript>
</body></html>`;
}
