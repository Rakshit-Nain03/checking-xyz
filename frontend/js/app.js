const API_URL = 'http://localhost:5000/api';

// Track displayed rooms and pagination
let allRooms = [];
let displayedCount = 4;
const ITEMS_PER_PAGE = 8;
let searchParams = {};
let selectedRoom = null;

// Room images with descriptions - 5 different interior shots for each room
const roomImageSets = [
  [
    {
      url: 'https://r2imghtlak.mmtcdn.com/r2-mmt-htl-image/room-imgs/200902181022218554-7837522-6c8fb74cc03111eea8b80a58a9feac02.jpg',
      desc: 'Master Bedroom - King Size Bed with Premium Bedding'
    },
    {
      url: 'https://r2imghtlak.mmtcdn.com/r2-mmt-htl-image/room-imgs/200902181022218554-7837522-387aed1695b911ee967e0a58a9feac02.jpg',
      desc: 'Luxury Bathroom - Modern Fixtures & Hot Water'
    },
    {
      url: 'https://r2imghtlak.mmtcdn.com/r2-mmt-htl-image/room-imgs/200902181022218554-7837522-8577c1a0c03111eebf7b0a58a9feac02.jpg',
      desc: 'Work Desk - Perfect for Business Travelers'
    },
    {
      url: 'https://r2imghtlak.mmtcdn.com/r2-mmt-htl-image/room-imgs/200902181022218554-7837522-381b7d5495b911ee94f40a58a9feac02.jpg',
      desc: 'Living Area - Spacious & Well-Lit'
    },
    {
      url: 'https://r2imghtlak.mmtcdn.com/r2-mmt-htl-image/room-imgs/200902181022218554-7837522-370404b29be111ee94380a58a9feac02.jpg',
      desc: 'View from Room - City Skyline Perspective'
    }
  ]
].concat(
  Array.from({ length: 3 }, () => [
    { url: 'https://r2imghtlak.mmtcdn.com/r2-mmt-htl-image/room-imgs/200902181022218554-7837522-6c8fb74cc03111eea8b80a58a9feac02.jpg', desc: 'Master Bedroom - King Size Bed with Premium Bedding' },
    { url: 'https://r2imghtlak.mmtcdn.com/r2-mmt-htl-image/room-imgs/200902181022218554-7837522-387aed1695b911ee967e0a58a9feac02.jpg', desc: 'Luxury Bathroom - Modern Fixtures & Hot Water' },
    { url: 'https://r2imghtlak.mmtcdn.com/r2-mmt-htl-image/room-imgs/200902181022218554-7837522-8577c1a0c03111eebf7b0a58a9feac02.jpg', desc: 'Work Desk - Perfect for Business Travelers' },
    { url: 'https://r2imghtlak.mmtcdn.com/r2-mmt-htl-image/room-imgs/200902181022218554-7837522-381b7d5495b911ee94f40a58a9feac02.jpg', desc: 'Living Area - Spacious & Well-Lit' },
    { url: 'https://r2imghtlak.mmtcdn.com/r2-mmt-htl-image/room-imgs/200902181022218554-7837522-370404b29be111ee94380a58a9feac02.jpg', desc: 'View from Room - City Skyline Perspective' }
  ])
);

// User reviews
const userReviews = [
  {
    name: 'Rajesh Kumar',
    rating: 5,
    comment: 'Excellent hotel with amazing service! The rooms are very clean and spacious. Staff was extremely helpful and courteous. Highly recommended!'
  },
  {
    name: 'Priya Sharma',
    rating: 5,
    comment: 'Had a wonderful stay here. The breakfast was delicious and the view from the room is spectacular. Will definitely visit again!'
  },
  {
    name: 'Amit Patel',
    rating: 4,
    comment: 'Great location and comfortable rooms. The only thing I would improve is the WiFi speed, but overall a very nice experience.'
  },
  {
    name: 'Ananya Singh',
    rating: 5,
    comment: 'Perfect for business trips! The workspace is comfortable, and room service is quick. The hotel is well-maintained and very professional.'
  },
  {
    name: 'Vikram Reddy',
    rating: 4,
    comment: 'Good value for money. Rooms are well-equipped with all modern amenities. The location is convenient for exploring the city.'
  }
];

// Lightweight showcase data to ensure 12 rooms per city with real images and names
const hotelNames = {
  delhi: ['The Imperial New Delhi', 'Taj Palace New Delhi', 'The Leela Ambience Convention Hotel', 'The Ashok', 'Radisson Blu Marina', 'Hotel City Star', 'Bloomrooms @ Karol Bagh', 'Hotel Ajanta', 'The Park New Delhi', 'Hotel Pearl Plaza', 'Hotel Sunstar Heritage', 'Jaypee Siddharth Hotel'],
  mumbai: ['Taj Mahal Palace Mumbai', 'The Oberoi Mumbai', 'Trident Nariman Point', 'The Orchid Mumbai', 'ITC Grand Central', 'Hotel Suba Palace', 'Lemon Tree Premier Mumbai', 'Sofitel Mumbai BKC', 'Sea Green South Hotel', 'Hotel Residency Fort', 'Hotel Marine Plaza', 'Fariyas Hotel Mumbai'],
  bangalore: ['ITC Gardenia', 'The Chancery Pavilion', 'Taj West End', 'The Oberoi Bengaluru', 'Hotel Royal Orchid', 'Lemon Tree Premier Ulsoor Lake', 'Treebo Trend Akshaya Lalbagh', 'Radisson Blu Atria', 'Vivanta Bengaluru Residency Road', 'Hotel Ramanashree Richmond', 'Octave Suites Residency Rd', 'Regenta Central Bangalore'],
  kolkata: ['The Oberoi Grand', 'ITC Royal Bengal', 'Taj Bengal Kolkata', 'Hotel Hindusthan International', 'The Peerless Inn', 'Park Hotel Kolkata', 'Swissôtel Kolkata', 'Hotel Kenilworth', 'Pride Plaza Hotel', 'Jameson Inn Shiraz', 'Hotel Sonar Bangla', 'Golden Tulip Kolkata']
};

