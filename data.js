// Haramaya Lounges — sample data for the basic version.
// Replace these with real lounge names, menus, prices and locations.
// Coordinates are sample points around Haramaya University main campus.
window.CAMPUS_CENTER = [9.4217, 42.0333];
window.MAIN_GATE = { name: "Main Gate (sample start point)", lat: 9.4198, lng: 42.0312 };

window.LOUNGES = [
  {
    id: "buna-corner",
    name: "Buna Corner",
    tagline: "Strong coffee, soft chairs, good light",
    description: "A warm coffee lounge for a short break between classes. Best known for buna, macchiato and fresh juice.",
    area: "Near the Library",
    locationDetail: "Ground floor, next to the library entrance",
    walkMinutes: 4,
    openHour: 7, closeHour: 22,
    seatsTotal: 48, seatsFree: 17,
    priceLevel: 1,
    tags: ["coffee", "quiet"],
    image: "images/buna-corner.jpg",
    lat: 9.4224, lng: 42.0339,
    directions: ["Enter from the Main Gate and walk straight.", "Pass the library on your left.", "Buna Corner is at the library entrance, ground floor."],
    menu: [
      { name: "Buna (coffee)", category: "Drinks", price: 40, available: true },
      { name: "Macchiato", category: "Drinks", price: 70, available: true },
      { name: "Tea", category: "Drinks", price: 30, available: true },
      { name: "Fresh avocado juice", category: "Drinks", price: 110, available: false },
      { name: "Egg sandwich", category: "Food", price: 120, available: true },
      { name: "Cake slice", category: "Food", price: 80, available: true }
    ]
  },
  {
    id: "library-terrace",
    name: "Library Terrace",
    tagline: "Quiet tables for reading and group work",
    description: "A calm terrace lounge where students read, write and do group work. Low music, many plug points.",
    area: "Library building, top floor",
    locationDetail: "Top floor terrace of the library building",
    walkMinutes: 6,
    openHour: 8, closeHour: 21,
    seatsTotal: 64, seatsFree: 29,
    priceLevel: 1,
    tags: ["quiet", "coffee"],
    image: "images/library-terrace.jpg",
    lat: 9.4228, lng: 42.0346,
    directions: ["Enter from the Main Gate and walk to the library.", "Take the stairs to the top floor.", "The terrace door is at the end of the hall."],
    menu: [
      { name: "Buna (coffee)", category: "Drinks", price: 45, available: true },
      { name: "Herbal tea", category: "Drinks", price: 40, available: true },
      { name: "Milk coffee", category: "Drinks", price: 80, available: true },
      { name: "Vegetable sandwich", category: "Food", price: 100, available: true },
      { name: "Fruit salad", category: "Food", price: 130, available: false }
    ]
  },
  {
    id: "student-union",
    name: "Student Union Lounge",
    tagline: "Big room, full menu, always lively",
    description: "The biggest lounge on campus. Full food menu, big tables for friends, and a TV corner for matches.",
    area: "Student Union building",
    locationDetail: "First floor, Student Union building",
    walkMinutes: 8,
    openHour: 7, closeHour: 23,
    seatsTotal: 140, seatsFree: 22,
    priceLevel: 2,
    tags: ["food", "coffee"],
    image: "images/student-union.jpg",
    lat: 9.4209, lng: 42.0351,
    directions: ["Enter from the Main Gate and turn right at the first road.", "Walk past the notice board area.", "Student Union building is on your left; go to the first floor."],
    menu: [
      { name: "Firfir", category: "Food", price: 150, available: true },
      { name: "Pasta with sauce", category: "Food", price: 190, available: true },
      { name: "Burger", category: "Food", price: 260, available: true },
      { name: "Buna (coffee)", category: "Drinks", price: 50, available: true },
      { name: "Soft drink", category: "Drinks", price: 60, available: true },
      { name: "Mango juice", category: "Drinks", price: 120, available: false }
    ]
  },
  {
    id: "green-garden",
    name: "Green Garden Café",
    tagline: "Outdoor seats under the trees",
    description: "Open-air café with shade trees and garden seats. Good for fresh air, juice and light food.",
    area: "Behind the Science block",
    locationDetail: "Garden area behind the Science block",
    walkMinutes: 10,
    openHour: 8, closeHour: 20,
    seatsTotal: 56, seatsFree: 0,
    priceLevel: 2,
    tags: ["food", "quiet"],
    image: "images/green-garden.jpg",
    lat: 9.4236, lng: 42.0318,
    directions: ["Enter from the Main Gate and walk straight.", "Turn left after the Science block.", "Follow the garden path to the outdoor seats."],
    menu: [
      { name: "Avocado juice", category: "Drinks", price: 120, available: true },
      { name: "Papaya juice", category: "Drinks", price: 110, available: true },
      { name: "Tea with herbs", category: "Drinks", price: 35, available: true },
      { name: "Shiro with injera", category: "Food", price: 170, available: true },
      { name: "Salad plate", category: "Food", price: 140, available: false }
    ]
  },
  {
    id: "dorm-block",
    name: "Dorm Block Lounge",
    tagline: "Close to the dorms, open late",
    description: "A simple, low-price lounge near the student dorms. Good for late tea and a quick snack.",
    area: "Near student dorms",
    locationDetail: "Ground floor, between Dorm Block A and B",
    walkMinutes: 12,
    openHour: 6, closeHour: 24,
    seatsTotal: 40, seatsFree: 9,
    priceLevel: 1,
    tags: ["coffee", "food"],
    image: "images/dorm-block.jpg",
    lat: 9.4191, lng: 42.0362,
    directions: ["Enter from the Main Gate and follow the dorm road.", "Pass Dorm Block A on your right.", "The lounge is between Block A and Block B, ground floor."],
    menu: [
      { name: "Tea", category: "Drinks", price: 25, available: true },
      { name: "Buna (coffee)", category: "Drinks", price: 35, available: true },
      { name: "Bread with egg", category: "Food", price: 90, available: true },
      { name: "Noodles", category: "Food", price: 110, available: true },
      { name: "Milk", category: "Drinks", price: 60, available: false }
    ]
  },
  {
    id: "science-cafe",
    name: "Science Block Café",
    tagline: "Fast service between lectures",
    description: "A fast café inside the Science block. Made for a quick coffee or sandwich between lectures.",
    area: "Science block",
    locationDetail: "Ground floor, Science block, near Lecture Hall 2",
    walkMinutes: 7,
    openHour: 7, closeHour: 18,
    seatsTotal: 36, seatsFree: 14,
    priceLevel: 1,
    tags: ["coffee", "food"],
    image: "images/science-cafe.jpg",
    lat: 9.4231, lng: 42.0326,
    directions: ["Enter from the Main Gate and walk to the Science block.", "Enter the ground floor door.", "The café is next to Lecture Hall 2."],
    menu: [
      { name: "Macchiato", category: "Drinks", price: 65, available: true },
      { name: "Buna (coffee)", category: "Drinks", price: 40, available: true },
      { name: "Chicken sandwich", category: "Food", price: 160, available: false },
      { name: "Egg sandwich", category: "Food", price: 110, available: true },
      { name: "Orange juice", category: "Drinks", price: 100, available: true }
    ]
  }
];
