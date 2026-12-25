import {render} from './render.mjs';import {initial} from './home.mjs';
import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
import {homes} from './home.mjs';
import {todayInIndia,tomorrow,travelLink} from './dist/reservation.js';
const h=homes[0];
const today='2026-12-21';
const group={arrival:'2027-02-21',departure:'2027-02-23',adults:8,children:0};
const review=(patch,mode='airbnb')=>travelLink(h,{...group,...patch},mode,today);
assert.equal(todayInIndia(new Date('2026-12-20T18:29:59Z')),'2026-12-20');
assert.equal(todayInIndia(new Date('2026-12-20T18:30:00Z')),today);
assert.equal(tomorrow('2026-12-31'),'2027-01-01');
assert.equal(tomorrow('2028-02-28'),'2028-02-29');
assert.equal(review({}).url,h.listing+'?check_in=2027-02-21&check_out=2027-02-23&adults=8&children=0');
assert.equal(review({}).summary,'2 nights · 8 adults');
assert.equal(review({adults:1,children:1,arrival:'2027-02-22'}).summary,'1 night · 1 adult and 1 child');
assert.equal(review({arrival:'2026-12-31',departure:'2027-01-02'}).summary,'2 nights · 8 adults');
for(const bad of [{arrival:'2026-12-20'},{arrival:'2027-02-29'},{arrival:'2027-02-23'},{departure:'2027-02-18'},{departure:''},{arrival:''},{adults:9},{children:1},{children:-1},{adults:0},{adults:2.25}]){
  for(const kind of ['chat','airbnb']) assert.ok(review(bad,kind).error);
}
assert.ok(review({arrival:'',departure:''}).error);
const flexible=new URL(review({arrival:'',departure:''},'chat').url);
assert.match(flexible.searchParams.get('text'),/dates are flexible/);
for(let adults=1;adults<=8;adults++){
  for(let children=0;children+adults<=8;children++){
    const dest=new URL(review({adults,children}).url);
    assert.equal(dest.searchParams.get('adults'),String(adults));
    assert.equal(dest.searchParams.get('children'),String(children));
    const wa=new URL(review({adults,children},'chat').url);
    assert.equal(wa.origin+wa.pathname,'https://wa.me/918904241230');
    const msg=wa.searchParams.get('text');
    assert.ok(msg.includes('Saikrishna')&&msg.includes('Alora Homes')&&msg.includes('21 Feb 2027')&&msg.includes('23 Feb 2027'));
    assert.equal(msg.includes('extra bedding'),children+adults>4);
  }
}
const folders=homes.map((h,j)=>j?h.slug+'/':'');
for(const folder of folders) {
  const page=render(initial(),[initial()],'https://alora.test');
  const ids=[...page.matchAll(/ id="([^"]+)"/g)].map(([_,n])=>n);
  assert.equal(ids.length,new Set(ids).size);
  for(const [,a] of page.matchAll(/(?:href="#|data-open=")([^"]+)"/g))assert.ok(ids.includes(a),a);
  for(const [,src] of page.matchAll(/(?:href|src)="(\/[^"]+)"/g))assert.ok(statSync('dist'+src).size>100,src);
  for(const photo of homes[0].photos)assert.ok(statSync('dist/assets/'+photo[0]+'.avif').size>1000);
  assert.doesNotMatch(page,/undefined|null|nullish|12 (?:am|pm)|12:00|placeholder/i);
  assert.equal(JSON.parse(page.match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1]).containsPlace.occupancy.maxValue,8);
}
console.log('Verified time zone, calendar boundaries, guest limits, 36 group combinations on both channels, all local links, IDs, property media and lodging information.');