// Mumbai hotel specific images for preview
const mumbaiImages = [
  'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTJ8fGhvdGVsfGVufDB8fDB8fHww',
  'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTR8fGhvdGVsfGVufDB8fDB8fHww',
  'https://plus.unsplash.com/premium_photo-1687960116497-0dc41e1808a2?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTd8fGhvdGVsfGVufDB8fDB8fHww',
  'https://media.istockphoto.com/id/146765403/photo/a-luxurious-florida-beach-hotel-during-sunrise.webp?a=1&b=1&s=612x612&w=0&k=20&c=dQ7RaR3U9eevzCS08Hs45oToRAtrJT4wI69QZ06L0W0=',
  'https://plus.unsplash.com/premium_photo-1675745329954-9639d3b74bbf?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8NXx8aG90ZWx8ZW58MHx8MHx8fDA%3D',
  'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8M3x8aG90ZWx8ZW58MHx8MHx8fDA%3D',
  'https://images.unsplash.com/photo-1535827841776-24afc1e255ac?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MzB8fGhvdGVsfGVufDB8fDB8fHww',
  'https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MzR8fGhvdGVsfGVufDB8fDB8fHww',
  'https://images.unsplash.com/photo-1562790351-d273a961e0e9?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MzZ8fGhvdGVsfGVufDB8fDB8fHww',
  'https://images.unsplash.com/photo-1498503182468-3b51cbb6cb24?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8NDN8fGhvdGVsfGVufDB8fDB8fHww',
  'https://images.unsplash.com/photo-1596436889106-be35e843f974?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8NTJ8fGhvdGVsfGVufDB8fDB8fHww',
  'https://images.unsplash.com/photo-1439130490301-25e322d88054?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8NTl8fGhvdGVsfGVufDB8fDB8fHww'
];

