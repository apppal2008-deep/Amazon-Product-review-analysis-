import type { ReviewRecord, SentimentLabel } from './types';

// 120 realistic Amazon-style product reviews across Electronics, Home & Kitchen,
// Books, Apparel, and Accessories, including realistic raw text noise (HTML breaks,
// URLs, uppercase emphasis, contractions, and star ratings).
export const AMAZON_REVIEWS_DATASET: ReviewRecord[] = [
  // --- POSITIVE REVIEWS (60) ---
  {
    id: 'AMZ-001',
    productTitle: 'Anker SoundCore Wireless Headphones',
    category: 'Electronics',
    rating: 5,
    sentiment: 1,
    rawText: 'Incredible battery life and crystal clear sound!<br />Paired effortlessly with my laptop and phone. Worth every penny.',
  },
  {
    id: 'AMZ-002',
    productTitle: 'Lodge Pre-Seasoned Cast Iron Skillet 10.25"',
    category: 'Home & Kitchen',
    rating: 5,
    sentiment: 1,
    rawText: 'Heats evenly and cleans up super fast once seasoned. Sturdy, heavy, and built to last a lifetime.',
  },
  {
    id: 'AMZ-003',
    productTitle: 'Logitech MX Master Wireless Mouse',
    category: 'Electronics',
    rating: 5,
    sentiment: 1,
    rawText: 'BEST ergonomic mouse I have ever owned! Scroll wheel is silky smooth and tracking works on glass desks.',
  },
  {
    id: 'AMZ-004',
    productTitle: 'OXO Good Grips Stainless Steel Kettle',
    category: 'Home & Kitchen',
    rating: 4,
    sentiment: 1,
    rawText: 'Boils water quickly and the whistle is loud enough without being annoying. Comfortable grip handle.',
  },
  {
    id: 'AMZ-005',
    productTitle: 'Hands-On Machine Learning Book (3rd Ed)',
    category: 'Books',
    rating: 5,
    sentiment: 1,
    rawText: 'Clear explanations and practical code examples.<br />Helped me understand Scikit-learn pipelines and cross validation.',
  },
  {
    id: 'AMZ-006',
    productTitle: 'Carhartt Heavyweight Cotton Hoodie',
    category: 'Apparel',
    rating: 5,
    sentiment: 1,
    rawText: 'Thick warm fabric and durable stitching. True to size and holds shape great after washing.',
  },
  {
    id: 'AMZ-007',
    productTitle: 'Sony Portable Bluetooth Speaker',
    category: 'Electronics',
    rating: 4,
    sentiment: 1,
    rawText: 'Punchy bass for such a compact speaker! Waterproof casing survived a weekend camping trip.',
  },
  {
    id: 'AMZ-008',
    productTitle: 'Hydro Flask Insulated Water Bottle 32oz',
    category: 'Sports & Outdoors',
    rating: 5,
    sentiment: 1,
    rawText: 'Keeps ice water cold for over 24 hours even in summer heat. Zero leaks in my backpack.',
  },
  {
    id: 'AMZ-009',
    productTitle: 'Breville Barista Espresso Machine',
    category: 'Home & Kitchen',
    rating: 5,
    sentiment: 1,
    rawText: 'Makes rich cafe quality espresso every morning. Steam wand froths milk wonderfully and setup was straightforward.',
  },
  {
    id: 'AMZ-010',
    productTitle: 'Samsung 1TB NVMe Internal SSD',
    category: 'Electronics',
    rating: 5,
    sentiment: 1,
    rawText: 'Blazing fast read and write speeds! Boot time dropped to 8 seconds. Check specs at https://example.com/ssd',
  },
  {
    id: 'AMZ-011',
    productTitle: 'CeraVe Daily Moisturizing Lotion',
    category: 'Beauty',
    rating: 5,
    sentiment: 1,
    rawText: 'Gentle on sensitive skin, absorbs quickly without greasy residue. Dermatologist recommended and very affordable.',
  },
  {
    id: 'AMZ-012',
    productTitle: 'Kindle Paperwhite 16GB E-Reader',
    category: 'Electronics',
    rating: 5,
    sentiment: 1,
    rawText: 'Glare-free screen reads just like real paper in direct sunlight. Weeks of battery on one charge!',
  },
  {
    id: 'AMZ-013',
    productTitle: 'Instant Pot Duo 6-Quart Pressure Cooker',
    category: 'Home & Kitchen',
    rating: 5,
    sentiment: 1,
    rawText: 'Saves so much time on weeknight dinners.<br />Stews come out tender and flavorful in under 40 minutes.',
  },
  {
    id: 'AMZ-014',
    productTitle: 'Bose QuietComfort Noise Cancelling Earbuds',
    category: 'Electronics',
    rating: 4,
    sentiment: 1,
    rawText: 'Active noise cancellation blocks out airplane engine hum remarkably well. Comfortable fit for long flights.',
  },
  {
    id: 'AMZ-015',
    productTitle: 'Victorinox Fibrox Chef Knife 8-Inch',
    category: 'Home & Kitchen',
    rating: 5,
    sentiment: 1,
    rawText: 'Razor sharp out of the box and perfectly balanced. Slices tomatoes cleanly without squishing.',
  },
  {
    id: 'AMZ-016',
    productTitle: 'Nike Everyday Cushioned Crew Socks',
    category: 'Apparel',
    rating: 5,
    sentiment: 1,
    rawText: 'Soft breathable cotton with great arch support. Great value pack for gym workouts.',
  },
  {
    id: 'AMZ-017',
    productTitle: 'TP-Link WiFi 6 Dual Band Router',
    category: 'Electronics',
    rating: 5,
    sentiment: 1,
    rawText: 'Eliminated dead zones upstairs immediately! Strong reliable signal and easy mobile app setup.',
  },
  {
    id: 'AMZ-018',
    productTitle: 'Zojirushi Stainless Travel Mug',
    category: 'Home & Kitchen',
    rating: 5,
    sentiment: 1,
    rawText: 'Coffee stays piping hot for six hours straight. Locking lid never spills a drop.',
  },
  {
    id: 'AMZ-019',
    productTitle: 'Designing Data-Intensive Applications Book',
    category: 'Books',
    rating: 5,
    sentiment: 1,
    rawText: 'Brilliant deep dive into distributed systems. Well structured chapters and timeless engineering lessons.',
  },
  {
    id: 'AMZ-020',
    productTitle: 'Anker 65W GaN USB-C Fast Charger',
    category: 'Electronics',
    rating: 5,
    sentiment: 1,
    rawText: 'Compact enough for pocket travel and charges my laptop and phone simultaneously without overheating.',
  },
  {
    id: 'AMZ-021',
    productTitle: 'ThermoPro Digital Meat Thermometer',
    category: 'Home & Kitchen',
    rating: 4,
    sentiment: 1,
    rawText: 'Instant accurate readings in 3 seconds. Backlit display is easy to read when grilling at night.',
  },
  {
    id: 'AMZ-022',
    productTitle: 'Levi Strauss Classic Fit Denim Jeans',
    category: 'Apparel',
    rating: 5,
    sentiment: 1,
    rawText: 'Comfortable stretch denim that looks sharp and fits accurately around the waist and length.',
  },
  {
    id: 'AMZ-023',
    productTitle: 'Keychron Mechanical Keyboard Wireless',
    category: 'Electronics',
    rating: 5,
    sentiment: 1,
    rawText: 'Tactile switches feel amazing for coding all day.<br />Solid aluminum frame and reliable Bluetooth switching.',
  },
  {
    id: 'AMZ-024',
    productTitle: 'Neutrogena Hydro Boost Gel Cream',
    category: 'Beauty',
    rating: 5,
    sentiment: 1,
    rawText: 'Refreshing lightweight texture leaves skin hydrated and smooth. No harsh fragrance at all.',
  },
  {
    id: 'AMZ-025',
    productTitle: 'Pyrex Glass Meal Prep Containers Set',
    category: 'Home & Kitchen',
    rating: 5,
    sentiment: 1,
    rawText: 'Thick borosilicate glass does not stain with tomato sauce and lids snap tightly.',
  },
  {
    id: 'AMZ-026',
    productTitle: 'SanDisk Extreme 128GB MicroSD Card',
    category: 'Electronics',
    rating: 5,
    sentiment: 1,
    rawText: 'Fast transfer speeds for 4K camera video. Reliable storage at a very reasonable price.',
  },
  {
    id: 'AMZ-027',
    productTitle: 'Atomic Habits Hardcover Book',
    category: 'Books',
    rating: 5,
    sentiment: 1,
    rawText: 'Actionable advice backed by clear examples. Easy to read and genuinely helpful daily framework.',
  },
  {
    id: 'AMZ-028',
    productTitle: 'Ninja Professional Blender 1000W',
    category: 'Home & Kitchen',
    rating: 5,
    sentiment: 1,
    rawText: 'Crushes ice and frozen fruit into silky smoothies in seconds! Easy to disassemble and rinse clean.',
  },
  {
    id: 'AMZ-029',
    productTitle: 'Samsonite Carry-On Hardside Spinner',
    category: 'Travel',
    rating: 4,
    sentiment: 1,
    rawText: 'Smooth quiet spinner wheels glide across airport floors. Lightweight shell survived rough baggage handling.',
  },
  {
    id: 'AMZ-030',
    productTitle: 'Roku Streaming Stick 4K',
    category: 'Electronics',
    rating: 5,
    sentiment: 1,
    rawText: 'Snappy responsive interface and crisp 4K HDR picture. Setup took less than five minutes.',
  },
  {
    id: 'AMZ-031',
    productTitle: 'Rubbermaid Brilliance Food Storage Set',
    category: 'Home & Kitchen',
    rating: 5,
    sentiment: 1,
    rawText: 'Crystal clear containers look tidy in the pantry and seal airtight so crackers stay crunchy.',
  },
  {
    id: 'AMZ-032',
    productTitle: 'Columbia Waterproof Rain Jacket',
    category: 'Apparel',
    rating: 5,
    sentiment: 1,
    rawText: 'Kept me completely dry during heavy downpour! Breathable mesh lining prevents clamminess.',
  },
  {
    id: 'AMZ-033',
    productTitle: 'Philips Sonicare Electric Toothbrush',
    category: 'Beauty',
    rating: 5,
    sentiment: 1,
    rawText: 'Teeth feel dentist-clean every day. Battery lasts three weeks and timer quadrant alerts are super useful.',
  },
  {
    id: 'AMZ-034',
    productTitle: 'Dell UltraSharp 27-Inch IPS Monitor',
    category: 'Electronics',
    rating: 5,
    sentiment: 1,
    rawText: 'Gorgeous color accuracy and sharp text clarity.<br />USB-C single cable charging keeps my desk super clean.',
  },
  {
    id: 'AMZ-035',
    productTitle: 'Cuisinart Stainless Steel Cookware Set',
    category: 'Home & Kitchen',
    rating: 4,
    sentiment: 1,
    rawText: 'Even heat distribution with zero warping. Handles stay cool on the stovetop.',
  },
  {
    id: 'AMZ-036',
    productTitle: 'Python Crash Course (3rd Edition)',
    category: 'Books',
    rating: 5,
    sentiment: 1,
    rawText: 'Fantastic beginner-friendly progression with fun projects. Well written and easy to follow.',
  },
  {
    id: 'AMZ-037',
    productTitle: 'Apple AirTag 4 Pack Tracker',
    category: 'Electronics',
    rating: 5,
    sentiment: 1,
    rawText: 'Precision finding saved my lost luggage at the airport! Instant setup and accurate tracking.',
  },
  {
    id: 'AMZ-038',
    productTitle: 'Barkeepers Friend Cleanser Powder',
    category: 'Home & Kitchen',
    rating: 5,
    sentiment: 1,
    rawText: 'Polished burnt stains off stainless pans effortlessly! Made my cookware look brand new again.',
  },
  {
    id: 'AMZ-039',
    productTitle: 'Under Armour Tech Short Sleeve Tee',
    category: 'Apparel',
    rating: 4,
    sentiment: 1,
    rawText: 'Lightweight moisture-wicking fabric dries rapidly after running. Comfortable loose athletic fit.',
  },
  {
    id: 'AMZ-040',
    productTitle: 'Blue Yeti USB Studio Microphone',
    category: 'Electronics',
    rating: 5,
    sentiment: 1,
    rawText: 'Rich warm vocal quality for podcasts and video calls. Solid weighted stand and plug-and-play simplicity.',
  },
  {
    id: 'AMZ-041',
    productTitle: 'AeroPress Original Coffee Maker',
    category: 'Home & Kitchen',
    rating: 5,
    sentiment: 1,
    rawText: 'Brews smooth low-acidity coffee in two minutes. Cleanup takes ten seconds and great for travel.',
  },
  {
    id: 'AMZ-042',
    productTitle: 'Kasa Smart Wi-Fi Plug Mini 4-Pack',
    category: 'Electronics',
    rating: 5,
    sentiment: 1,
    rawText: 'Reliable scheduling and works seamlessly with voice assistants. Compact design does not block adjacent outlets.',
  },
  {
    id: 'AMZ-043',
    productTitle: 'Burt Bees Lip Balm Multipack',
    category: 'Beauty',
    rating: 5,
    sentiment: 1,
    rawText: 'Natural peppermint tingle feels soothing and keeps lips moisturized all winter.',
  },
  {
    id: 'AMZ-044',
    productTitle: 'All-Clad Digital Kitchen Scale',
    category: 'Home & Kitchen',
    rating: 5,
    sentiment: 1,
    rawText: 'Precise gram measurements make baking bread consistent every time. Sleek stainless platform wipes clean.',
  },
  {
    id: 'AMZ-045',
    productTitle: 'Sabrent 4-Port USB 3.0 Hub',
    category: 'Electronics',
    rating: 4,
    sentiment: 1,
    rawText: 'Individual power switches with crisp LEDs are very handy. Fast data transfers and durable cord.',
  },
  {
    id: 'AMZ-046',
    productTitle: 'Clean Code Software Craftsmanship Book',
    category: 'Books',
    rating: 5,
    sentiment: 1,
    rawText: 'Essential reading for writing maintainable modular software. Thought-provoking principles.',
  },
  {
    id: 'AMZ-047',
    productTitle: 'Moleskine Classic Hardcover Notebook',
    category: 'Office',
    rating: 5,
    sentiment: 1,
    rawText: 'Thick cream paper handles fountain pen ink cleanly with minimal bleed-through. Sturdy binding.',
  },
  {
    id: 'AMZ-048',
    productTitle: 'Belkin Surge Protector Power Strip',
    category: 'Electronics',
    rating: 5,
    sentiment: 1,
    rawText: 'Heavy duty braided cord and well-spaced outlets fit bulky adapters nicely. Solid build quality.',
  },
  {
    id: 'AMZ-049',
    productTitle: 'Microfiber Bath Towel 4-Piece Set',
    category: 'Home & Kitchen',
    rating: 5,
    sentiment: 1,
    rawText: 'Plush soft texture and super absorbent! Stayed fluffy even after ten laundry cycles.',
  },
  {
    id: 'AMZ-050',
    productTitle: 'Patagonia Fleece Pullover',
    category: 'Apparel',
    rating: 5,
    sentiment: 1,
    rawText: 'Cozy warmth without bulk. High collar blocks wind nicely and stitching feels rock solid.',
  },
  {
    id: 'AMZ-051',
    productTitle: 'La Roche-Posay Anthelios Sunscreen',
    category: 'Beauty',
    rating: 5,
    sentiment: 1,
    rawText: 'Zero white cast and feels weightless under daily moisturizer. Never irritates eyes.',
  },
  {
    id: 'AMZ-052',
    productTitle: 'Tile Mate Bluetooth Key Finder',
    category: 'Electronics',
    rating: 4,
    sentiment: 1,
    rawText: 'Loud ringtone helped me locate my keys tucked inside the couch cushions immediately!',
  },
  {
    id: 'AMZ-053',
    productTitle: 'Staub Ceramic Baking Dish Set',
    category: 'Home & Kitchen',
    rating: 5,
    sentiment: 1,
    rawText: 'Beautiful enamel finish transitions straight from oven to dining table. Cleans effortlessly.',
  },
  {
    id: 'AMZ-054',
    productTitle: 'Wera Kraftform Screwdriver Set',
    category: 'Tools',
    rating: 5,
    sentiment: 1,
    rawText: 'Laser-etched tips grip screw heads tightly without stripping! Ergonomic handles give awesome torque.',
  },
  {
    id: 'AMZ-055',
    productTitle: 'JBL Tune Wireless On-Ear Headphones',
    category: 'Electronics',
    rating: 4,
    sentiment: 1,
    rawText: 'Impressive battery endurance and clear crisp mids for daily commuting. Folds flat easily.',
  },
  {
    id: 'AMZ-056',
    productTitle: 'Simplehuman Touch-Free Soap Dispenser',
    category: 'Home & Kitchen',
    rating: 5,
    sentiment: 1,
    rawText: 'Responsive sensor dispenses exact amount with zero drips. Rechargeable battery lasts months.',
  },
  {
    id: 'AMZ-057',
    productTitle: 'Darn Tough Merino Wool Hiking Socks',
    category: 'Apparel',
    rating: 5,
    sentiment: 1,
    rawText: 'Zero blisters on a 15-mile mountain hike! Cushioning and odor resistance are unmatched.',
  },
  {
    id: 'AMZ-058',
    productTitle: 'Eufy Security Indoor 2K Camera',
    category: 'Electronics',
    rating: 5,
    sentiment: 1,
    rawText: 'Sharp night vision and instant motion alerts with local SD card storage and no monthly fees.',
  },
  {
    id: 'AMZ-059',
    productTitle: 'Hario V60 Ceramic Coffee Dripper',
    category: 'Home & Kitchen',
    rating: 5,
    sentiment: 1,
    rawText: 'Produces clean aromatic pour-over coffee every morning. Heavy ceramic retains heat nicely.',
  },
  {
    id: 'AMZ-060',
    productTitle: 'Deep Work Focused Success Book',
    category: 'Books',
    rating: 5,
    sentiment: 1,
    rawText: 'Practical strategies for eliminating distractions and producing better work. Very engaging read.',
  },

  // --- NEGATIVE REVIEWS (60) ---
  {
    id: 'AMZ-061',
    productTitle: 'Generic USB-C Fast Charging Cable 3-Pack',
    category: 'Electronics',
    rating: 1,
    sentiment: 0,
    rawText: 'Stopped charging completely after two weeks!<br />Connector wiggles loosely and gets alarmingly hot. Total waste of money.',
  },
  {
    id: 'AMZ-062',
    productTitle: 'Nonstick Ceramic Frying Pan 12-Inch',
    category: 'Home & Kitchen',
    rating: 1,
    sentiment: 0,
    rawText: 'Everything sticks badly after just four uses! Coating started flaking off into our food. Do not buy.',
  },
  {
    id: 'AMZ-063',
    productTitle: 'Budget Wireless Earbuds TWS',
    category: 'Electronics',
    rating: 2,
    sentiment: 0,
    rawText: 'Constant Bluetooth cutouts every few minutes and terrible tinny audio quality. Left earbud refuses to pair.',
  },
  {
    id: 'AMZ-064',
    productTitle: 'Slim Waterproof Laptop Backpack',
    category: 'Travel',
    rating: 1,
    sentiment: 0,
    rawText: 'Main zipper broke on the very first trip! Cheap thin plastic stitching ripped near the shoulder strap.',
  },
  {
    id: 'AMZ-065',
    productTitle: 'Electric Handheld Milk Frother',
    category: 'Home & Kitchen',
    rating: 2,
    sentiment: 0,
    rawText: 'Motor is way too weak to froth milk and vibrates violently. Battery cover falls off constantly.',
  },
  {
    id: 'AMZ-066',
    productTitle: 'Quick-Dry Running T-Shirt',
    category: 'Apparel',
    rating: 2,
    sentiment: 0,
    rawText: 'Sizing runs way too small and synthetic fabric feels scratchy and traps odor. Returning immediately.',
  },
  {
    id: 'AMZ-067',
    productTitle: 'Portable Mini Desk Fan USB',
    category: 'Electronics',
    rating: 1,
    sentiment: 0,
    rawText: 'Loud rattling bearing noise drives me crazy.<br />Barely moves any air and died within ten days.',
  },
  {
    id: 'AMZ-068',
    productTitle: 'Stainless Garlic Press Crusher',
    category: 'Home & Kitchen',
    rating: 1,
    sentiment: 0,
    rawText: 'Handle bent completely in half on the first clove! Flimsy metal construction and awful design.',
  },
  {
    id: 'AMZ-069',
    productTitle: 'Intro to Quantum Computing Pamphlet',
    category: 'Books',
    rating: 2,
    sentiment: 0,
    rawText: 'Full of typos, broken equations, and shallow filler text. Feels like a poorly printed cash grab.',
  },
  {
    id: 'AMZ-070',
    productTitle: 'Smart LED Strip Lights 16ft',
    category: 'Electronics',
    rating: 1,
    sentiment: 0,
    rawText: 'Adhesive backing peeled off the wall overnight and half the LEDs turned dim pink. App crashes constantly.',
  },
  {
    id: 'AMZ-071',
    productTitle: 'Vitamin C Brightening Face Serum',
    category: 'Beauty',
    rating: 1,
    sentiment: 0,
    rawText: 'Arrived oxidized dark brown with a foul metallic smell! Caused redness and irritation on my cheeks.',
  },
  {
    id: 'AMZ-072',
    productTitle: 'Wireless Optical Travel Mouse',
    category: 'Electronics',
    rating: 2,
    sentiment: 0,
    rawText: 'Cursor jumps erratically across the screen and scroll wheel squeaks loudly. Cheap hollow plastic feel.',
  },
  {
    id: 'AMZ-073',
    productTitle: 'Leakproof Bento Lunch Box',
    category: 'Home & Kitchen',
    rating: 1,
    sentiment: 0,
    rawText: 'Not leakproof at all! Dressing spilled all over my work bag because the latches are flimsy.',
  },
  {
    id: 'AMZ-074',
    productTitle: 'Tempered Glass Screen Protector 3-Pack',
    category: 'Electronics',
    rating: 2,
    sentiment: 0,
    rawText: 'Leaves ugly halo air bubbles around all edges and cracked from a tiny bump. Poor adhesive.',
  },
  {
    id: 'AMZ-075',
    productTitle: 'Memory Foam Cervical Bed Pillow',
    category: 'Home & Kitchen',
    rating: 1,
    sentiment: 0,
    rawText: 'Strong chemical odor lingered for two weeks and foam flattened completely like a pancake. Gave me neck pain.',
  },
  {
    id: 'AMZ-076',
    productTitle: 'Heavy Duty Garden Hose 50ft',
    category: 'Tools',
    rating: 1,
    sentiment: 0,
    rawText: 'Kinks nonstop and burst a hole near the brass fitting after one week! Extremely disappointing quality.',
  },
  {
    id: 'AMZ-077',
    productTitle: 'Bluetooth Car FM Transmitter',
    category: 'Electronics',
    rating: 2,
    sentiment: 0,
    rawText: 'Heavy static hiss makes music unlistenable and microphone picks up nothing during calls.',
  },
  {
    id: 'AMZ-078',
    productTitle: 'Automatic Coffee Burr Grinder',
    category: 'Home & Kitchen',
    rating: 1,
    sentiment: 0,
    rawText: 'Grinds unevenly with giant boulders and fine dust. Jammed completely after two weeks and customer support never replied.',
  },
  {
    id: 'AMZ-079',
    productTitle: 'Men Faux Leather Dress Belt',
    category: 'Apparel',
    rating: 1,
    sentiment: 0,
    rawText: 'Fake leather started peeling and cracking after wearing it three times! Looks super cheap.',
  },
  {
    id: 'AMZ-080',
    productTitle: '1080p HD Webcam with Ring Light',
    category: 'Electronics',
    rating: 2,
    sentiment: 0,
    rawText: 'Blurry washed-out video even in bright daylight. Auto-focus hunts back and forth endlessly.',
  },
  {
    id: 'AMZ-081',
    productTitle: 'Silicone Baking Mat Set',
    category: 'Home & Kitchen',
    rating: 2,
    sentiment: 0,
    rawText: 'Retains soapy dishwasher taste and turns cookies soggy on the bottom. Stained badly right away.',
  },
  {
    id: 'AMZ-082',
    productTitle: 'Cordless Handheld Vacuum Cleaner',
    category: 'Home & Kitchen',
    rating: 1,
    sentiment: 0,
    rawText: 'Zero suction power! Cannot even pick up dry crumbs and battery dies in under six minutes.',
  },
  {
    id: 'AMZ-083',
    productTitle: 'Magnetic Phone Car Mount Vent Clip',
    category: 'Electronics',
    rating: 1,
    sentiment: 0,
    rawText: 'Magnet is way too weak and phone falls off every time I hit a small bump. Vent clip snapped.',
  },
  {
    id: 'AMZ-084',
    productTitle: 'Hydrating Hair Mask Conditioner',
    category: 'Beauty',
    rating: 2,
    sentiment: 0,
    rawText: 'Left my hair feeling heavy, waxy, and tangled. Overpowering artificial perfume smell.',
  },
  {
    id: 'AMZ-085',
    productTitle: 'Digital Alarm Clock LED Display',
    category: 'Electronics',
    rating: 1,
    sentiment: 0,
    rawText: 'Screen is blindingly bright at night even on dimmest setting and alarm failed to ring twice!',
  },
  {
    id: 'AMZ-086',
    productTitle: 'Stainless Steel Can Opener',
    category: 'Home & Kitchen',
    rating: 1,
    sentiment: 0,
    rawText: 'Gear slips constantly and refuses to cut open standard soup cans. Total junk, straight in the trash.',
  },
  {
    id: 'AMZ-087',
    productTitle: 'Exam Prep Study Guide Workbook',
    category: 'Books',
    rating: 1,
    sentiment: 0,
    rawText: 'Answer key has dozens of wrong answers! Outdated material and terrible confusing explanations.',
  },
  {
    id: 'AMZ-088',
    productTitle: '30000mAh Solar Power Bank',
    category: 'Electronics',
    rating: 1,
    sentiment: 0,
    rawText: 'False capacity advertising—barely charges one phone once! Solar panel is completely useless.',
  },
  {
    id: 'AMZ-089',
    productTitle: 'Stretch Chino Casual Pants',
    category: 'Apparel',
    rating: 2,
    sentiment: 0,
    rawText: 'Shrank two inches in length after cold wash and seams came unraveled around the pockets.',
  },
  {
    id: 'AMZ-090',
    productTitle: 'Ultrasonic Cool Mist Humidifier',
    category: 'Home & Kitchen',
    rating: 1,
    sentiment: 0,
    rawText: 'Leaked water all over my hardwood nightstand and ruined the finish. Impossible to clean mold inside tank.',
  },
  {
    id: 'AMZ-091',
    productTitle: 'HDMI to DisplayPort Adapter Cable',
    category: 'Electronics',
    rating: 1,
    sentiment: 0,
    rawText: 'Screen flickers black every few seconds at 60Hz and completely dead on second monitor. Defective junk.',
  },
  {
    id: 'AMZ-092',
    productTitle: 'Insulated Stainless Beer Growler',
    category: 'Home & Kitchen',
    rating: 2,
    sentiment: 0,
    rawText: 'Cap gasket leaks carbonation overnight and outside sweats condensation immediately.',
  },
  {
    id: 'AMZ-093',
    productTitle: 'Gel Ink Pens Fine Point 12-Pack',
    category: 'Office',
    rating: 2,
    sentiment: 0,
    rawText: 'Half the pens arrived dried out and the rest skip constantly while writing.',
  },
  {
    id: 'AMZ-094',
    productTitle: 'Electric Precision Screwdriver Kit',
    category: 'Tools',
    rating: 1,
    sentiment: 0,
    rawText: 'Stalls on the tiniest laptop screw and soft bits stripped immediately. Weak torque and cheap battery.',
  },
  {
    id: 'AMZ-095',
    productTitle: 'Anti-Aging Retinol Night Cream',
    category: 'Beauty',
    rating: 2,
    sentiment: 0,
    rawText: 'Pump bottle stopped dispensing after a week and formula pilled up badly on my skin.',
  },
  {
    id: 'AMZ-096',
    productTitle: 'Gaming RGB Wired Headset',
    category: 'Electronics',
    rating: 1,
    sentiment: 0,
    rawText: 'Ear cups are stiff and painful after 20 minutes. Microphone buzzes constantly for teammates.',
  },
  {
    id: 'AMZ-097',
    productTitle: 'Bamboo Kitchen Utensil Set',
    category: 'Home & Kitchen',
    rating: 2,
    sentiment: 0,
    rawText: 'Rough splintery wood surface even after oiling and spoon cracked down the middle.',
  },
  {
    id: 'AMZ-098',
    productTitle: 'Polarized Sports Sunglasses',
    category: 'Apparel',
    rating: 1,
    sentiment: 0,
    rawText: 'Not polarized at all and lens popped out of the brittle plastic frame on day one.',
  },
  {
    id: 'AMZ-099',
    productTitle: 'Wi-Fi Range Extender Plug-In',
    category: 'Electronics',
    rating: 1,
    sentiment: 0,
    rawText: 'Drops internet connection hourly and cuts bandwidth speeds by 80 percent! Worse than useless.',
  },
  {
    id: 'AMZ-100',
    productTitle: 'Collapsible Laundry Hamper Basket',
    category: 'Home & Kitchen',
    rating: 2,
    sentiment: 0,
    rawText: 'Wire frame poked straight through the thin mesh fabric and refuses to stand upright.',
  },
  {
    id: 'AMZ-101',
    productTitle: 'Portable SSD Enclosure USB 3.1',
    category: 'Electronics',
    rating: 1,
    sentiment: 0,
    rawText: 'Randomly disconnects mid-transfer and corrupted my backup drive! Overheats severely.',
  },
  {
    id: 'AMZ-102',
    productTitle: 'Cold Brew Glass Pitcher Maker',
    category: 'Home & Kitchen',
    rating: 2,
    sentiment: 0,
    rawText: 'Paper-thin glass shattered when rinsing with warm tap water. Filter mesh lets grounds escape.',
  },
  {
    id: 'AMZ-103',
    productTitle: 'Practical SQL Cookbook Guide',
    category: 'Books',
    rating: 2,
    sentiment: 0,
    rawText: 'Code listings have syntax errors and screenshots are unreadable tiny grayscale smudges.',
  },
  {
    id: 'AMZ-104',
    productTitle: 'Automatic Pet Water Fountain',
    category: 'Home & Kitchen',
    rating: 1,
    sentiment: 0,
    rawText: 'Pump died completely after three weeks and replacement filters are ridiculously overpriced.',
  },
  {
    id: 'AMZ-105',
    productTitle: 'Winter Touch Screen Knit Gloves',
    category: 'Apparel',
    rating: 1,
    sentiment: 0,
    rawText: 'Touchscreen fingertips do not register taps at all and fingers freeze below 40 degrees.',
  },
  {
    id: 'AMZ-106',
    productTitle: 'Matte Liquid Lipstick Longwear',
    category: 'Beauty',
    rating: 2,
    sentiment: 0,
    rawText: 'Dries into flaky crumbs within an hour and smudges everywhere. Color looks nothing like photos.',
  },
  {
    id: 'AMZ-107',
    productTitle: 'Mini Projector Home Cinema',
    category: 'Electronics',
    rating: 1,
    sentiment: 0,
    rawText: 'Dim blurry image even in pitch dark room and fan sounds like a hair dryer. Complete ripoff.',
  },
  {
    id: 'AMZ-108',
    productTitle: 'Adjustable Laptop Riser Stand',
    category: 'Office',
    rating: 2,
    sentiment: 0,
    rawText: 'Wobbles horribly whenever you type and hinges slowly sag downward under normal laptop weight.',
  },
  {
    id: 'AMZ-109',
    productTitle: 'Stainless Steel Salad Spinner',
    category: 'Home & Kitchen',
    rating: 1,
    sentiment: 0,
    rawText: 'Plastic gear teeth stripped on the second spin! Lid will not lock onto the bowl.',
  },
  {
    id: 'AMZ-110',
    productTitle: 'Lightning to 3.5mm Audio Dongle',
    category: 'Electronics',
    rating: 1,
    sentiment: 0,
    rawText: 'Accessory not supported error pops up every thirty seconds. Cheap knockoff cable broke right away.',
  },
  {
    id: 'AMZ-111',
    productTitle: 'Foldable Camping Chair Ultralight',
    category: 'Sports & Outdoors',
    rating: 1,
    sentiment: 0,
    rawText: 'Aluminum leg snapped cleanly while sitting down on flat grass! Dangerous poor quality.',
  },
  {
    id: 'AMZ-112',
    productTitle: 'Electric Kettle Glass 1.7L',
    category: 'Home & Kitchen',
    rating: 2,
    sentiment: 0,
    rawText: 'Auto shut-off switch failed and boiled dry; plastic lid smells strongly of melted chemicals.',
  },
  {
    id: 'AMZ-113',
    productTitle: 'Ergonomic Vertical Wireless Mouse',
    category: 'Electronics',
    rating: 2,
    sentiment: 0,
    rawText: 'Left click started double-clicking accidentally after a month. Awkward slippery plastic grip.',
  },
  {
    id: 'AMZ-114',
    productTitle: 'Organic Cotton Bed Sheet Set',
    category: 'Home & Kitchen',
    rating: 2,
    sentiment: 0,
    rawText: 'Scratchy coarse weave and pilled heavily after one wash. Fitted corners pop off mattress.',
  },
  {
    id: 'AMZ-115',
    productTitle: 'Fast Wireless Charging Pad 15W',
    category: 'Electronics',
    rating: 1,
    sentiment: 0,
    rawText: 'Charges painfully slowly and overheats my phone until thermal warning shuts it down.',
  },
  {
    id: 'AMZ-116',
    productTitle: 'Waterproof Hiking Boots Men',
    category: 'Apparel',
    rating: 1,
    sentiment: 0,
    rawText: 'Sole separated from the boot during first wet trail hike! Socks soaked within ten minutes.',
  },
  {
    id: 'AMZ-117',
    productTitle: 'Charcoal Peel-Off Blackhead Mask',
    category: 'Beauty',
    rating: 1,
    sentiment: 0,
    rawText: 'Painful glue-like texture that burns skin and removes nothing. Terrible harsh ingredients.',
  },
  {
    id: 'AMZ-118',
    productTitle: 'Multi-Device Bluetooth Keyboard',
    category: 'Electronics',
    rating: 2,
    sentiment: 0,
    rawText: 'Spacebar sticks constantly and misses keystrokes when typing fast. Laggy wake-up delay.',
  },
  {
    id: 'AMZ-119',
    productTitle: 'Ceramic Pour-Over Coffee Carafe',
    category: 'Home & Kitchen',
    rating: 2,
    sentiment: 0,
    rawText: 'Spout drips coffee down the side every time you pour and handle gets dangerously hot.',
  },
  {
    id: 'AMZ-120',
    productTitle: 'Machine Learning Math Workbook',
    category: 'Books',
    rating: 1,
    sentiment: 0,
    rawText: 'Missing pages in chapter four and poorly explained proofs. Not worth the price at all.',
  },
];

