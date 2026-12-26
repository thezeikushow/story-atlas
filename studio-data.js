// Static catalogs & client personas for Atria Studio (Atlopedia, Kitchen, Atlobook, Salon, 3D Models).
const AtriaData = (() => {
  // --- Expanded Hairstyles (salon durations under 1 minute, each grants Bond!) ---
  const HAIR = [
    { id: 'pony',  name: 'Ponytail',     price: 0,   salonSec: 18, bond: 1 },
    { id: 'long',  name: 'Long Hair',    price: 80,  salonSec: 25, bond: 2 },
    { id: 'bob',   name: 'Short Bob',    price: 80,  salonSec: 22, bond: 2 },
    { id: 'twin',  name: 'Twin-Tails',   price: 110, salonSec: 30, bond: 2 },
    { id: 'hime',  name: 'Hime Cut',     price: 120, salonSec: 35, bond: 3 },
    { id: 'braid', name: 'Side Braid',   price: 110, salonSec: 32, bond: 2 },
    { id: 'bun',   name: 'Messy Bun',    price: 95,  salonSec: 20, bond: 2 },
    { id: 'wavy',  name: 'Wavy Layers',  price: 140, salonSec: 42, bond: 3 },
    { id: 'wolf',  name: 'Wolf Cut',     price: 150, salonSec: 48, bond: 4 }
  ];

  // --- 3D Modeling Catalog (Starter / Atlopedia Recipe / Client Bond Reward) ---
  const PRODUCTS = [
    { id: 'stand',      name: 'Ergonomic Phone Stand',   cat: 'Desk',      energy: 15, modelMin: 6,  printMin: 30,  base: 22,  diff: 0,  unlock: 'start',  desc: 'Tilted dock with charging slot.' },
    { id: 'cable',      name: 'Modular Cable Dock',      cat: 'Desk',      energy: 18, modelMin: 8,  printMin: 45,  base: 30,  diff: 4,  unlock: 'start',  desc: 'Snap-fit desk cord organizer.' },
    { id: 'grip',       name: 'Accessibility Grip Aid',  cat: 'Assistive', energy: 22, modelMin: 12, printMin: 75,  base: 48,  diff: 10, unlock: 'start',  desc: 'Ergonomic jar & utensil helper.' },
    { id: 'sensor',     name: 'IoT Sensor Enclosure',    cat: 'Tech',      energy: 25, modelMin: 15, printMin: 90,  base: 62,  diff: 14, unlock: 'shop',   recipePrice: 45,  desc: 'Weather-sealed electronics shell.' },
    { id: 'drone',      name: 'Micro Drone Frame',       cat: 'Hardware',  energy: 30, modelMin: 20, printMin: 150, base: 95,  diff: 20, unlock: 'shop',   recipePrice: 80,  desc: 'Lightweight quadcopter airframe.' },
    { id: 'prosthetic', name: 'Assistive Joint Bracket', cat: 'Assistive', energy: 35, modelMin: 25, printMin: 210, base: 130, diff: 26, unlock: 'shop',   recipePrice: 120, desc: 'High-strength adaptive hinge.' },
    { id: 'planter',    name: 'Self-Watering Planter',   cat: 'Home',      energy: 20, modelMin: 10, printMin: 60,  base: 42,  diff: 8,  unlock: 'shop',   recipePrice: 35,  desc: 'Dual-chamber desk herb pot.' },
    { id: 'keycap',     name: 'Artisan Keycap Set',      cat: 'Desk',      energy: 24, modelMin: 14, printMin: 80,  base: 58,  diff: 15, unlock: 'shop',   recipePrice: 60,  desc: 'Sculpted mechanical keycap trio.' },
    { id: 'lantern',    name: 'Lattice Desk Lamp',       cat: 'Home',      energy: 28, modelMin: 18, printMin: 120, base: 85,  diff: 18, unlock: 'shop',   recipePrice: 95,  desc: 'Geometric warm lampshade shell.' },
    { id: 'medcase',    name: 'Emergency Med Case',      cat: 'Assistive', energy: 28, modelMin: 16, printMin: 110, base: 110, diff: 22, unlock: 'client', clientId: 'hana',  desc: 'Sealed pocket clinic organizer.' },
    { id: 'gimbal',     name: 'Micro Drone Gimbal',      cat: 'Hardware',  energy: 34, modelMin: 22, printMin: 165, base: 145, diff: 25, unlock: 'client', clientId: 'sera',  desc: 'Two-axis FPV camera stabilizer.' },
    { id: 'gearbox',    name: 'Servo Gearbox',           cat: 'Hardware',  energy: 32, modelMin: 20, printMin: 140, base: 135, diff: 24, unlock: 'client', clientId: 'tama',  desc: 'Compact planetary torque housing.' }
  ];

  // --- Cookware (must be purchased 1 by 1 in Atlopedia!) ---
  const COOKWARE = [
    { id: 'panci',      name: 'Panci',      price: 18, desc: 'Deep pot for boiling, soups & braising.' },
    { id: 'wajan',      name: 'Wajan',      price: 20, desc: 'Flat frying wok for stir-frying & sautéing.' },
    { id: 'panggangan', name: 'Panggangan', price: 24, desc: 'Grill plate for searing & roasting.' },
    { id: 'oven',       name: 'Oven',       price: 42, desc: 'Cozy countertop oven for baking.' },
    { id: 'pisau',      name: 'Pisau',      price: 14, desc: 'Sharp chef knife for fresh prep & salads.' },
    { id: 'blender',    name: 'Blender',    price: 30, desc: 'Blender for drinks, smoothies & purees.' }
  ];

  // --- Cooking Ingredients (stored in Fridge!) ---
  const INGREDIENTS = [
    // Rempah-rempah (Spices)
    { id: 'cabai',        name: 'Cabai',        cat: 'spices', price: 2, desc: 'Spicy red chili.' },
    { id: 'bawang_merah', name: 'Bawang Merah', cat: 'spices', price: 2, desc: 'Fragrant shallot.' },
    { id: 'bawang_putih', name: 'Bawang Putih', cat: 'spices', price: 2, desc: 'Aromatic garlic.' },
    { id: 'jahe',         name: 'Jahe',         cat: 'spices', price: 3, desc: 'Warming fresh ginger.' },
    { id: 'kunyit',       name: 'Kunyit',       cat: 'spices', price: 3, desc: 'Golden turmeric root.' },
    { id: 'serai',        name: 'Serai',        cat: 'spices', price: 2, desc: 'Citrusy lemongrass.' },
    // Sayur-sayuran (Vegetables)
    { id: 'tomat',   name: 'Tomat',   cat: 'veg', price: 3, desc: 'Juicy red tomato.' },
    { id: 'wortel',  name: 'Wortel',  cat: 'veg', price: 3, desc: 'Crisp sweet carrot.' },
    { id: 'kentang', name: 'Kentang', cat: 'veg', price: 3, desc: 'Starchy potato.' },
    { id: 'bayam',   name: 'Bayam',   cat: 'veg', price: 3, desc: 'Fresh green spinach.' },
    { id: 'jamur',   name: 'Jamur',   cat: 'veg', price: 4, desc: 'Savory mushrooms.' },
    { id: 'kubis',   name: 'Kubis',   cat: 'veg', price: 3, desc: 'Crunchy cabbage.' },
    // Daging & Protein (Meat)
    { id: 'telur', name: 'Telur', cat: 'meat', price: 3, desc: 'Fresh farm egg.' },
    { id: 'ayam',  name: 'Ayam',  cat: 'meat', price: 7, desc: 'Tender chicken cut.' },
    { id: 'sapi',  name: 'Sapi',  cat: 'meat', price: 11, desc: 'Rich beef chuck.' },
    { id: 'ikan',  name: 'Ikan',  cat: 'meat', price: 8, desc: 'Fresh market fish.' },
    { id: 'udang', name: 'Udang', cat: 'meat', price: 10, desc: 'Sweet sea shrimp.' },
    { id: 'tahu',  name: 'Tahu',  cat: 'meat', price: 3, desc: 'Soft white tofu.' },
    // Extra Pantry Staples (Fruits/Carbs)
    { id: 'nasi',  name: 'Nasi',  cat: 'veg',  price: 3, desc: 'Steamed white rice.' },
    { id: 'buah',  name: 'Buah',  cat: 'veg',  price: 4, desc: 'Mixed fresh berries.' },
    { id: 'roti',  name: 'Roti',  cat: 'veg',  price: 3, desc: 'Thick bakery slice.' },
    { id: 'mie',   name: 'Mie',   cat: 'veg',  price: 3, desc: 'Springy egg noodles.' }
  ];

  // --- Seasonings / Bumbu (kept in Fridge; NOT consumed on burnt cook!) ---
  const SEASONINGS = [
    { id: 'garam',      name: 'Garam',       price: 3, desc: 'Pinch of sea salt.' },
    { id: 'gula',       name: 'Gula',        price: 3, desc: 'Sweet cane sugar.' },
    { id: 'kecap',      name: 'Kecap Manis', price: 5, desc: 'Thick sweet soy sauce.' },
    { id: 'merica',     name: 'Merica',      price: 4, desc: 'Ground white pepper.' },
    { id: 'msg',        name: 'MSG',         price: 4, desc: 'Savory umami boost.' },
    { id: 'saus_tiram', name: 'Saus Tiram',  price: 6, desc: 'Rich oyster sauce.' }
  ];

  // --- Cooking Recipes (all under 30s! Combos match tools + ingredients + optional seasonings) ---
  // Note: cannot be sold on Atlopedia Marketplace — eat for buff or gift to clients!
  const RECIPES = [
    {
      id: 'telur_dadar', name: 'Telur Dadar', cookSec: 8, energy: 24, bond: 2,
      tools: ['panggangan'], ing: ['telur'], seas: [],
      buff: { stat: 'energy', mult: 0.9 }, unlock: 'start',
      desc: 'Fluffy grilled omelette.'
    },
    {
      id: 'telur_balado', name: 'Telur Balado', cookSec: 16, energy: 40, bond: 3,
      tools: ['panci', 'panggangan'], ing: ['telur', 'cabai'], seas: [],
      buff: { stat: 'model', mult: 0.85 }, unlock: 'start',
      desc: 'Spicy chili-glazed boiled & seared egg.'
    },
    {
      id: 'sup_sayur', name: 'Sup Sayur', cookSec: 14, energy: 38, bond: 3,
      tools: ['panci'], ing: ['wortel', 'kentang', 'kubis'], seas: ['garam'],
      buff: { stat: 'energy', mult: 0.85 }, unlock: 'start',
      desc: 'Warm clear garden vegetable soup.'
    },
    {
      id: 'tumis_jamur', name: 'Tumis Jamur', cookSec: 12, energy: 34, bond: 2,
      tools: ['wajan'], ing: ['jamur', 'bawang_putih'], seas: ['saus_tiram'],
      buff: { stat: 'model', mult: 0.88 }, unlock: 'shop', recipePrice: 18,
      desc: 'Savory garlic oyster-sauce mushrooms.'
    },
    {
      id: 'ayam_panggang', name: 'Ayam Panggang', cookSec: 22, energy: 58, bond: 4,
      tools: ['panggangan'], ing: ['ayam', 'bawang_merah'], seas: ['kecap'],
      buff: { stat: 'print', mult: 0.85 }, unlock: 'shop', recipePrice: 26,
      desc: 'Caramelized sweet-soy grilled chicken.'
    },
    {
      id: 'salad_segar', name: 'Salad Segar', cookSec: 7, energy: 26, bond: 2,
      tools: ['pisau'], ing: ['tomat', 'wortel', 'bayam'], seas: [],
      buff: { stat: 'energy', mult: 0.88 }, unlock: 'shop', recipePrice: 15,
      desc: 'Crisp chopped fresh salad bowl.'
    },
    {
      id: 'smoothie_buah', name: 'Smoothie Buah', cookSec: 6, energy: 30, bond: 3,
      tools: ['blender'], ing: ['buah'], seas: ['gula'],
      buff: { stat: 'model', mult: 0.85 }, unlock: 'shop', recipePrice: 20,
      desc: 'Silky sweet chilled berry blend.'
    },
    {
      id: 'mie_goreng', name: 'Mie Goreng', cookSec: 15, energy: 48, bond: 3,
      tools: ['wajan'], ing: ['mie', 'telur', 'cabai'], seas: ['kecap', 'msg'],
      buff: { stat: 'all', mult: 0.88 }, unlock: 'shop', recipePrice: 22,
      desc: 'Smoky street-style fried noodles.'
    },
    {
      id: 'nasi_goreng', name: 'Nasi Goreng', cookSec: 14, energy: 46, bond: 3,
      tools: ['wajan'], ing: ['nasi', 'telur', 'bawang_merah'], seas: ['kecap', 'garam'],
      buff: { stat: 'energy', mult: 0.85 }, unlock: 'shop', recipePrice: 20,
      desc: 'Classic aromatic Indonesian fried rice.'
    },
    {
      id: 'roti_bakar', name: 'Roti Bakar', cookSec: 9, energy: 28, bond: 2,
      tools: ['oven'], ing: ['roti'], seas: ['gula'],
      buff: { stat: 'print', mult: 0.9 }, unlock: 'shop', recipePrice: 16,
      desc: 'Toasty golden sweet bakery toast.'
    },
    {
      id: 'kentang_panggang', name: 'Kentang Panggang', cookSec: 18, energy: 36, bond: 3,
      tools: ['oven', 'pisau'], ing: ['kentang', 'bawang_putih'], seas: ['garam', 'merica'],
      buff: { stat: 'print', mult: 0.86 }, unlock: 'shop', recipePrice: 24,
      desc: 'Crispy herbed baked potato wedges.'
    },
    {
      id: 'teh_jahe', name: 'Teh Jahe', cookSec: 10, energy: 22, bond: 3,
      tools: ['panci'], ing: ['jahe', 'serai'], seas: ['gula'],
      buff: { stat: 'energy', mult: 0.82 }, unlock: 'shop', recipePrice: 18,
      desc: 'Comforting warm ginger lemongrass brew.'
    },
    {
      id: 'udang_asam', name: 'Udang Asam', cookSec: 20, energy: 55, bond: 4,
      tools: ['wajan', 'pisau'], ing: ['udang', 'tomat', 'cabai'], seas: ['gula', 'garam'],
      buff: { stat: 'all', mult: 0.85 }, unlock: 'shop', recipePrice: 30,
      desc: 'Sweet-tangy glazed chili shrimp.'
    },
    {
      id: 'ikan_bakar', name: 'Ikan Bakar', cookSec: 24, energy: 60, bond: 4,
      tools: ['panggangan', 'pisau'], ing: ['ikan', 'kunyit', 'serai'], seas: ['kecap', 'garam'],
      buff: { stat: 'print', mult: 0.82 }, unlock: 'client', clientId: 'lita',
      desc: 'Turmeric & kecap grilled coastal fish.'
    },
    {
      id: 'soto_ayam', name: 'Soto Ayam', cookSec: 25, energy: 66, bond: 5,
      tools: ['panci', 'pisau'], ing: ['ayam', 'kunyit', 'serai', 'telur'], seas: ['garam', 'merica'],
      buff: { stat: 'energy', mult: 0.8 }, unlock: 'client', clientId: 'budi',
      desc: 'Golden fragrant Indonesian chicken soup.'
    },
    {
      id: 'rendang_sapi', name: 'Rendang Sapi', cookSec: 28, energy: 85, bond: 6,
      tools: ['panci', 'wajan'], ing: ['sapi', 'cabai', 'bawang_merah', 'serai', 'jahe'], seas: ['garam', 'gula'],
      buff: { stat: 'all', mult: 0.8 }, unlock: 'client', clientId: 'ardi',
      desc: 'Slow-simmered spicy caramelized beef.'
    },
    {
      id: 'burnt', name: 'Makanan Gosong', cookSec: 8, energy: 5, bond: -1,
      tools: [], ing: [], seas: [], buff: null, unlock: 'hidden',
      desc: 'Charcoal surprise... Oops! Try following a recipe.'
    }
  ];

  // --- 10 Distinct Atlobook Clients ---
  const CLIENTS = [
    {
      id: 'hana', name: 'Dr. Hana', job: 'Clinic Doctor', trait: 'Calm & Caring',
      favFood: 'sup_sayur', gift: { type: 'model', id: 'medcase', bondReq: 35, label: 'Emergency Med Case blueprint' },
      prefers: ['grip', 'medcase', 'stand', 'planter'],
      avatar: { hair: '#2e2630', skin: '#f5d8c6', shirt: '#eef3f7', acc: 'glasses', style: 'bun' },
      reasons: {
        grip: 'For an elderly patient who struggles with jar lids.',
        medcase: 'So our clinic team can keep field bandages neatly sealed.',
        stand: 'To hold patient reference notes during consultations.',
        planter: 'A little green herb pot makes the clinic desk feel calmer.'
      },
      chats: {
        low: ['Hello, hope your studio is running smoothly today.', 'Remember to wash your hands and drink water between prints.'],
        mid: ['Long shift at the clinic today! My mom used to make Sup Sayur whenever I looked tired.', 'How is Atria doing? Tell her not to skip meals!'],
        high: ['Always feels peaceful chatting with you between patients.', 'You are truly reliable. I saved my Emergency Med Case idea just for your studio!']
      },
      thanks: {
        low: 'Thank you, the package has arrived safely. The finish looks clean.',
        mid: 'Thank you! The package has arrived — my patients will love this.',
        high: 'Thank you so much, the package has arrived in perfect shape. I always trust your hands.'
      },
      foodThanks: {
        fav: 'Sup Sayur?! Oh, you remembered my favorite… this warmed my whole day.',
        other: 'How thoughtful of you to send a meal! Thank you so much.'
      }
    },
    {
      id: 'raka', name: 'Raka', job: 'Maker Lab Tech', trait: 'Energetic & Geeky',
      favFood: 'telur_balado', gift: null,
      prefers: ['cable', 'sensor', 'keycap', 'stand'],
      avatar: { hair: '#3b2c26', skin: '#e8c1a0', shirt: '#3a7d5c', acc: 'none', style: 'short' },
      reasons: {
        cable: 'So the cables on my soldering bench stop turning into noodles!',
        sensor: 'Testing a humidity sensor box for the greenhouse corner.',
        keycap: 'Custom keycaps make late-night coding ten times cooler!',
        stand: 'Need a sturdy phone dock for watching teardown tutorials.'
      },
      chats: {
        low: ['Yo! Cool printer setup you got there.', 'Ever accidentally printed spaghetti? Happens to me all the time.'],
        mid: ['Dude, my grandma used to fry Telur Balado every Sunday morning — instant nostalgia.', 'What filament are you digging lately? I am obsessed with PETG.'],
        high: ['Best maker partner in town! Wanna geek out over new CAD tolerances later?', 'Seriously, half my lab desk is your prints now. Respect!']
      },
      thanks: {
        low: 'Awesome, the package has arrived. Looks solid!',
        mid: 'Yoo thank you, the package has arrived! Fits like a glove!',
        high: 'LEGEND! The package has arrived and it is crisp as heck. Thank you!!'
      },
      foodThanks: {
        fav: 'NO WAY — TELUR BALADO?! Dude you are literally the GOAT!!',
        other: 'Sweet, free fuel for the maker bench! Thanks a ton!'
      }
    },
    {
      id: 'sera', name: 'Sera', job: 'Drone Club Captain', trait: 'Bold & Competitive',
      favFood: 'ayam_panggang', gift: { type: 'model', id: 'gimbal', bondReq: 40, label: 'Micro Drone Gimbal blueprint' },
      prefers: ['drone', 'gimbal', 'sensor', 'cable'],
      avatar: { hair: '#7d2f3f', skin: '#f2d0be', shirt: '#2b3447', acc: 'bandana', style: 'pony' },
      reasons: {
        drone: 'Need a lightweight frame before weekend FPV races!',
        gimbal: 'Keeping my aerial camera steady on sharp turns.',
        sensor: 'Housing for our wind-speed telemetry rig.',
        cable: 'Taming LiPo charger leads at the club hangar.'
      },
      chats: {
        low: ['Hey. Heard your print tolerances are decent.', 'Fast turnaround matters in racing season.'],
        mid: ['Crashed two quads today—still smiling! Grabbed Ayam Panggang after practice last week, so good.', 'Got any Carbon Fiber spools ready?'],
        high: ['Nobody builds cleaner frames than you. Here is to our next championship win!', 'I trust you with all my competition rigs now. Don’t get too cocky!']
      },
      thanks: {
        low: 'Package arrived. Weight is right on spec. Thanks.',
        mid: 'Got it — package has arrived! Ready to tear up the track.',
        high: 'Package has arrived, and it is insanely clean! Next trophy is half yours!'
      },
      foodThanks: {
        fav: 'Ayam Panggang! Seriously? Best post-flight meal ever. Thank you!',
        other: 'Ooh, club fuel! Appreciate it, maker.'
      }
    },
    {
      id: 'kurose', name: 'Kurose', job: 'Startup Founder', trait: 'Formal & Analytical',
      favFood: 'tumis_jamur', gift: null,
      prefers: ['stand', 'sensor', 'lantern', 'keycap'],
      avatar: { hair: '#1d2230', skin: '#f3d9c8', shirt: '#2f3542', acc: 'glasses', style: 'slick' },
      reasons: {
        stand: 'For executive video demos in our investor meeting room.',
        sensor: 'Prototype enclosure for our upcoming smart-office pilot.',
        lantern: 'Minimalist accent lighting for the lounge desk.',
        keycap: 'Branded mechanical desk display piece.'
      },
      chats: {
        low: ['Good day. I appreciate punctuality and clean tolerances.', 'Quality consistency is key for prototype partners.'],
        mid: ['Back when I started out, I ate Tumis Jamur almost nightly while pitching investors.', 'Your studio metrics look very promising.'],
        high: ['If we scale our hardware line, your studio is first on my vendor list.', 'Rare to find a partner this dependable. Thank you.']
      },
      thanks: {
        low: 'Thank you. The package has arrived as scheduled.',
        mid: 'The package has arrived. Very sharp finish, well done.',
        high: 'Thank you — the package has arrived and exceeded our QA review. Impressive work.'
      },
      foodThanks: {
        fav: 'Tumis Jamur… remarkably nostalgic. Thank you for the kind gesture.',
        other: 'A meal delivery? Thoughtful. Much appreciated.'
      }
    },
    {
      id: 'budi', name: 'Pak Budi', job: 'Repair Shop Owner', trait: 'Friendly & Nostalgic',
      favFood: 'telur_dadar', gift: { type: 'recipe', id: 'soto_ayam', bondReq: 35, label: 'Soto Ayam secret recipe' },
      prefers: ['grip', 'prosthetic', 'cable', 'stand'],
      avatar: { hair: '#737680', skin: '#d9b18f', shirt: '#8c6b4d', acc: 'glasses', style: 'short' },
      reasons: {
        grip: 'Helping my neighbor open medicine bottles comfortably.',
        prosthetic: 'Replacing a snapped hinge on an old workshop brace.',
        cable: 'Keeping my soldering station neat for once.',
        stand: 'Checking customer repair videos hands-free.'
      },
      chats: {
        low: ['Halo nak, nice to meet a young maker with good hands.', 'Take your time with measurements—measure twice, print once!'],
        mid: ['You remind me of my late wife making simple Telur Dadar on rainy mornings.', 'How is business today? Need any tips on fixing old motors?'],
        high: ['Come by the shop anytime for tea, nak. You are like family here.', 'I wrote down my old Soto Ayam recipe so you can try it in your kitchen!']
      },
      thanks: {
        low: 'Thank you, the package has arrived safely.',
        mid: 'Thank you nak, the package has arrived! Sturdy just like the old days.',
        high: 'Thank you kindly, the package has arrived right on time. You make this old man proud!'
      },
      foodThanks: {
        fav: 'Aduh, warm Telur Dadar! Just like home. Thank you so much, nak.',
        other: 'Wah, you sent food for me? Thank you, may your studio prosper!'
      }
    },
    {
      id: 'maya', name: 'Maya', job: 'Ergonomics Designer', trait: 'Thoughtful & Gentle',
      favFood: 'salad_segar', gift: null,
      prefers: ['grip', 'stand', 'planter', 'lantern'],
      avatar: { hair: '#5e3d35', skin: '#f5dac8', shirt: '#a8849e', acc: 'none', style: 'wavy' },
      reasons: {
        grip: 'Testing soft-curve handles for wrist comfort.',
        stand: 'Correcting neck angle during long tablet sketching sessions.',
        planter: 'Biophilic studio desk sample for a wellness client.',
        lantern: 'Soft diffused evening glow without eye strain.'
      },
      chats: {
        low: ['Hi there! Love the warm lighting in your studio.', 'Remember to relax your shoulders right now.'],
        mid: ['Fresh Salad Segar after morning yoga always resets my brain.', 'Good ergonomics should feel effortless, don’t you think?'],
        high: ['Talking with you always lowers my stress level.', 'I appreciate how gently and carefully you craft every order.']
      },
      thanks: {
        low: 'Thank you, the package has arrived safely.',
        mid: 'The package has arrived! Every curve feels super comfortable.',
        high: 'Thank you so much, the package has arrived — it feels genuinely made with care.'
      },
      foodThanks: {
        fav: 'Salad Segar! Crisp and colorful, just how I love it. Thank you!',
        other: 'That is so sweet of you. Thank you for the lovely meal!'
      }
    },
    {
      id: 'naru', name: 'Naru', job: 'Indie Game Artist', trait: 'Shy & Expressive',
      favFood: 'smoothie_buah', gift: null,
      prefers: ['keycap', 'lantern', 'planter', 'stand'],
      avatar: { hair: '#4a5580', skin: '#f7dfd0', shirt: '#6b7aa8', acc: 'headphones', style: 'bob' },
      reasons: {
        keycap: 'Sculpting shortcut keys for my pixel art tablet.',
        lantern: 'Warm mood lighting while drawing cozy night scenes.',
        planter: 'Tiny desk companion so I feel less lonely during crunches.',
        stand: 'Prop for keeping my color-palette references visible.'
      },
      chats: {
        low: ['H-hi… sorry if I message awkwardly.', 'Your 3D stuff looks really neat though!'],
        mid: ['When I hit art block, a cold Smoothie Buah always saves me.', 'Do you ever doodle late at night while prints run?'],
        high: ['Talking to you is way easier than talking to most people… thanks for always being kind.', 'I might sneak a tiny cameo of Atria into my next indie game!']
      },
      thanks: {
        low: 'Um, thank you… the package has arrived.',
        mid: 'Thank you!! The package has arrived and it looks SO cute on my desk!',
        high: 'It arrived!! Thank you so so much — my whole workspace feels magical now!'
      },
      foodThanks: {
        fav: 'Eep—Smoothie Buah!! My absolute favorite! Thank you!!',
        other: 'Oh… for me? Thank you, I will savor it while drawing!'
      }
    },
    {
      id: 'tama', name: 'Tama', job: 'Robotics Student', trait: 'Curious & Chaotic',
      favFood: 'mie_goreng', gift: { type: 'model', id: 'gearbox', bondReq: 35, label: 'Servo Gearbox blueprint' },
      prefers: ['drone', 'gearbox', 'sensor', 'cable'],
      avatar: { hair: '#2e2924', skin: '#e6bfa0', shirt: '#d98a4a', acc: 'none', style: 'messy' },
      reasons: {
        drone: 'My campus rover needs a backup mini scout frame!',
        gearbox: 'Testing high-torque servo gears before finals week.',
        sensor: 'My ultrasonic sensor fell off twice… needs a real shell.',
        cable: 'Professor roasted my tangled breadboard wires again.'
      },
      chats: {
        low: ['Hiii! Are you taking student rush orders?', 'I definitely did NOT melt my last bracket with a heat gun… maybe.'],
        mid: ['Mie Goreng at 2 AM during lab crunch hits DIFFERENT.', 'Whoa, teach me how you get layer lines so clean!'],
        high: ['You saved my semester twice now! Sharing my Servo Gearbox CAD with you!', 'Can I intern at Atria Studio someday? Only half joking!']
      },
      thanks: {
        low: 'Thanks! The package has arrived in one piece.',
        mid: 'WHOA thank you, the package has arrived! Straight to the lab!',
        high: 'SAVED MY DEMO!! The package has arrived and fits perfectly. You rock!!'
      },
      foodThanks: {
        fav: 'MIE GORENG?! OH MAN I WAS STARVING — THANK YOU!!',
        other: 'Free food for a broke student?! Bless you!!'
      }
    },
    {
      id: 'lita', name: 'Chef Lita', job: 'Bakery Owner', trait: 'Cheerful & Foodie',
      favFood: 'ikan_bakar', gift: { type: 'recipe', id: 'ikan_bakar', bondReq: 30, label: 'Ikan Bakar coastal recipe' },
      prefers: ['planter', 'stand', 'lantern', 'cable'],
      avatar: { hair: '#693c2e', skin: '#f2ccb4', shirt: '#d96b6b', acc: 'chefhat', style: 'pony' },
      reasons: {
        planter: 'Growing fresh basil & mint right by the bakery window!',
        stand: 'Holding tablet recipes while my hands are covered in flour.',
        lantern: 'Cute cozy glow for our weekend dessert counter.',
        cable: 'Tidying our café espresso corner power cords.'
      },
      chats: {
        low: ['Hello hello! Always happy to support a fellow craftsperson.', 'Smells like warm cinnamon in my bakery right now!'],
        mid: ['My dad taught me coastal Ikan Bakar years ago — best weekend dish ever.', 'Try adding a pinch of love and sea salt to everything you cook!'],
        high: ['Anytime you visit the bakery, pastries are on the house for you and Atria!', 'So glad we are friends — enjoy my family Ikan Bakar recipe!']
      },
      thanks: {
        low: 'Thank you! The package has arrived safely at the bakery.',
        mid: 'Yay, thank you — the package has arrived! Looks lovely on the counter!',
        high: 'Thank you darling, the package has arrived! Sending you virtual cinnamon rolls!'
      },
      foodThanks: {
        fav: 'Ikan Bakar?! Oh my heart — perfection! Thank you so much!',
        other: 'Mmm, homemade treats! You have wonderful taste — thank you!'
      }
    },
    {
      id: 'ardi', name: 'Capt. Ardi', job: 'Field Surveyor', trait: 'Stoic & Practical',
      favFood: 'rendang_sapi', gift: { type: 'recipe', id: 'rendang_sapi', bondReq: 45, label: 'Rendang Sapi heirloom recipe' },
      prefers: ['sensor', 'prosthetic', 'drone', 'medcase'],
      avatar: { hair: '#262930', skin: '#cca180', shirt: '#4f634c', acc: 'none', style: 'short' },
      reasons: {
        sensor: 'Needs rugged casing for dusty hilltop weather logging.',
        prosthetic: 'Reinforced bracket for our heavy tripod rig.',
        drone: 'Quick mapping flights over rough terrain.',
        medcase: 'Compact backup kit for trail surveys.'
      },
      chats: {
        low: ['Afternoon. Out on the ridge most days, signal is patchy.', 'Build things strong enough for rain and gravel.'],
        mid: ['Back home in Sumatra, Rendang Sapi always meant a long road trip ahead.', 'Good gear keeps everyone safe outdoors.'],
        high: ['You do honest, solid work. Respect is earned, and you earned mine.', 'Passed down my family Rendang recipe — cook it slow and steady.']
      },
      thanks: {
        low: 'Package arrived. Solid build. Thank you.',
        mid: 'Thank you — the package has arrived. Tested it in the pack, rock steady.',
        high: 'Package has arrived. Top-grade craftsmanship as always. Thank you, partner.'
      },
      foodThanks: {
        fav: 'Rendang Sapi. Reminds me of home. Thank you genuinely.',
        other: 'Solid rations. Appreciate you looking out.'
      }
    }
  ];

  // --- Crisp 16x16 Pixel-Art Client Avatar Generator ---
  const R = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
  function clientAvatar(id) {
    const c = CLIENTS.find(x => x.id === id) || CLIENTS[0];
    const { hair, skin, shirt, acc, style } = c.avatar;
    const bg = '#e8eff7';
    let back = '';
    if (style === 'pony') back = R(11, 5, 3, 6, hair);
    else if (style === 'bob' || style === 'wavy') back = R(3, 4, 10, 9, hair);
    else if (style === 'bun') back = R(5, 1, 6, 3, hair);
    let top = R(4, 3, 8, 3, hair) + R(3, 4, 2, 4, hair) + R(11, 4, 2, 4, hair);
    if (style === 'messy') top += R(5, 2, 2, 2, hair) + R(9, 2, 2, 2, hair);
    let accSvg = '';
    if (acc === 'glasses') accSvg = R(4, 7, 3, 2, '#1f232b') + R(9, 7, 3, 2, '#1f232b') + R(7, 7, 2, 1, '#1f232b') + R(5, 7, 1, 1, '#9cd9ff') + R(10, 7, 1, 1, '#9cd9ff');
    else if (acc === 'headphones') accSvg = R(3, 3, 10, 1, '#262b36') + R(2, 6, 2, 4, '#d97566') + R(12, 6, 2, 4, '#d97566');
    else if (acc === 'bandana') accSvg = R(4, 4, 8, 2, '#e85b51');
    else if (acc === 'chefhat') accSvg = R(4, 0, 8, 4, '#fffaf2') + R(5, 3, 6, 1, '#d9cfc1');
    return `<svg class="px-ico cli-ava" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">
      <rect width="16" height="16" rx="3" fill="${bg}"/>
      ${back}
      ${R(3, 11, 10, 5, shirt)}${R(6, 11, 4, 2, skin)}
      ${R(4, 5, 8, 7, skin)}
      ${R(5, 7, 2, 2, '#2b1e29')}${R(9, 7, 2, 2, '#2b1e29')}
      ${R(7, 10, 2, 1, '#c97e7e')}
      ${top}${accSvg}
    </svg>`;
  }

  return { HAIR, PRODUCTS, COOKWARE, INGREDIENTS, SEASONINGS, RECIPES, CLIENTS, clientAvatar };
})();