const sampleHotels = {
  delhi: [
    {
      _id: 'sample-delhi-1', isSample: true, roomName: hotelNames.delhi[0], location: 'delhi', price: 3200, capacity: 2,
      description: 'Heritage-inspired rooms with elegant interiors and premium comfort. Grand suites featuring city views, fine dining venues, spa services, and exclusive lounge access.',
      amenities: ['Free Wi-Fi', 'Breakfast', 'AC', 'Smart TV', '24/7 Room Service', 'Premium Toiletries'],
      image: 'https://images.unsplash.com/photo-1599910391485-90a906254562?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8M3x8ZGVsaGklMjBob3RlbCUyMGltYWdlfGVufDB8fDB8fHww', images: roomImageSets[0]
    },
    {
      _id: 'sample-delhi-2', isSample: true, roomName: hotelNames.delhi[1], location: 'delhi', price: 3320, capacity: 3,
      description: 'Luxury rooms with refined decor and peaceful ambiance. Expansive suites offering garden views, gourmet restaurants, wellness spa, pool access, and personalized hospitality services.',
      amenities: ['Free Wi-Fi', 'Breakfast', 'AC', 'Smart TV', '24/7 Room Service', 'Premium Toiletries'],
      image: 'https://images.unsplash.com/photo-1586764921681-d37bdbf9165a?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8NHx8ZGVsaGklMjBob3RlbCUyMGltYWdlfGVufDB8fDB8fHww', images: roomImageSets[1]
    },
    {
      _id: 'sample-delhi-3', isSample: true, roomName: hotelNames.delhi[2], location: 'delhi', price: 3440, capacity: 4,
      description: 'Contemporary rooms designed for comfort and productivity. Spacious suites with skyline views, conference facilities, multiple dining options, spa treatments, and modern amenities.',
      amenities: ['Free Wi-Fi', 'Breakfast', 'AC', 'Smart TV', '24/7 Room Service', 'Premium Toiletries'],
      image: 'https://images.unsplash.com/photo-1712247262465-579164557797?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Nnx8ZGVsaGklMjBob3RlbCUyMGltYWdlfGVufDB8fDB8fHww', images: roomImageSets[2]
    },
    {
      _id: 'sample-delhi-4', isSample: true, roomName: hotelNames.delhi[3], location: 'delhi', price: 3560, capacity: 2,
      description: 'Classic rooms blending tradition and modern convenience. Premium suites overlooking lush landscapes, banquet halls, fine dining, wellness facilities, and excellent city connectivity.',
      amenities: ['Free Wi-Fi', 'Breakfast', 'AC', 'Smart TV', '24/7 Room Service', 'Premium Toiletries'],
      image: 'https://images.unsplash.com/photo-1654100370424-e8776e44a938?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTR8fGRlbGhpJTIwaG90ZWwlMjBpbWFnZXxlbnwwfHwwfHx8MA%3D%3D', images: roomImageSets[3]
    },
    {
      _id: 'sample-delhi-5', isSample: true, roomName: hotelNames.delhi[4], location: 'delhi', price: 3680, capacity: 3,
      description: 'Stylish rooms with contemporary furnishings and smart features. Elegant suites near commercial hubs, rooftop dining, fitness center, spa services, and city views.',
      amenities: ['Free Wi-Fi', 'Breakfast', 'AC', 'Smart TV', '24/7 Room Service', 'Premium Toiletries'],
      image: 'https://images.unsplash.com/photo-1717538836473-7925f9ea6744?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8M3x8aG90ZWwlMjBpbWFnZXxlbnwwfHwwfHx8MA%3D%3D', images: roomImageSets[4]
    },
    {
      _id: 'sample-delhi-6', isSample: true, roomName: hotelNames.delhi[5], location: 'delhi', price: 3800, capacity: 4,
      description: 'Comfortable rooms offering simple elegance and convenience. Well-appointed suites near transport hubs, complimentary breakfast, business facilities, and attentive hospitality services.',
      amenities: ['Free Wi-Fi', 'Breakfast', 'AC', 'Smart TV', '24/7 Room Service', 'Premium Toiletries'],
      image: 'https://plus.unsplash.com/premium_photo-1674651240687-92b4ad15d0ea?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8OXx8aG90ZWwlMjBpbWFnZXxlbnwwfHwwfHx8MA%3D%3D', images: roomImageSets[0]
    },
    {
      _id: 'sample-delhi-7', isSample: true, roomName: hotelNames.delhi[6], location: 'delhi', price: 3920, capacity: 2,
      description: 'Bright modern rooms with minimalist design and comfort. Functional suites with workspaces, café access, fast connectivity, and central city location.',
      amenities: ['Free Wi-Fi', 'Breakfast', 'AC', 'Smart TV', '24/7 Room Service', 'Premium Toiletries'],
      image: 'https://plus.unsplash.com/premium_photo-1681338224373-9669c2497c05?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTN8fGhvdGVsJTIwaW1hZ2V8ZW58MHx8MHx8fDA%3D', images: roomImageSets[1]
    },
    {
      _id: 'sample-delhi-8', isSample: true, roomName: hotelNames.delhi[7], location: 'delhi', price: 4040, capacity: 3,
      description: 'Budget-friendly rooms with cozy interiors and essential comforts. Practical suites near railway station, in-house dining, travel assistance, and reliable guest services.',
      amenities: ['Free Wi-Fi', 'Breakfast', 'AC', 'Smart TV', '24/7 Room Service', 'Premium Toiletries'],
      image: 'https://images.unsplash.com/photo-1693823132605-6be395d58d52?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MjZ8fGhvdGVsJTIwaW1hZ2V8ZW58MHx8MHx8fDA%3D', images: roomImageSets[2]
    },
    {
      _id: 'sample-delhi-9', isSample: true, roomName: hotelNames.delhi[8], location: 'delhi', price: 4160, capacity: 4,
      description: 'Chic rooms featuring artistic design and luxury comfort. Premium suites with city views, vibrant nightlife, spa experiences, and signature dining options.',
      amenities: ['Free Wi-Fi', 'Breakfast', 'AC', 'Smart TV', '24/7 Room Service', 'Premium Toiletries'],
      image: 'https://images.unsplash.com/photo-1713331764364-5e4106fe3862?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MzZ8fGhvdGVsJTIwaW1hZ2V8ZW58MHx8MHx8fDA%3D', images: roomImageSets[3]
    },
    {
      _id: 'sample-delhi-10', isSample: true, roomName: hotelNames.delhi[9], location: 'delhi', price: 4280, capacity: 2,
      description: 'Affordable rooms with clean interiors and calm atmosphere. Spacious suites offering modern amenities, convenient location, dining facilities, and friendly staff assistance.',
      amenities: ['Free Wi-Fi', 'Breakfast', 'AC', 'Smart TV', '24/7 Room Service', 'Premium Toiletries'],
      image: 'https://images.unsplash.com/photo-1717537905934-cd59b091d1c2?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mzh8fGhvdGVsJTIwaW1hZ2V8ZW58MHx8MHx8fDA%3D', images: roomImageSets[4]
    },
    {
      _id: 'sample-delhi-11', isSample: true, roomName: hotelNames.delhi[10], location: 'delhi', price: 4400, capacity: 3,
      description: 'Classic rooms reflecting heritage charm and comfort. Elegant suites near shopping districts, traditional decor, dining options, and personalized guest experiences.',
      amenities: ['Free Wi-Fi', 'Breakfast', 'AC', 'Smart TV', '24/7 Room Service', 'Premium Toiletries'],
      image: 'https://images.unsplash.com/photo-1683290845531-f04e9b9ae7b9?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8NTR8fGhvdGVsJTIwaW1hZ2V8ZW58MHx8MHx8fDA%3D', images: roomImageSets[0]
    },
    {
      _id: 'sample-delhi-12', isSample: true, roomName: hotelNames.delhi[11], location: 'delhi', price: 4520, capacity: 4,
      description: 'Modern rooms designed for business and leisure travelers. Executive suites with city views, wellness spa, dining outlets, and conference facilities.',
      amenities: ['Free Wi-Fi', 'Breakfast', 'AC', 'Smart TV', '24/7 Room Service', 'Premium Toiletries'],
      image: 'https://plus.unsplash.com/premium_photo-1723608003732-f6c9797972bc?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8NTN8fGhvdGVsJTIwaW1hZ2V8ZW58MHx8MHx8fDA%3D', images: roomImageSets[1]
    }
  ],
  mumbai: [
    {
      _id: 'sample-mumbai-1', isSample: true, roomName: hotelNames.mumbai[0], location: 'mumbai', price: 3800, capacity: 2,
      description: 'Iconic luxury rooms with royal decor and elegance. Grand suites overlooking the Arabian Sea, heritage architecture, fine dining, spa facilities, and premium services.',
      amenities: ['Sea View', 'Pool', 'AC', 'Gym', 'Spa', 'Restaurant'],
      image: mumbaiImages[0], images: roomImageSets[0]
    },
    {
      _id: 'sample-mumbai-2', isSample: true, roomName: hotelNames.mumbai[1], location: 'mumbai', price: 3940, capacity: 2,
      description: 'Sophisticated rooms with contemporary luxury and comfort. Spacious suites featuring ocean views, personalized butler service, spa treatments, and gourmet dining experiences.',
      amenities: ['Sea View', 'Pool', 'AC', 'Gym', 'Spa', 'Restaurant'],
      image: mumbaiImages[1], images: roomImageSets[1]
    },
    {
      _id: 'sample-mumbai-3', isSample: true, roomName: hotelNames.mumbai[2], location: 'mumbai', price: 4080, capacity: 2,
      description: 'Modern rooms with serene ambiance and functionality. Elegant suites overlooking Marine Drive, wellness facilities, business services, and refined dining options.',
      amenities: ['Sea View', 'Pool', 'AC', 'Gym', 'Spa', 'Restaurant'],
      image: mumbaiImages[2], images: roomImageSets[2]
    },
    {
      _id: 'sample-mumbai-4', isSample: true, roomName: hotelNames.mumbai[3], location: 'mumbai', price: 4220, capacity: 2,
      description: 'Eco-friendly rooms with modern design and comfort. Spacious suites near airport, rooftop dining, wellness facilities, and sustainable hospitality features.',
      amenities: ['Sea View', 'Pool', 'AC', 'Gym', 'Spa', 'Restaurant'],
      image: mumbaiImages[3], images: roomImageSets[3]
    },
    {
      _id: 'sample-mumbai-5', isSample: true, roomName: hotelNames.mumbai[4], location: 'mumbai', price: 4360, capacity: 2,
      description: 'Art Deco inspired rooms with luxurious furnishings. Premium suites offering city views, award-winning dining, wellness spa, and personalized guest services.',
      amenities: ['Sea View', 'Pool', 'AC', 'Gym', 'Spa', 'Restaurant'],
      image: mumbaiImages[4], images: roomImageSets[4]
    },
    {
      _id: 'sample-mumbai-6', isSample: true, roomName: hotelNames.mumbai[5], location: 'mumbai', price: 4500, capacity: 2,
      description: 'Contemporary rooms with stylish interiors and comfort. Well-designed suites near Gateway of India, dining options, business facilities, and attentive service.',
      amenities: ['Sea View', 'Pool', 'AC', 'Gym', 'Spa', 'Restaurant'],
      image: mumbaiImages[5], images: roomImageSets[0]
    },
    {
      _id: 'sample-mumbai-7', isSample: true, roomName: hotelNames.mumbai[6], location: 'mumbai', price: 4640, capacity: 2,
      description: 'Bright rooms with modern decor and comfort. Functional suites near business districts, fitness center, dining facilities, and seamless hospitality experience.',
      amenities: ['Sea View', 'Pool', 'AC', 'Gym', 'Spa', 'Restaurant'],
      image: mumbaiImages[6], images: roomImageSets[1]
    },
    {
      _id: 'sample-mumbai-8', isSample: true, roomName: hotelNames.mumbai[7], location: 'mumbai', price: 4780, capacity: 2,
      description: 'French-inspired luxury rooms with artistic elegance. Spacious suites in business district, gourmet dining, spa indulgence, and premium lifestyle amenities.',
      amenities: ['Sea View', 'Pool', 'AC', 'Gym', 'Spa', 'Restaurant'],
      image: mumbaiImages[7], images: roomImageSets[2]
    },
    {
      _id: 'sample-mumbai-9', isSample: true, roomName: hotelNames.mumbai[8], location: 'mumbai', price: 4920, capacity: 2,
      description: 'Comfortable rooms offering sea-facing charm and relaxation. Spacious suites near Marine Drive, dining options, easy access, and welcoming hospitality services.',
      amenities: ['Sea View', 'Pool', 'AC', 'Gym', 'Spa', 'Restaurant'],
      image: mumbaiImages[8], images: roomImageSets[3]
    },
    {
      _id: 'sample-mumbai-10', isSample: true, roomName: hotelNames.mumbai[9], location: 'mumbai', price: 5060, capacity: 2,
      description: 'Classic rooms with warm interiors and comfort. Elegant suites in heritage district, dining facilities, business support, and convenient city connectivity.',
      amenities: ['Sea View', 'Pool', 'AC', 'Gym', 'Spa', 'Restaurant'],
      image: mumbaiImages[9], images: roomImageSets[4]
    },
    {
      _id: 'sample-mumbai-11', isSample: true, roomName: hotelNames.mumbai[10], location: 'mumbai', price: 5200, capacity: 2,
      description: 'Elegant rooms with coastal-inspired decor and comfort. Premium suites overlooking Arabian Sea, rooftop pool, dining options, and wellness facilities.',
      amenities: ['Sea View', 'Pool', 'AC', 'Gym', 'Spa', 'Restaurant'],
      image: mumbaiImages[10], images: roomImageSets[0]
    },
    {
      _id: 'sample-mumbai-12', isSample: true, roomName: hotelNames.mumbai[11], location: 'mumbai', price: 5340, capacity: 2,
      description: 'Modern rooms designed for comfort and convenience. Spacious suites near Colaba, dining facilities, spa services, and excellent transport access.',
      amenities: ['Sea View', 'Pool', 'AC', 'Gym', 'Spa', 'Restaurant'],
      image: mumbaiImages[11], images: roomImageSets[1]
    }
  ],
  bangalore: [
    {
      _id: 'sample-bangalore-1', isSample: true, roomName: hotelNames.bangalore[0], location: 'bangalore', price: 3000, capacity: 2,
      description: 'Luxury rooms inspired by green architecture and elegance. Premium suites offering city views, award-winning dining, spa experiences, and refined hospitality services.',
      amenities: ['Workspace', 'Wi-Fi', 'Breakfast', 'AC', 'Garden View', 'Business Center'],
      image: 'https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=800&q=80&sig=40', images: roomImageSets[0]
    },
    {
      _id: 'sample-bangalore-2', isSample: true, roomName: hotelNames.bangalore[1], location: 'bangalore', price: 3110, capacity: 3,
      description: 'Modern rooms blending style and functionality. Spacious suites in central location, conference facilities, dining options, and wellness amenities.',
      amenities: ['Workspace', 'Wi-Fi', 'Breakfast', 'AC', 'Garden View', 'Business Center'],
      image: 'https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=800&q=80&sig=41', images: roomImageSets[1]
    },
    {
      _id: 'sample-bangalore-3', isSample: true, roomName: hotelNames.bangalore[2], location: 'bangalore', price: 3220, capacity: 4,
      description: 'Heritage-style rooms surrounded by lush gardens. Elegant suites offering tranquil views, fine dining, spa facilities, and personalized luxury experiences.',
      amenities: ['Workspace', 'Wi-Fi', 'Breakfast', 'AC', 'Garden View', 'Business Center'],
      image: 'https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=800&q=80&sig=42', images: roomImageSets[2]
    },
    {
      _id: 'sample-bangalore-4', isSample: true, roomName: hotelNames.bangalore[3], location: 'bangalore', price: 3330, capacity: 2,
      description: 'Contemporary rooms set amidst landscaped gardens. Spacious suites with luxury comforts, gourmet dining, spa indulgence, and serene city escape.',
      amenities: ['Workspace', 'Wi-Fi', 'Breakfast', 'AC', 'Garden View', 'Business Center'],
      image: 'https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=800&q=80&sig=43', images: roomImageSets[3]
    },
    {
      _id: 'sample-bangalore-5', isSample: true, roomName: hotelNames.bangalore[4], location: 'bangalore', price: 3440, capacity: 3,
      description: 'Comfortable rooms with modern design and convenience. Well-appointed suites near business hubs, dining facilities, fitness center, and warm hospitality.',
      amenities: ['Workspace', 'Wi-Fi', 'Breakfast', 'AC', 'Garden View', 'Business Center'],
      image: 'https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=800&q=80&sig=44', images: roomImageSets[4]
    },
    {
      _id: 'sample-bangalore-6', isSample: true, roomName: hotelNames.bangalore[5], location: 'bangalore', price: 3550, capacity: 4,
      description: 'Stylish rooms overlooking scenic lake surroundings. Spacious suites with modern amenities, dining options, wellness facilities, and excellent connectivity.',
      amenities: ['Workspace', 'Wi-Fi', 'Breakfast', 'AC', 'Garden View', 'Business Center'],
      image: 'https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=800&q=80&sig=45', images: roomImageSets[0]
    },
    {
      _id: 'sample-bangalore-7', isSample: true, roomName: hotelNames.bangalore[6], location: 'bangalore', price: 3660, capacity: 2,
      description: 'Affordable rooms with clean design and comfort. Functional suites near attractions, essential amenities, reliable service, and convenient city access.',
      amenities: ['Workspace', 'Wi-Fi', 'Breakfast', 'AC', 'Garden View', 'Business Center'],
      image: 'https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=800&q=80&sig=46', images: roomImageSets[1]
    },
    {
      _id: 'sample-bangalore-8', isSample: true, roomName: hotelNames.bangalore[7], location: 'bangalore', price: 3770, capacity: 3,
      description: 'Elegant rooms with contemporary interiors and comfort. Premium suites near business district, dining outlets, fitness center, and spa facilities.',
      amenities: ['Workspace', 'Wi-Fi', 'Breakfast', 'AC', 'Garden View', 'Business Center'],
      image: 'https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=800&q=80&sig=47', images: roomImageSets[2]
    },
    {
      _id: 'sample-bangalore-9', isSample: true, roomName: hotelNames.bangalore[8], location: 'bangalore', price: 3880, capacity: 4,
      description: 'Modern rooms with vibrant decor and comfort. Spacious suites in city center, gourmet dining, fitness amenities, and professional hospitality services.',
      amenities: ['Workspace', 'Wi-Fi', 'Breakfast', 'AC', 'Garden View', 'Business Center'],
      image: 'https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=800&q=80&sig=48', images: roomImageSets[3]
    },
    {
      _id: 'sample-bangalore-10', isSample: true, roomName: hotelNames.bangalore[9], location: 'bangalore', price: 3990, capacity: 2,
      description: 'Comfortable rooms with simple elegance and warmth. Well-equipped suites near shopping areas, dining options, and attentive guest services.',
      amenities: ['Workspace', 'Wi-Fi', 'Breakfast', 'AC', 'Garden View', 'Business Center'],
      image: 'https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=800&q=80&sig=49', images: roomImageSets[4]
    },
    {
      _id: 'sample-bangalore-11', isSample: true, roomName: hotelNames.bangalore[10], location: 'bangalore', price: 4100, capacity: 3,
      description: 'Minimalist rooms offering calm comfort and privacy. Spacious suites with kitchenettes, modern amenities, and convenient city location.',
      amenities: ['Workspace', 'Wi-Fi', 'Breakfast', 'AC', 'Garden View', 'Business Center'],
      image: 'https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=800&q=80&sig=50', images: roomImageSets[0]
    },
    {
      _id: 'sample-bangalore-12', isSample: true, roomName: hotelNames.bangalore[11], location: 'bangalore', price: 4210, capacity: 4,
      description: 'Contemporary rooms designed for business travelers. Spacious suites with city views, dining facilities, conference spaces, and professional service standards.',
      amenities: ['Workspace', 'Wi-Fi', 'Breakfast', 'AC', 'Garden View', 'Business Center'],
      image: 'https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=800&q=80&sig=51', images: roomImageSets[1]
    }
  ],
  kolkata: [
    {
      _id: 'sample-kolkata-1', isSample: true, roomName: hotelNames.kolkata[0], location: 'kolkata', price: 2800, capacity: 2,
      description: 'Colonial-style rooms with timeless elegance and comfort. Grand suites overlooking courtyards, fine dining, spa services, and heritage hospitality experience.',
      amenities: ['Breakfast', 'Wi-Fi', 'AC', 'Smart TV', 'River View', 'Heritage Decor'],
      image: 'https://images.unsplash.com/photo-1501117716987-c8e1ecb210af?auto=format&fit=crop&w=800&q=80&sig=60', images: roomImageSets[0]
    },
    {
      _id: 'sample-kolkata-2', isSample: true, roomName: hotelNames.kolkata[1], location: 'kolkata', price: 2900, capacity: 2,
      description: 'Luxury rooms inspired by royal Bengal heritage. Expansive suites with city views, premium dining, wellness spa, and grand architectural design.',
      amenities: ['Breakfast', 'Wi-Fi', 'AC', 'Smart TV', 'River View', 'Heritage Decor'],
      image: 'https://images.unsplash.com/photo-1501117716987-c8e1ecb210af?auto=format&fit=crop&w=800&q=80&sig=61', images: roomImageSets[1]
    },
    {
      _id: 'sample-kolkata-3', isSample: true, roomName: hotelNames.kolkata[2], location: 'kolkata', price: 3000, capacity: 2,
      description: 'Elegant rooms blending modern luxury and tradition. Spacious suites overlooking gardens, gourmet dining, spa indulgence, and refined hospitality services.',
      amenities: ['Breakfast', 'Wi-Fi', 'AC', 'Smart TV', 'River View', 'Heritage Decor'],
      image: 'https://images.unsplash.com/photo-1501117716987-c8e1ecb210af?auto=format&fit=crop&w=800&q=80&sig=62', images: roomImageSets[2]
    },
    {
      _id: 'sample-kolkata-4', isSample: true, roomName: hotelNames.kolkata[3], location: 'kolkata', price: 3100, capacity: 2,
      description: 'Modern rooms offering comfort and convenience. Well-appointed suites with city views, dining facilities, business amenities, and warm service.',
      amenities: ['Breakfast', 'Wi-Fi', 'AC', 'Smart TV', 'River View', 'Heritage Decor'],
      image: 'https://images.unsplash.com/photo-1501117716987-c8e1ecb210af?auto=format&fit=crop&w=800&q=80&sig=63', images: roomImageSets[3]
    },
    {
      _id: 'sample-kolkata-5', isSample: true, roomName: hotelNames.kolkata[4], location: 'kolkata', price: 3200, capacity: 2,
      description: 'Comfortable rooms with classic interiors and charm. Spacious suites near city center, dining options, conference facilities, and friendly hospitality.',
      amenities: ['Breakfast', 'Wi-Fi', 'AC', 'Smart TV', 'River View', 'Heritage Decor'],
      image: 'https://images.unsplash.com/photo-1501117716987-c8e1ecb210af?auto=format&fit=crop&w=800&q=80&sig=64', images: roomImageSets[4]
    },
    {
      _id: 'sample-kolkata-6', isSample: true, roomName: hotelNames.kolkata[5], location: 'kolkata', price: 3300, capacity: 2,
      description: 'Trendy rooms with vibrant design and luxury. Premium suites featuring city views, nightlife venues, spa services, and modern dining options.',
      amenities: ['Breakfast', 'Wi-Fi', 'AC', 'Smart TV', 'River View', 'Heritage Decor'],
      image: 'https://images.unsplash.com/photo-1501117716987-c8e1ecb210af?auto=format&fit=crop&w=800&q=80&sig=65', images: roomImageSets[0]
    },
    {
      _id: 'sample-kolkata-7', isSample: true, roomName: hotelNames.kolkata[6], location: 'kolkata', price: 3400, capacity: 2,
      description: 'Modern rooms with contemporary elegance and comfort. Spacious suites near airport, premium dining, wellness facilities, and professional hospitality services.',
      amenities: ['Breakfast', 'Wi-Fi', 'AC', 'Smart TV', 'River View', 'Heritage Decor'],
      image: 'https://images.unsplash.com/photo-1501117716987-c8e1ecb210af?auto=format&fit=crop&w=800&q=80&sig=66', images: roomImageSets[1]
    },
    {
      _id: 'sample-kolkata-8', isSample: true, roomName: hotelNames.kolkata[7], location: 'kolkata', price: 3500, capacity: 2,
      description: 'Elegant rooms blending classic charm and modern comfort. Spacious suites with dining options, banquet facilities, and personalized guest services.',
      amenities: ['Breakfast', 'Wi-Fi', 'AC', 'Smart TV', 'River View', 'Heritage Decor'],
      image: 'https://images.unsplash.com/photo-1501117716987-c8e1ecb210af?auto=format&fit=crop&w=800&q=80&sig=67', images: roomImageSets[2]
    },
    {
      _id: 'sample-kolkata-9', isSample: true, roomName: hotelNames.kolkata[9], location: 'kolkata', price: 3600, capacity: 2,
      description: 'Contemporary rooms designed for business and leisure. Spacious suites with modern amenities, dining outlets, spa services, and conference facilities.',
      amenities: ['Breakfast', 'Wi-Fi', 'AC', 'Smart TV', 'River View', 'Heritage Decor'],
      image: 'https://images.unsplash.com/photo-1501117716987-c8e1ecb210af?auto=format&fit=crop&w=800&q=80&sig=68', images: roomImageSets[3]
    },
    {
      _id: 'sample-kolkata-10', isSample: true, roomName: hotelNames.kolkata[9], location: 'kolkata', price: 3700, capacity: 2,
      description: 'Comfortable rooms offering simple elegance and convenience. Functional suites near transport hubs, dining facilities, and reliable hospitality services.',
      amenities: ['Breakfast', 'Wi-Fi', 'AC', 'Smart TV', 'River View', 'Heritage Decor'],
      image: 'https://images.unsplash.com/photo-1501117716987-c8e1ecb210af?auto=format&fit=crop&w=800&q=80&sig=69', images: roomImageSets[4]
    },
    {
      _id: 'sample-kolkata-11', isSample: true, roomName: hotelNames.kolkata[10], location: 'kolkata', price: 3800, capacity: 2,
      description: 'Heritage-inspired rooms reflecting Bengali culture and warmth. Spacious suites with traditional decor, dining options, and cultural hospitality experience.',
      amenities: ['Breakfast', 'Wi-Fi', 'AC', 'Smart TV', 'River View', 'Heritage Decor'],
      image: 'https://images.unsplash.com/photo-1501117716987-c8e1ecb210af?auto=format&fit=crop&w=800&q=80&sig=70', images: roomImageSets[0]
    },
    {
      _id: 'sample-kolkata-12', isSample: true, roomName: hotelNames.kolkata[11], location: 'kolkata', price: 3900, capacity: 2,
      description: 'Modern rooms with stylish interiors and comfort. Well-designed suites offering dining options, fitness facilities, and convenient city access.',
      amenities: ['Breakfast', 'Wi-Fi', 'AC', 'Smart TV', 'River View', 'Heritage Decor'],
      image: 'https://images.unsplash.com/photo-1501117716987-c8e1ecb210af?auto=format&fit=crop&w=800&q=80&sig=71', images: roomImageSets[1]
    }
  ]
};

