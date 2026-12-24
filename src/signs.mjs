// Signs name the kind of shop that the map lists there, never a brand.
const T = {
  restaurant: ['RESTAURACJA', 'RESTAURANT'], casual_eatery: ['BISTRO', 'BISTRO'], fast_food_restaurant: ['BAR', 'SNACK BAR'], bar: ['PUB', 'PUB'], cafe: ['KAWIARNIA', 'CAFÉ'], coffee_shop: ['KAWIARNIA', 'COFFEE'],
  personal_or_beauty_service: ['SALON URODY', 'BEAUTY SALON'], pharmacy_and_drug_store: ['APTEKA', 'PHARMACY'], fashion_and_apparel_store: ['ODZIEŻ', 'CLOTHING'], electronics_store: ['ELEKTRONIKA', 'ELECTRONICS'],
  books_music_and_video_store: ['KSIĘGARNIA', 'BOOKSHOP'], art_gallery: ['GALERIA', 'GALLERY'], travel_service: ['BIURO PODRÓŻY', 'TRAVEL'], real_estate_service: ['NIERUCHOMOŚCI', 'ESTATE AGENT'], bank_or_credit_union: ['BANK', 'BANK'],
  hotel: ['HOTEL', 'HOTEL'], food_and_beverage_store: ['DELIKATESY', 'DELICATESSEN'], convenience_store: ['SKLEP', 'SHOP'], grocery_store: ['SPOŻYWCZY', 'GROCERY'], flowers_and_gifts_store: ['KWIATY', 'FLOWERS'],
  second_hand_store: ['ANTYKI', 'ANTIQUES'], printing_service: ['DRUKARNIA', 'PRINTING'], bakery: ['PIEKARNIA', 'BAKERY'], shopping: ['SKLEP', 'SHOP'], specialty_store: ['SKLEP', 'SHOP'], library: ['BIBLIOTEKA', 'LIBRARY'],
  hardware_home_and_garden_store: ['DOM I OGRÓD', 'HOME & GARDEN'], musical_instrument_and_pro_audio_store: ['MUZYCZNY', 'MUSIC SHOP'], arts_crafts_and_hobby_store: ['PLASTYCZNY', 'ART SUPPLIES'], shipping_or_delivery_service: ['PRZESYŁKI', 'PARCELS']
}
export const signFor = (kind, lang = 'pl') => (Object.hasOwn(T, kind ?? '') ? T[kind][lang === 'pl' ? 0 : 1] : null)
