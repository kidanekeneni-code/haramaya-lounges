// Haramaya Lounges — SAMPLE seed data (University Lounges SRS build).
// Names, menus, prices, offers, contracts, ratings and pins are sample data.
// Replace with real data collected from lounges before real use.
window.CAMPUS_CENTER = [9.4217, 42.0333];
window.MAIN_GATE = { name: "Main Gate (sample start point)", lat: 9.4198, lng: 42.0312 };

function mi(id, name, category, price, available, description) {
  return { id: id, name: name, category: category, price: price, available: available,
    description: description, updatedAt: "2026-12-26T08:00:00" };
}

window.SEED_LOUNGES = [
  { id:"buna-corner", name:"Buna Corner", tagline:"Strong coffee, soft chairs, good light",
    description:"A warm coffee lounge for a short break between classes. Best known for buna, macchiato and fresh juice.",
    area:"Near the Library", locationDetail:"Ground floor, next to the library entrance",
    contact:"Sample phone: 09XX XXX 101", ownerId:"user-owner", status:"approved",
    walkMinutes:4, openHour:7, closeHour:22, seatsTotal:48, seatsFree:17, priceLevel:1,
    tags:["coffee","quiet"], image:"images/buna-corner.jpg", lat:9.4224, lng:42.0339,
    menuUpdatedAt:"2026-12-26T08:00:00",
    directions:["Enter from the Main Gate and walk straight.","Pass the library on your left.","Buna Corner is at the library entrance, ground floor."],
    menu:[ mi("bc1","Buna (coffee)","Drinks",40,true,"Fresh Ethiopian coffee, small cup."),
      mi("bc2","Macchiato","Drinks",70,true,"Coffee with steamed milk."),
      mi("bc3","Tea","Drinks",30,true,"Black tea, with or without sugar."),
      mi("bc4","Fresh avocado juice","Drinks",110,false,"Avocado blended with milk."),
      mi("bc5","Egg sandwich","Food",120,true,"Egg sandwich with salad."),
      mi("bc6","Cake slice","Food",80,true,"Daily cake slice.") ] },
  { id:"library-terrace", name:"Library Terrace", tagline:"Quiet tables for reading and group work",
    description:"A calm terrace lounge where students read, write and do group work. Low music, many plug points.",
    area:"Library building, top floor", locationDetail:"Top floor terrace of the library building",
    contact:"Sample phone: 09XX XXX 102", ownerId:"user-owner-2", status:"approved",
    walkMinutes:6, openHour:8, closeHour:21, seatsTotal:64, seatsFree:29, priceLevel:1,
    tags:["quiet","coffee"], image:"images/library-terrace.jpg", lat:9.4228, lng:42.0346,
    menuUpdatedAt:"2026-12-26T08:05:00",
    directions:["Enter from the Main Gate and walk to the library.","Take the stairs to the top floor.","The terrace door is at the end of the hall."],
    menu:[ mi("lt1","Buna (coffee)","Drinks",45,true,"Fresh coffee for study time."),
      mi("lt2","Herbal tea","Drinks",40,true,"Light herbal tea."),
      mi("lt3","Milk coffee","Drinks",80,true,"Coffee with more milk."),
      mi("lt4","Vegetable sandwich","Food",100,true,"Vegetable sandwich."),
      mi("lt5","Fruit salad","Food",130,false,"Mixed seasonal fruit.") ] },
  { id:"student-union", name:"Student Union Lounge", tagline:"Big room, full menu, always lively",
    description:"The biggest lounge on campus. Full food menu, big tables for friends, and a TV corner for matches.",
    area:"Student Union building", locationDetail:"First floor, Student Union building",
    contact:"Sample phone: 09XX XXX 103", ownerId:"user-owner-3", status:"approved",
    walkMinutes:8, openHour:7, closeHour:23, seatsTotal:140, seatsFree:22, priceLevel:2,
    tags:["food","coffee"], image:"images/student-union.jpg", lat:9.4209, lng:42.0351,
    menuUpdatedAt:"2026-12-26T08:10:00",
    directions:["Enter from the Main Gate and turn right at the first road.","Walk past the notice board area.","Student Union building is on your left; go to the first floor."],
    menu:[ mi("su1","Firfir","Food",150,true,"Injera firfir with sauce."),
      mi("su2","Pasta with sauce","Food",190,true,"Pasta with tomato sauce."),
      mi("su3","Burger","Food",260,true,"Beef burger with fries."),
      mi("su4","Buna (coffee)","Drinks",50,true,"Fresh coffee."),
      mi("su5","Soft drink","Drinks",60,true,"Cold soft drink."),
      mi("su6","Mango juice","Drinks",120,false,"Fresh mango juice.") ] },
  { id:"green-garden", name:"Green Garden Café", tagline:"Outdoor seats under the trees",
    description:"Open-air café with shade trees and garden seats. Good for fresh air, juice and light food.",
    area:"Behind the Science block", locationDetail:"Garden area behind the Science block",
    contact:"Sample phone: 09XX XXX 104", ownerId:"user-owner-4", status:"approved",
    walkMinutes:10, openHour:8, closeHour:20, seatsTotal:56, seatsFree:0, priceLevel:2,
    tags:["food","quiet"], image:"images/green-garden.jpg", lat:9.4236, lng:42.0318,
    menuUpdatedAt:"2026-12-26T08:15:00",
    directions:["Enter from the Main Gate and walk straight.","Turn left after the Science block.","Follow the garden path to the outdoor seats."],
    menu:[ mi("gg1","Avocado juice","Drinks",120,true,"Avocado juice with milk."),
      mi("gg2","Papaya juice","Drinks",110,true,"Fresh papaya juice."),
      mi("gg3","Tea with herbs","Drinks",35,true,"Tea with local herbs."),
      mi("gg4","Shiro with injera","Food",170,true,"Shiro served with injera."),
      mi("gg5","Salad plate","Food",140,false,"Fresh salad plate.") ] },
  { id:"dorm-block", name:"Dorm Block Lounge", tagline:"Close to the dorms, open late",
    description:"A simple, low-price lounge near the student dorms. Good for late tea and a quick snack.",
    area:"Near student dorms", locationDetail:"Ground floor, between Dorm Block A and B",
    contact:"Sample phone: 09XX XXX 105", ownerId:"user-owner-5", status:"approved",
    walkMinutes:12, openHour:6, closeHour:24, seatsTotal:40, seatsFree:9, priceLevel:1,
    tags:["coffee","food"], image:"images/dorm-block.jpg", lat:9.4191, lng:42.0362,
    menuUpdatedAt:"2026-12-26T08:20:00",
    directions:["Enter from the Main Gate and follow the dorm road.","Pass Dorm Block A on your right.","The lounge is between Block A and Block B, ground floor."],
    menu:[ mi("db1","Tea","Drinks",25,true,"Hot tea."),
      mi("db2","Buna (coffee)","Drinks",35,true,"Fresh coffee, low price."),
      mi("db3","Bread with egg","Food",90,true,"Bread with fried egg."),
      mi("db4","Noodles","Food",110,true,"Hot noodles with vegetables."),
      mi("db5","Milk","Drinks",60,false,"Warm milk.") ] },
  { id:"science-cafe", name:"Science Block Café", tagline:"Fast service between lectures",
    description:"A fast café inside the Science block. Made for a quick coffee or sandwich between lectures.",
    area:"Science block", locationDetail:"Ground floor, Science block, near Lecture Hall 2",
    contact:"Sample phone: 09XX XXX 106", ownerId:"user-owner-6", status:"approved",
    walkMinutes:7, openHour:7, closeHour:18, seatsTotal:36, seatsFree:14, priceLevel:1,
    tags:["coffee","food"], image:"images/science-cafe.jpg", lat:9.4231, lng:42.0326,
    menuUpdatedAt:"2026-12-26T08:25:00",
    directions:["Enter from the Main Gate and walk to the Science block.","Enter the ground floor door.","The café is next to Lecture Hall 2."],
    menu:[ mi("sc1","Macchiato","Drinks",65,true,"Fast macchiato between lectures."),
      mi("sc2","Buna (coffee)","Drinks",40,true,"Fresh coffee."),
      mi("sc3","Chicken sandwich","Food",160,false,"Chicken sandwich."),
      mi("sc4","Egg sandwich","Food",110,true,"Egg sandwich."),
      mi("sc5","Orange juice","Drinks",100,true,"Fresh orange juice.") ] }
];