// DOM Elements
const loginBtn = document.getElementById('loginBtn');
const signupBtn = document.getElementById('signupBtn');
const logoutBtn = document.getElementById('logoutBtn');
const loginModal = document.getElementById('loginModal');
const signupModal = document.getElementById('signupModal');
const searchForm = document.getElementById('searchForm');
const resultsSection = document.getElementById('resultsSection');
const hotelsGrid = document.getElementById('hotelsGrid');
const showMoreBtn = document.getElementById('showMoreBtn');
const bookingModal = document.getElementById('bookingModal');
const detailModal = document.getElementById('detailModal');
const closeLogin = document.getElementById('closeLogin');
const closeSignup = document.getElementById('closeSignup');
const closeBooking = document.getElementById('closeBooking');
const closeDetail = document.getElementById('closeDetail');
const switchToSignup = document.getElementById('switchToSignup');
const switchToLogin = document.getElementById('switchToLogin');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  checkUserStatus();
  setMinDate();
});

// Check if user is logged in
function checkUserStatus() {
  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  if (token) {
    loginBtn.style.display = 'none';
    signupBtn.style.display = 'none';
    logoutBtn.style.display = 'block';

    // If admin, redirect to admin panel
    if (user.userType === 'admin') {
      window.location.href = 'admin.html';
    }
  }
}