export function parseCsvReviews(csvContent: string): ReviewRecord[] {
  const lines = csvContent
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length < 2) {
    throw new Error('CSV must include a header row and at least one review row.');
  }

  const splitCsvLine = (line: string): string[] => {
    const result: string[] = [];
    let current = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        if (inQuotes && line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (ch === ',' && !inQuotes) {
        result.push(current.trim());
        current = '';
      } else {
        current += ch;
      }
    }
    result.push(current.trim());
    return result;
  };

  const headers = splitCsvLine(lines[0]).map((h) => h.toLowerCase());
  const textIdx = headers.findIndex((h) =>
    ['review', 'text', 'review_text', 'rawtext', 'content', 'comment', 'body'].includes(h)
  );
  const labelIdx = headers.findIndex((h) =>
    ['sentiment', 'label', 'target', 'polarity', 'class'].includes(h)
  );
  const ratingIdx = headers.findIndex((h) => ['rating', 'stars', 'score'].includes(h));
  const titleIdx = headers.findIndex((h) =>
    ['product', 'product_title', 'producttitle', 'title', 'name'].includes(h)
  );
  const categoryIdx = headers.findIndex((h) => ['category', 'department'].includes(h));

  if (textIdx === -1 || (labelIdx === -1 && ratingIdx === -1)) {
    throw new Error(
      'CSV requires a review text column ("review" or "text") and a label column ("sentiment", "label", or "rating").'
    );
  }

  const records: ReviewRecord[] = [];
  for (let i = 1; i < lines.length; i++) {
    const cols = splitCsvLine(lines[i]);
    const rawText = cols[textIdx];
    if (!rawText) continue;

    let sentiment: SentimentLabel = 1;
    let rating = 5;

    if (labelIdx !== -1) {
      const rawLabel = (cols[labelIdx] ?? '').toLowerCase();
      if (['0', 'neg', 'negative', 'bad', 'false'].includes(rawLabel)) {
        sentiment = 0;
        rating = 1;
      } else {
        sentiment = 1;
        rating = 5;
      }
    } else if (ratingIdx !== -1) {
      const parsedRating = Number(cols[ratingIdx]);
      if (Number.isFinite(parsedRating)) {
        rating = parsedRating;
        sentiment = parsedRating >= 4 ? 1 : 0;
      }
    }

    records.push({
      id: `CSV-${String(records.length + 1).padStart(3, '0')}`,
      productTitle: titleIdx !== -1 && cols[titleIdx] ? cols[titleIdx] : 'Uploaded Product',
      category: categoryIdx !== -1 && cols[categoryIdx] ? cols[categoryIdx] : 'Custom CSV',
      rating,
      rawText,
      sentiment,
    });
  }

  if (records.length < 10) {
    throw new Error('Please provide at least 10 valid review rows in the CSV file.');
  }

  return records;
}