// startOffsetDays / endOffsetDays are turned into real dates when the demo data is first saved.
window.SEED_OFFERS = [
  { id:"offer-1", loungeId:"buna-corner", type:"special-offer", text:"Sample offer: buy two macchiato, the third is free.", startOffsetDays:-2, endOffsetDays:12 },
  { id:"offer-2", loungeId:"student-union", type:"new-meal", text:"Sample offer: new pasta with sauce is now on the menu.", startOffsetDays:-1, endOffsetDays:20 },
  { id:"offer-3", loungeId:"library-terrace", type:"student-discount", text:"Sample offer: students get 10% off herbal tea with student ID.", startOffsetDays:-3, endOffsetDays:30 },
  { id:"offer-4", loungeId:"dorm-block", type:"contract-offer", text:"Sample offer: contract customers get a discount every day. See contract terms.", startOffsetDays:-5, endOffsetDays:60 },
  { id:"offer-5", loungeId:"green-garden", type:"special-offer", text:"Sample offer: juice and salad combo at a lower price.", startOffsetDays:-4, endOffsetDays:9 },
  { id:"offer-expired", loungeId:"science-cafe", type:"special-offer", text:"Sample EXPIRED offer — this must not show in the Offers section.", startOffsetDays:-20, endOffsetDays:-1 }
];