// Set minimum date to today
function setMinDate() {
  const today = new Date().toISOString().split('T')[0];
  document.getElementById('checkIn').min = today;
  document.getElementById('checkOut').min = today;
}

// Login button click
loginBtn.addEventListener('click', () => {
  loginModal.style.display = 'flex';
});

// Signup button click
signupBtn.addEventListener('click', () => {
  signupModal.style.display = 'flex';
});

// Logout button
logoutBtn.addEventListener('click', () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  window.location.reload();
});

// Close modals
closeLogin.addEventListener('click', () => {
  loginModal.style.display = 'none';
});

closeSignup.addEventListener('click', () => {
  signupModal.style.display = 'none';
});

closeBooking.addEventListener('click', () => {
  bookingModal.style.display = 'none';
});

closeDetail.addEventListener('click', () => {
  detailModal.style.display = 'none';
});

// Switch between login and signup
switchToSignup.addEventListener('click', (e) => {
  e.preventDefault();
  loginModal.style.display = 'none';
  signupModal.style.display = 'flex';
});

switchToLogin.addEventListener('click', (e) => {
  e.preventDefault();
  signupModal.style.display = 'none';
  loginModal.style.display = 'flex';
});

// Click outside modal to close
window.addEventListener('click', (e) => {
  if (e.target === loginModal) loginModal.style.display = 'none';
  if (e.target === signupModal) signupModal.style.display = 'none';
  if (e.target === bookingModal) bookingModal.style.display = 'none';
  if (e.target === detailModal) detailModal.style.display = 'none';
});

