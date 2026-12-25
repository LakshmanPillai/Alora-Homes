// Property information is kept together. The first entry lives at the root.
// Add another object with a unique slug and its own copy and photos to add a stay.
export const homes = [{
  slug: 'hospet',
  brand: 'Alora Homes', town:'Hospet', region:'Karnataka',
  listing:'https://www.airbnb.co.in/rooms/1635539059355692014',
  whatsapp:'918904241230', phone:'+91 89042 41230', host:'Saikrishna',
  max:8, bedrooms:2, kingBeds:2, bathrooms:2,
  intro:'A private two-bedroom home for families and friends, just a short drive from Hampi.',
  description:'Start the day with coffee in your own kitchen. After the temples and boulder trails of Hampi, come back to a cool living room and two king bedrooms. Your group has the entire home to itself.',
  // Airbnb snapshot, 21 December 2026. Update the count and scores together.
  rating:'5.0', reviewCount:26, reviewed:'December 2026',
  excerpts:[
    ['Srikanth','The place is exactly as shown in the photos…'],
    ['Nupoora RK','The place was clean, comfortable, and well-maintained.'],
    ['Siddhant','Host was very responsive and helpful.'],
  ],
  amenities:[
    ['wind','Air conditioning'],['wifi','Wi-Fi'],['pot','Full kitchen'],
    ['car','Free parking'],['plug','EV charger'],['desk','Workspace'],
    ['tv','Television'],['paw','Pets welcome']
  ],
  photos:[
    ['living','Living room','Light-filled sitting area with an L-shaped sofa and a TV'],
    ['primary','Main bedroom','King bed with a burgundy runner between two windows'],
    ['kitchen','Kitchen','Corner counter with a gas hob, sink and overhead cabinets'],
    ['bedroom','Second bedroom','Second king bed with a sofa and armchair by the window'],
    ['night','Alora after dark','Aerial view of the illuminated home and its entrance'],
    ['suite','Main bedroom','King bed, wardrobe and wall-mounted television'],
    ['bath','Bathroom','Tiled bathroom with shower, round mirror and washbasin'],
    ['second','Second bedroom','Daytime view of the king bed with a wardrobe and air conditioner'],
    ['wash','Bathroom','Washbasin and separate WC area'],
    ['front','The entrance','Alora Homes at night with the illuminated sign beside the gate'],
    ['parking','Parking','Covered parking space inside the gate'],
    ['hill','The neighbourhood','A hill beyond the neighbourhood rooftops at sunset']
  ],
  faq:[
    ['Do we have the entire home to ourselves?', 'Yes. Your booking includes both bedrooms, both bathrooms, the kitchen, dining space and living room. No other guests share the home.'],
    ['How many people can stay?', 'The home welcomes up to eight guests. Each bedroom has one king bed. If your group has more than four people, please confirm extra bedding and any additional charges with us before booking.'],
    ['How do we get to Alora Homes?', 'We’re in Hospet (Hosapete), Karnataka. If you’re arriving by train, plan for Hosapete Junction. Your booking details will include the exact location. Ask us if you need help with the last part of the journey.'],
    ['Can we bring our pet?', 'Yes, one pet is welcome per stay. Please add your pet to your Airbnb reservation and let us know a little about them before you arrive.'],
    ['Is there parking or EV charging?', 'Free parking is available on the premises. There’s also a Level 1 EV charger. Please check compatibility with us before travelling.'],
    ['Where can I check prices and cancellation terms?', 'Select your dates and guest count, then continue to Airbnb to see current availability, the full price and the cancellation policy for your stay. Your booking is confirmed through Airbnb.'],
    ['What are the house rules?', 'Quiet hours are from 10 pm to 6 am. Smoking and vaping are not allowed. Please lock up when you leave.'],
    ['What should I know before arrival?', 'Contact us to coordinate your arrival. There are security cameras outside the home. Smoke and carbon monoxide alarms are listed as unreported. Please review the full safety details on Airbnb before booking.']
  ]
}];

export const scenes = [
  {
    key:'hampi', name:'Virupaksha Temple', short:'Virupaksha Temple', tag:'Temple & bazaar',
    map:'Sri Virupaksha Temple, Hampi', focus:'79%',
    text:'Look up at the nine tiers of the entrance tower, then wander back through the stone colonnades of Hampi Bazaar.',
    note:'Start here in the morning and continue to the nearby shrines on Hemakuta Hill. This is an active place of worship. Follow posted guidance on footwear and photography.',
    source:'https://karnatakatourism.org/en/attractions/virupaksha-temple/'
  },
  {
    key:'river', name:'Tungabhadra River', short:'Tungabhadra River', tag:'Riverside',
    map:'Tungabhadra River Ghat, Hampi',focus:'77%',
    text:'Walk towards the river from the temple to see palm groves, granite boulders and the circular boats known as coracles.',
    note:'Allow time to pause by the ghats. Early light brings out the colours of the rocks. Ask locally about current river conditions and whether coracle rides are operating.',
    source:'https://karnatakatourism.org/en/experiences/coracle-rides-hampi/'
  },
  {
    key:'chariot',name:'Stone Chariot',short:'Stone Chariot',tag:'Vittala Temple',
    map:'Stone Chariot, Vittala Temple, Hampi',focus:'80%',
    text:'Find the granite shrine on the Indian fifty-rupee note in the courtyard of the Vijaya Vittala Temple.',
    note:'Take a closer look at the carved wheels and the figures around the base. Leave time for the pillared halls and the long bazaar outside the temple complex.',
    source:'https://karnatakatourism.org/en/attractions/stone-chariot/'
  }
];
import {days} from './trips.mjs';
export function initial(){
 return {...homes[0], title:'Explore Hampi.', subtitle:'Come home to Alora.',area:'Hosapete, Karnataka, India', days,
 details:[['Sleeping & bathing','Each bedroom has a king bed. The main bedroom has its own bathroom, and the second bathroom opens off the common area. Please ask about bedding for more than four guests.'],['Living & dining','A sofa and TV, a kitchen with gas hob and refrigerator, and a dining table with four seats. The home has split AC, Wi-Fi and a dedicated workspace.'],['Arriving with us','Free on-site parking, a Level 1 EV charger and space for one pet. There are security cameras outside. Check the Airbnb listing for full house rules and safety information.']],
 pet:true, tagline:'All the space', tagline2:'to feel at home.'}
}
export const privateDefaults={address:'',pin:'',manager:'',contact:'',ssid:'',wifi:'',arrival:'Please call us 10–15 minutes before you reach the home.',rules:'Quiet hours are 10 pm to 6 am. No smoking or vaping. Please lock up when you leave.',welcome:'We’re delighted to welcome you to Alora Homes! We hope you have a wonderful stay exploring Hampi.',checkID:false}