window.SEED_CONTRACT_OFFERS = [
  { id:"contract-buna-1", loungeId:"buna-corner", durationMonths:1, discountPercent:10, dailyLimit:2,
    terms:"Sample terms: You pay money in advance at Buna Corner. The owner records your top-up in the system. Your balance works only at Buna Corner. If you order and do not come, the lounge rule in this sample is no refund for that meal. The contract ends on the expiry date.",
    rules:"Sample rules: Self only — only you can use your balance. Maximum 2 discounted meals per day. Discount is 10%." },
  { id:"contract-buna-6", loungeId:"buna-corner", durationMonths:6, discountPercent:20, dailyLimit:3,
    terms:"Sample terms: Six-month contract at Buna Corner. You pay in advance at the lounge and the owner records the top-up. Balance works only at Buna Corner and ends on the expiry date.",
    rules:"Sample rules: Self only. Maximum 3 discounted meals per day. Discount is 20%." },
  { id:"contract-union-1", loungeId:"student-union", durationMonths:1, discountPercent:10, dailyLimit:2,
    terms:"Sample terms: One-month contract at Student Union Lounge. Pay at the lounge; owner records the top-up. Balance works only at this lounge.",
    rules:"Sample rules: Self only. Maximum 2 discounted meals per day. Discount is 10%." },
  { id:"contract-dorm-1", loungeId:"dorm-block", durationMonths:1, discountPercent:15, dailyLimit:2,
    terms:"Sample terms: One-month contract at Dorm Block Lounge. Pay at the lounge; owner records the top-up. Balance works only at this lounge.",
    rules:"Sample rules: Self only. Maximum 2 discounted meals per day. Discount is 15%." },
  { id:"contract-library-1", loungeId:"library-terrace", durationMonths:3, discountPercent:10, dailyLimit:2,
    terms:"Sample terms: Three-month contract at Library Terrace. Pay at the lounge; owner records the top-up. Balance works only at this lounge.",
    rules:"Sample rules: Self only. Maximum 2 discounted meals per day. Discount is 10%." }
];

window.SEED_RATINGS = [
  { id:"rating-1", loungeId:"buna-corner", userId:"user-sample-1", userName:"Sample student A", stars:5, comment:"Sample review: good coffee and quiet seats.", createdAt:"2026-12-20T10:00:00" },
  { id:"rating-2", loungeId:"buna-corner", userId:"user-sample-2", userName:"Sample student B", stars:4, comment:"Sample review: fast service between classes.", createdAt:"2026-12-21T10:00:00" },
  { id:"rating-3", loungeId:"library-terrace", userId:"user-sample-1", userName:"Sample student A", stars:5, comment:"Sample review: best place to read.", createdAt:"2026-12-20T11:00:00" },
  { id:"rating-4", loungeId:"student-union", userId:"user-sample-3", userName:"Sample student C", stars:4, comment:"Sample review: big menu, sometimes busy.", createdAt:"2026-12-22T10:00:00" },
  { id:"rating-5", loungeId:"green-garden", userId:"user-sample-2", userName:"Sample student B", stars:4, comment:"Sample review: nice outdoor seats.", createdAt:"2026-12-22T12:00:00" },
  { id:"rating-6", loungeId:"dorm-block", userId:"user-sample-3", userName:"Sample student C", stars:3, comment:"Sample review: low price, simple food.", createdAt:"2026-12-23T10:00:00" },
  { id:"rating-7", loungeId:"science-cafe", userId:"user-sample-1", userName:"Sample student A", stars:4, comment:"Sample review: very fast before lecture.", createdAt:"2026-12-23T11:00:00" }
];