// Login Form Submit
document.getElementById('loginForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const email = document.getElementById('loginEmail').value;
  const password = document.getElementById('loginPassword').value;

  try {
    const response = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ email, password })
    });

    const data = await response.json();

    if (response.ok) {
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      alert('Login successful!');
      
      if (data.user.userType === 'admin') {
        window.location.href = 'admin.html';
      } else {
        window.location.reload();
      }
    } else {
      alert(data.message || 'Login failed');
    }
  } catch (err) {
    alert('Error: ' + err.message);
  }
});

// Signup Form Submit
document.getElementById('signupForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const name = document.getElementById('signupName').value;
  const email = document.getElementById('signupEmail').value;
  const password = document.getElementById('signupPassword').value;

  try {
    const response = await fetch(`${API_URL}/auth/signup`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ name, email, password })
    });

    const data = await response.json();

    if (response.ok) {
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      alert('Sign up successful!');
      window.location.reload();
    } else {
      alert(data.message || 'Sign up failed');
    }
  } catch (err) {
    alert('Error: ' + err.message);
  }
});

// Search Form Submit
searchForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  
  const location = document.getElementById('location').value;
  const checkIn = document.getElementById('checkIn').value;
  const checkOut = document.getElementById('checkOut').value;
  const guests = document.getElementById('guests').value;

  // Validate dates
  if (new Date(checkOut) <= new Date(checkIn)) {
    alert('Check-out date must be after check-in date');
    return;
  }

  searchParams = { location, checkIn, checkOut, guests };
  displayedCount = 4;
  
  try {
    const response = await fetch(`${API_URL}/hotel/rooms/${location}`);
    const rooms = await response.json();

    // If backend has fewer than 12 rooms, pad with showcase entries
    const fallback = sampleHotels[location] || [];
    allRooms = rooms && rooms.length ? rooms : fallback;
    if (rooms && rooms.length && rooms.length < 12) {
      const needed = 12 - rooms.length;
      allRooms = rooms.concat(fallback.slice(0, needed));
    }

    displayHotels();
    resultsSection.style.display = 'block';
    resultsSection.scrollIntoView({ behavior: 'smooth' });
  } catch (err) {
    // If API fails, still show sample data so UI is not empty
    allRooms = sampleHotels[location] || [];
    displayHotels();
    resultsSection.style.display = 'block';
    resultsSection.scrollIntoView({ behavior: 'smooth' });
  }
});

