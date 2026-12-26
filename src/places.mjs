// Says what is where, so that a game can react to it: shops with their doors, roads, car parks and yards.
import { WIDTH, area } from './layout.mjs'

// Simple names for the many categories of the map.
const KIND = {
  supermarket: ['supermarket', 'grocery_store', 'food_and_beverage_store'], shop: ['convenience_store', 'shopping', 'specialty_store', 'hardware_home_and_garden_store', 'arts_crafts_and_hobby_store', 'books_music_and_video_store', 'flowers_and_gifts_store', 'musical_instrument_and_pro_audio_store', 'printing_service'], clothes: ['fashion_and_apparel_store', 'second_hand_store'], electronics: ['electronics_store'], bakery: ['bakery'],
  bank: ['bank_or_credit_union', 'financial_service'], atm: ['atm'], pharmacy: ['pharmacy_and_drug_store'], fuel: ['gas_station', 'fuel_station', 'ev_charging_station'], restaurant: ['restaurant', 'casual_eatery', 'fast_food_restaurant'], cafe: ['cafe', 'coffee_shop'], bar: ['bar', 'pub'], club: ['dance_club', 'music_venue'], hotel: ['hotel', 'lodging'],
  salon: ['personal_or_beauty_service', 'wellness_service'], hospital: ['hospital'], clinic: ['physical_medicine_and_rehabilitation', 'behavioral_or_mental_health_clinic', 'complementary_and_alternative_medicine', 'doctor', 'dentist'], police: ['police_station', 'law_enforcement'], fire_station: ['fire_station'], school: ['education', 'specialty_school', 'college_university', 'school', 'kindergarten'], church: ['religious_organization', 'place_of_worship', 'church'],
  office: ['professional_service', 'real_estate_service', 'travel_service', 'attorney_or_law_firm', 'corporate_or_business_office', 'design_service', 'media_service', 'government_office', 'civic_organization', 'social_or_community_service'], gallery: ['art_gallery'], library: ['library'], museum: ['museum', 'historic_site'], gym: ['sport_or_fitness_facility'], parking: ['parking'], garage: ['auto_repair', 'vehicle_service'], jeweller: ['jewelry_store']
}
const SIMPLE = new Map(Object.entries(KIND).flatMap(([k, l]) => l.map(c => [c, k])))
export const kindOfPlace = c => SIMPLE.get(c) ?? c ?? 'unknown'

export function places(l, name) {
  const r2 = v => Math.round(v * 100) / 100, Y = (p, z) => [r2(p[0]), r2(z), r2(-p[1])], flat = p => [r2(p[0]), r2(-p[1])], list = []
  for (const b of l.buildings) {
    const doors = b.doors ?? [], door = d => ({ at: Y(d.at, d.at[2] + b.base), facing: flat(d.n) }), shops = doors.filter(d => d.kind === 'shop'), main = doors.filter(d => d.kind !== 'shop'), mid = [0, 1].map(k => b.ring.reduce((s, p) => s + p[k], 0) / b.ring.length), size = Math.round(area(b.ring)), rooms = new Map()
    let next = 0
    for (const p of b.places ?? []) {
      // Places of one kind share the front that carries their sign. The rest is upstairs or behind the main door.
      let own = shops.filter(d => d.room && d.category === p.category)
      if (!own.length && !main.length) own = shops.slice(next++ % Math.max(1, shops.length)).slice(0, 1)
      list.push({ id: p.id, kind: kindOfPlace(p.category), category: p.category, building: b.id, at: Y(p.at, b.base), entrances: (own.length ? own.slice(0, 1) : main).map(door), area: Math.round(size / Math.max(1, b.places.length)), ...(p.hours && { hours: p.hours }), source: p.source ?? 'map' }); rooms.set(p.category, true)
    }
    // Shop fronts that the generator made up are listed too, and say so.
    for (const [i, d] of shops.entries()) if (!d.category) list.push({ id: `${b.id}/front${i}`, kind: d.room === 'plain' ? 'shop' : { food: 'supermarket', tables: 'restaurant', beauty: 'salon', books: 'shop', flowers: 'shop' }[d.room] ?? d.room, building: b.id, at: Y(mid, b.base), entrances: [door(d)], source: 'guess' })
    if (!b.far && (b.street || main.length)) list.push({ id: `${b.id}/home`, kind: ['shed'].includes(b.style.style) ? 'garage' : 'home', building: b.id, ...(b.number && { address: `${b.edges.find(e => e.main)?.street ?? ''} ${b.number}`.trim() }), at: Y(mid, b.base), entrances: main.map(door), area: size, floors: b.style.floors, source: 'map' })
  }
  const road = (r, foot) => ({ ...(r.name && { name: r.name }), line: r.line.map(p => Y(p, l.ground.road(p))), id:r.id, width: r.width ?? WIDTH[r.class], surface:r.surface, speedKph:r.speedKph, restrictions:r.restrictions, flags:r.flags, class: r.class, foot })
  const areas = [...l.parkings.map(p => ({ kind: 'parking', ring: p.map(flat) })), ...l.lawns.filter(g => ['park', 'garden'].includes(g.kind)).map(g => ({ kind: 'park', ring: g.ring.map(flat) })), ...l.squares.map(r => ({ kind: 'square', ring: r.map(flat) })), ...l.buildings.flatMap(b => b.holes.filter(h => Math.abs(area(h)) > 25).map(h => ({ kind: 'courtyard', building: b.id, ring: h.map(flat) })))]
  return { format: 'cobblecat-places', version: 1, name, places: list, roads: [...l.roads.map(r => road(r, ['pedestrian', 'living_street'].includes(r.class))), ...l.drives.map(r => road(r, false)), ...l.paths.map(r => road(r, true))], areas }
}