// Display hotels with pagination
function displayHotels() {
  hotelsGrid.innerHTML = '';
  
  // Display first 4 or up to displayedCount
  for (let i = 0; i < Math.min(displayedCount, allRooms.length); i++) {
    const room = allRooms[i];
    hotelsGrid.appendChild(createHotelCard(room));
  }

  // Show or hide "Show More" button
  if (displayedCount < allRooms.length) {
    showMoreBtn.style.display = 'block';
  } else {
    showMoreBtn.style.display = 'none';
  }
}

// Create hotel card
function createHotelCard(room) {
  const card = document.createElement('div');
  card.className = 'hotel-card';
  
  const amenitiesHtml = room.amenities && room.amenities.length > 0
    ? room.amenities.slice(0, 3).map(a => `<span class="amenity-tag">${a}</span>`).join('')
    : '<span class="amenity-tag">Standard</span>';

  const isSample = room.isSample || !room._id;

  card.innerHTML = `
    <div class="hotel-image" style="background-image: linear-gradient(rgba(0,0,0,0.15), rgba(0,0,0,0.45)), url('${room.image || ''}');"></div>
    <div class="hotel-content">
      <h3 class="hotel-name">${room.roomName}</h3>
      <p class="hotel-location">${room.location}</p>
      <p class="hotel-description">${room.description || 'Comfortable room with modern amenities'}</p>
      <div class="hotel-details">
        <span class="hotel-capacity">👥 ${room.capacity} guests</span>
        <div>
          <div class="hotel-price">₹${room.price}</div>
          <div class="hotel-price-label">per night</div>
        </div>
      </div>
      <div class="hotel-amenities">${amenitiesHtml}</div>
      <div class="hotel-actions">
        <button class="btn btn-secondary" onclick="openDetailView('${room._id}')">Preview</button>
        ${isSample
          ? ''
          : `<button class="btn btn-primary" onclick="openBooking('${room._id}', '${room.roomName}', ${room.price})">Book Now</button>`}
      </div>
    </div>
  `;
  
  return card;
}

// Open detail view
function openDetailView(roomId) {
  const room = allRooms.find(r => r._id === roomId);
  if (!room) return;

  selectedRoom = room;
  
  // Handle both old format (simple URLs) and new format (objects with description)
  let roomImages = room.images || [room.image, room.image, room.image, room.image, room.image];
  
  // Convert old format to new format if needed
  if (roomImages.length > 0 && typeof roomImages[0] === 'string') {
    roomImages = roomImages.map(img => ({ url: img, desc: 'Room View' }));
  }

  const imagesHtml = roomImages.map((img, idx) => {
    const imgUrl = img.url || img;
    return `<div class="image-thumbnail ${idx === 0 ? 'active' : ''}" 
          style="background-image: url('${imgUrl}')"
          onclick="switchRoomImage(${idx})"
          title="${img.desc || 'Room View'}"></div>`;
  }).join('');

  const amenitiesHtml = room.amenities && room.amenities.length > 0
    ? room.amenities.map(a => `<div class="amenity-item"><strong>✓</strong> ${a}</div>`).join('')
    : '<div class="amenity-item"><strong>✓</strong> Standard Amenities</div>';

  // Generate random reviews
  const selectedReviews = userReviews.sort(() => 0.5 - Math.random()).slice(0, 4);
  const reviewsHtml = selectedReviews.map(review => `
    <div class="review-card">
      <div class="review-header">
        <div class="reviewer-info">
          <h4>${review.name}</h4>
          <div class="review-rating">
            ${'★'.repeat(review.rating)}<span style="color: #ccc">${'★'.repeat(5 - review.rating)}</span>
          </div>
        </div>
      </div>
      <p class="review-text">${review.comment}</p>
    </div>
  `).join('');

  const detailContent = document.getElementById('detailContent');
  const firstImage = roomImages[0];
  const firstImageUrl = typeof firstImage === 'string' ? firstImage : (firstImage.url || firstImage);
  
  detailContent.innerHTML = `
    <div class="detail-header">
      <div class="detail-main-image" id="mainImage" style="background-image: url('${firstImageUrl}')"></div>
      <div class="image-description" id="imageDesc">${roomImages[0].desc || 'Room View'}</div>
    </div>
    
    <div class="detail-info">
      <div class="detail-title-section">
        <h2>${room.roomName}</h2>
        <p>📍 ${room.location.charAt(0).toUpperCase() + room.location.slice(1)}</p>
      </div>

      <div class="detail-price-section">
        <div>
          <div class="detail-price">₹${room.price}</div>
          <small>per night</small>
        </div>
        <div class="detail-capacity">
          👥 Capacity: ${room.capacity} guests max
        </div>
      </div>

      <div class="detail-description">
        <h3>About this room</h3>
        <p>${room.description}</p>
      </div>

      <div class="room-images-section">
        <h3>Room Photos</h3>
        <div class="images-grid">
          ${imagesHtml}
        </div>
      </div>

      <div class="detail-amenities">
        <h3>Amenities</h3>
        <div class="amenities-list">
          ${amenitiesHtml}
        </div>
      </div>

      <div class="reviews-section">
        <h3>Guest Reviews</h3>
        <div class="reviews-container">
          ${reviewsHtml}
        </div>
      </div>

      <div class="detail-actions">
        <button class="btn btn-secondary" onclick="closeDetailModal()">Close</button>
        <button class="btn btn-primary" onclick="proceedToBuy('${room._id}', '${room.roomName}', ${room.price})">Buy Now</button>
      </div>
    </div>
  `;

  detailModal.style.display = 'flex';
}

function switchRoomImage(index) {
  if (!selectedRoom) return;
  
  let roomImages = selectedRoom.images || [selectedRoom.image, selectedRoom.image, selectedRoom.image, selectedRoom.image, selectedRoom.image];
  
  // Convert old format to new format if needed
  if (roomImages.length > 0 && typeof roomImages[0] === 'string') {
    roomImages = roomImages.map(img => ({ url: img, desc: 'Room View' }));
  }
  
  const imageObj = roomImages[index];
  const imageUrl = imageObj.url || imageObj;
  const imageDesc = imageObj.desc || 'Room View';
  
  document.getElementById('mainImage').style.backgroundImage = `url('${imageUrl}')`;
  document.getElementById('imageDesc').textContent = imageDesc;
  
  document.querySelectorAll('.image-thumbnail').forEach((thumb, idx) => {
    if (idx === index) {
      thumb.classList.add('active');
    } else {
      thumb.classList.remove('active');
    }
  });
}

function closeDetailModal() {
  detailModal.style.display = 'none';
}

function proceedToBuy(roomId, roomName, price) {
  const token = localStorage.getItem('token');
  
  if (!token) {
    alert('Please login to book a room');
    detailModal.style.display = 'none';
    loginModal.style.display = 'flex';
    return;
  }

  const isSample = selectedRoom?.isSample || !roomId.startsWith('sample');
  if (isSample && roomId.startsWith('sample')) {
    alert('This is a preview room. Admin needs to add this room to enable bookings.');
    return;
  }

  detailModal.style.display = 'none';
  openBooking(roomId, roomName, price);
}

// Open booking modal
function openBooking(roomId, roomName, price) {
  const token = localStorage.getItem('token');
  
  if (!token) {
    alert('Please login to book a room');
    loginModal.style.display = 'flex';
    return;
  }

  const checkIn = new Date(searchParams.checkIn);
  const checkOut = new Date(searchParams.checkOut);
  const nights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));
  const totalPrice = price * nights;

  const bookingDetails = document.getElementById('bookingDetails');
  bookingDetails.innerHTML = `
    <p><strong>Room:</strong> ${roomName}</p>
    <p><strong>Check-in:</strong> ${searchParams.checkIn}</p>
    <p><strong>Check-out:</strong> ${searchParams.checkOut}</p>
    <p><strong>Nights:</strong> ${nights}</p>
    <p><strong>Guests:</strong> ${searchParams.guests}</p>
    <p><strong>Price per night:</strong> ₹${price}</p>
    <p style="font-size: 1.5rem; font-weight: bold; color: #667eea;">
      <strong>Total:</strong> ₹${totalPrice}
    </p>
  `;

  bookingModal.style.display = 'flex';
  
  document.getElementById('confirmBookingBtn').onclick = () => {
    confirmBooking(roomId, nights, totalPrice);
  };
}

// Confirm booking
async function confirmBooking(roomId, nights, totalPrice) {
  const token = localStorage.getItem('token');

  try {
    const response = await fetch(`${API_URL}/hotel/book-room`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        roomId,
        checkInDate: searchParams.checkIn,
        checkOutDate: searchParams.checkOut,
        numberOfGuests: searchParams.guests
      })
    });

    const data = await response.json();

    if (response.ok) {
      alert('Booking confirmed! Check your bookings for details.');
      bookingModal.style.display = 'none';
    } else {
      alert(data.message || 'Booking failed');
    }
  } catch (err) {
    alert('Error: ' + err.message);
  }
}

// Show more button
showMoreBtn.addEventListener('click', () => {
  displayedCount += ITEMS_PER_PAGE;
  displayHotels();
  
  // Smooth scroll animation
  setTimeout(() => {
    const newCards = document.querySelectorAll('.hotel-card');
    newCards[newCards.length - 1].scrollIntoView({ behavior: 'smooth' });
  }, 100);
});
