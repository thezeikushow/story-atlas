/* Whole-game EN <-> ID localization for Story Atlas (UI, ingredients, recipes, client chats, staff chats, toasts & dialogue) */
window.AtriaI18n = (() => {
  // Exact phrase pairs: [English, Indonesian]
  const PAIRS = [
    // --- Navigation, Header & Settings ---
    ['Front Door', 'Pintu Depan'], ['Date Spots (1x/day)', 'Tempat Kencan (1x/hari)'],
    ['Your Property', 'Properti Kamu'], ['Business Shopfront', 'Toko Usaha'],
    ['Buy Shopfront', 'Beli Ruko'], ['Go Home', 'Pulang'], ['Go to Salon', 'Pergi ke Salon'],
    ['Settings', 'Pengaturan'], ['Dark', 'Gelap'], ['Light', 'Terang'],
    ['Owned', 'Dimiliki'], ['Active', 'Aktif'], ['Locked', 'Terkunci'], ['Closed', 'Tutup'],
    ['Cancel', 'Batal'], ['Close', 'Tutup'], ['Confirm', 'Konfirmasi'], ['Apply', 'Pakai'],
    ['Save', 'Simpan'], ['Clear', 'Kosongkan'], ['Delete', 'Hapus'], ['Send', 'Kirim'],
    ['Open', 'Buka'], ['Sign', 'Tanda Tangan'], ['Monitor', 'Pantau'], ['Visit', 'Kunjungi'],
    ['Go', 'Pergi'], ['Home', 'Rumah'], ['Back', 'Kembali'], ['Yes', 'Ya'], ['No', 'Tidak'],
    ['Search…', 'Cari…'], ['Search...', 'Cari...'], ['Loading ledger…', 'Memuat riwayat…'],

    // --- Kitchen, Fridge, Freezer & Cooking ---
    ['Kitchen', 'Dapur'], ['Cook', 'Masak'], ['Recipes', 'Resep'], ['Fridge', 'Kulkas'],
    ['Ready', 'Siap'], ['Dishes', 'Masakan'], ['Pantry', 'Bahan'], ['All', 'Semua'],
    ['Open Kitchen', 'Buka Dapur'], ['Shop Atlopedia', 'Belanja Atlopedia'],
    ['Open Atlopedia', 'Buka Atlopedia'], ['Eat', 'Makan'], ['Drink', 'Minum'], ['Feed', 'Beri Makan'],
    ['Buffed', 'Aktif'], ['Frozen', 'Beku'], ['Empty', 'Kosong'],
    ['No active buff — pick a food, dish, or drink below!', 'Belum ada buff — pilih makanan atau minuman di bawah!'],
    ['No buff stacking — food can still restore Energy (confirm first).', 'Buff tidak bisa ditumpuk — makanan tetap bisa isi Energi.'],
    ['The fridge is empty!', 'Kulkas kosong!'],
    ['Pick at least one cookware tool first.', 'Pilih minimal 1 alat masak dulu.'],
    ['Add ingredients from your Counter/Fridge below.', 'Tambahkan bahan dari Counter/Kulkas di bawah.'],
    ['Unknown mix — might turn into Burnt Dish!', 'Campuran belum dikenal — bisa jadi Gosong!'],
    ['Kitchen Counter (Seasonings, Flour & Yeast)', 'Kitchen Counter (Bumbu, Tepung & Ragi)'],
    ['Spices (Kitchen Counter · max 64)', 'Rempah (Kitchen Counter · maks 64)'],
    ['No seasonings — buy in Atlopedia → Seasonings.', 'Kosong — beli di Atlopedia → Bumbu & Tepung.'],
    ['No spices — buy in Atlopedia → Ingredients.', 'Belum ada rempah — beli di Atlopedia → Bahan.'],
    ['No ingredients in Fridge/Freezer — buy in Atlopedia.', 'Belum ada bahan di Kulkas/Freezer — beli di Atlopedia.'],
    ['Prep Ingredients (2-Step)', 'Bahan Olahan (Buat Dulu)'],
    ['Bread, Pancake & Pizza', 'Roti, Pancake & Pizza'],
    ['Noodles & Ramen', 'Mie & Ramen'],
    ['Soups & Stews', 'Sup & Kuah'],
    ['Rice & Eggs', 'Nasi & Telur'],
    ['Main Dishes & Veggies', 'Lauk & Sayur'],
    ['Desserts & Frozen', 'Dessert & Beku'],
    ['Drinks', 'Minuman'],
    ['Food', 'Makanan'],
    ['Ingredients', 'Bahan'],
    ['Seasonings', 'Bumbu & Tepung'],
    ['Cookware', 'Alat Masak'],
    ['CRAVING', 'NGIDAM'],

    // --- Atlopedia & Marketplace ---
    ['Shop', 'Toko'], ['Cart', 'Keranjang'], ['Sales', 'Jualan'], ['Orders', 'Pesanan'],
    ['Deliveries', 'Pengiriman'], ['View Cart ›', 'Lihat Keranjang ›'], ['Checkout', 'Bayar'],
    ['Style', 'Gaya'], ['Upgrades', 'Upgrade'], ['Property', 'Properti'], ['Tech', 'Teknologi'],
    ['Furniture', 'Furnitur'], ['Decor', 'Dekor'], ['Filaments', 'Filamen'], ['Resins', 'Resin'], ['Metals', 'Logam'],
    ['No matching items.', 'Tidak ada barang yang cocok.'],
    ['Your cart is empty!', 'Keranjang kosong!'],
    ['Your supply cart is empty.', 'Keranjang suplai kosong.'],
    ['No AT-GO deliveries in transit.', 'Belum ada pengiriman AT-GO.'],
    ['No active supply deliveries.', 'Belum ada pengiriman suplai.'],
    ['Is this still available?', 'Apakah ini masih ada?'],
    ['Maybe later', 'Nggak dulu'],
    ['Meet at Town Hall (COD)', 'COD di balai kota'],
    ['← Back', '← Kembali'],
    ['Visit property', 'Datang ke tempat'],
    ['No items yet.', 'Belum ada barang.'],
    ['Liked', 'Disukai'], ['Like (+1 Bond)', 'Suka (+1 Bond)'],
    ['← Contacts', '← Kontak'], ['Chat (+1 Bond)', 'Ngobrol (+1 Bond)'], ['Chatted Today OK', 'Sudah Ngobrol'],
    ['Prep', 'Olahan'], ['Bread & Pizza', 'Roti & Pizza'], ['Noodles', 'Mie'],
    ['Soup', 'Sup'], ['Rice & Egg', 'Nasi & Telur'], ['Main', 'Lauk'],
    ['Pay Now', 'Bayar Sekarang'],
    ['Use this QR code to transfer to', 'Gunakan kode QR untuk transfer ke'],
    ['Requires Resin UV Printer', 'Butuh Resin UV Printer'],
    ['Requires Metal 3D Printer', 'Butuh Metal 3D Printer'],
    ['Requires Property Lv.2+', 'Butuh Properti Lv.2+'],
    ['Requires Property Lv.4+', 'Butuh Properti Lv.4+'],
    ['Still available! Ready to ship.', 'Masih ada, Kak. Barang siap kirim.'],

    // --- Ingredients, Seasonings, Cookware & Dishes (EN <-> ID) ---
    ['Cheese', 'Keju'], ['Milk', 'Susu'], ['Flour', 'Tepung Terigu'], ['Wheat Flour', 'Tepung Terigu'],
    ['Yeast', 'Ragi'], ['Ice Cubes', 'Es Batu'], ['Ice', 'Es Batu'], ['Drinking Water', 'Air Minum'],
    ['Water', 'Air'], ['Bread', 'Roti'], ['Sliced Bread', 'Roti Tawar'], ['Noodles', 'Mie'],
    ['Fresh Noodles', 'Mie Segar'], ['Tomato Sauce', 'Saus Tomat'], ['Plain Pancake', 'Pancake Polos'],
    ['Chili', 'Cabai'], ['Shallot', 'Bawang Merah'], ['Garlic', 'Bawang Putih'],
    ['Ginger', 'Jahe'], ['Turmeric', 'Kunyit'], ['Lemongrass', 'Serai'],
    ['Tomato', 'Tomat'], ['Carrot', 'Wortel'], ['Potato', 'Kentang'],
    ['Spinach', 'Bayam'], ['Mushroom', 'Jamur'], ['Cabbage', 'Kubis'],
    ['Egg', 'Telur'], ['Chicken', 'Ayam'], ['Beef', 'Sapi'], ['Fish', 'Ikan'],
    ['Shrimp', 'Udang'], ['Tofu', 'Tahu'], ['Rice', 'Nasi'], ['Berries', 'Buah'], ['Fruit', 'Buah'],
    ['Tea Leaves', 'Daun Teh'], ['Coffee Beans', 'Biji Kopi'], ['Matcha Powder', 'Bubuk Matcha'],
    ['Cocoa Powder', 'Bubuk Cokelat'], ['Salt', 'Garam'], ['Sugar', 'Gula'],
    ['Sweet Soy Sauce', 'Kecap Manis'], ['White Pepper', 'Merica'], ['Oyster Sauce', 'Saus Tiram'],
    ['Pot', 'Panci'], ['Wok', 'Wajan'], ['Grill', 'Panggangan'], ['Knife', 'Pisau'],
    ['Milk Ice Cream', 'Es Krim Susu'], ['Fruit Ice Cream', 'Es Krim Buah'],
    ['Ice Cream', 'Es Krim'], ['Sweet Iced Tea', 'Es Teh Manis'], ['Hot Coffee', 'Kopi Panas'],
    ['Iced Milk Coffee', 'Es Kopi Susu'], ['Iced Lemonade', 'Es Lemon Segar'],
    ['Hot Chocolate', 'Cokelat Panas'], ['Iced Chocolate', 'Es Cokelat'],
    ['Ginger Tea', 'Teh Jahe'], ['Berry Smoothie', 'Smoothie Buah'],
    ['Vegetable Soup', 'Sup Sayur'], ['Omelette', 'Telur Dadar'], ['Chili Egg', 'Telur Balado'],
    ['Fried Rice', 'Nasi Goreng'], ['Fried Noodles', 'Mie Goreng'], ['Noodle Soup', 'Mie Kuah Telur'],
    ['Chicken Noodles', 'Mie Ayam'], ['Mushroom Noodles', 'Mie Jamur'], ['Spicy Cheese Noodles', 'Mie Keju Pedas'],
    ['Shrimp Noodles', 'Mie Udang'], ['Milk Ramen', 'Ramen Susu'],
    ['Sweet Toast', 'Roti Bakar'], ['Cheese Toast', 'Roti Bakar Keju'], ['Garlic Bread', 'Roti Bawang Panggang'],
    ['Egg Cheese Sandwich', 'Sandwich Telur Keju'], ['Cheese Pizza', 'Pizza Keju'], ['Mushroom Pizza', 'Pizza Jamur Keju'],
    ['Cheese Pancake', 'Pancake Keju'], ['Berry Pancake', 'Pancake Buah'],
    ['Chocolate Pancake', 'Pancake Cokelat'], ['Matcha Pancake', 'Pancake Matcha'],
    ['Grilled Chicken', 'Ayam Panggang'], ['Grilled Fish', 'Ikan Bakar'], ['Chili Shrimp', 'Udang Asam'],
    ['Sauteed Mushrooms', 'Tumis Jamur'], ['Fresh Salad', 'Salad Segar'], ['Baked Potato', 'Kentang Panggang'],
    ['Chicken Soup', 'Soto Ayam'], ['Beef Rendang', 'Rendang Sapi'], ['Beef Stew', 'Rawon Sapi'],
    ['Burnt Dish', 'Masakan Gosong'],

    // --- Studio, Printer, PC & Shop ---
    ['Buy Materials', 'Beli Bahan'], ['Upgrade Slot', 'Upgrade Slot'],
    ['Open PC 3D Studio', 'Buka PC 3D Studio'], ['Shop Equipment', 'Peralatan Toko'],
    ['Studio Equipment', 'Peralatan Studio'], ['Active Bench', 'Sedang Dikerjakan'],
    ['Active Bench (Machines)', 'Mesin Aktif'], ['3D Print Storage', 'Penyimpanan Hasil Print'],
    ['Staff', 'Staf'], ['Showcase', 'Etalase'], ['Warehouse', 'Gudang'], ['Register', 'Kasir'],
    ['Assign Task', 'Beri Tugas'], ['Assign new task', 'Atur task baru'], ['Set Target', 'Atur Target'],
    ['Greet (+4 Bond)', 'Sapa (+4 Bond)'], ['Greeted Today', 'Sudah Disapa'],
    ['Contacts', 'Kontak'], ['Supply', 'Suplai'], ['← Contacts', '← Kontak'],
    ['No active requests right now. Chat with clients while waiting!', 'Belum ada permintaan aktif. Ngobrol dulu sama klien sambil nunggu!'],
    ['No messages yet. Say hi!', 'Belum ada pesan. Sapa dulu yuk!'],
    ['Say hi to your shop team or assign today’s target!', 'Sapa tim toko atau atur target hari ini!'],
    ['Chat (+1 Bond)', 'Ngobrol (+1 Bond)'], ['Chatted Today OK', 'Sudah Ngobrol Hari Ini'],
    ['New Project Request!', 'Permintaan Proyek Baru!'], ['Accepted Project', 'Proyek Diterima'],
    ['Decline (0 loss)', 'Tolak'], ['Accept Project', 'Terima Proyek'], ['Make on PC', 'Buat di PC'],
    ['Open Daily Report', 'Buka Laporan Harian'], ['Restocked (Register Cash).', 'Sudah restock (Kas Toko).'],
    ['Task cancelled.', 'Tugas dibatalkan.'], ['Approved (Register Cash).', 'Disetujui (Kas Toko).'],
    ['Approved (I\'ll handle it).', 'Disetujui (Aku urus).'], ['Declined.', 'Ditolak.'],
    ['Task baru diatur.', 'New task assigned.'], ['I\'ll handle it (Bank)', 'Aku urus (Bank)'],
    ['I\'ll handle it', 'Aku urus'], ['Don\'t', 'Jangan'],
    ['Head home or to your shop first to leave.', 'Pulang ke rumah atau ruko dulu untuk berangkat.'],
    ['Exit through the front door at the bottom center to return home. Your 3D printer at home keeps running in the background.', 'Keluar lewat pintu depan di tengah bawah untuk pulang. Printer 3D di rumah tetap jalan di belakang.'],
    ['Purchasing & sourcing only — delivered goods go into your separate Warehouse.', 'Khusus beli bahan — barang yang datang masuk ke Gudang terpisah.'],
    ['Production Machines (unlock by shop level)', 'Mesin Produksi (buka sesuai level ruko)'],
    ['Monitoring only — assign production tasks in Staff Management.', 'Hanya pantau — beri tugas produksi di menu Staf.'],
    ['Back home at Atria Studio!', 'Sudah sampai di rumah!'],
    ['Already cooking something!', 'Sedang memasak!'],
    ['Already sent a gift today! Come back tomorrow.', 'Sudah kirim hadiah hari ini! Besok lagi ya.'],

    // --- Client Jobs & Traits ---
    ['Clinic Doctor', 'Dokter Klinik'], ['Calm & Caring', 'Tenang & Peduli'],
    ['Maker Lab Tech', 'Teknisi Lab Maker'], ['Energetic & Geeky', 'Energik & Geeky'],
    ['Drone Club Captain', 'Kapten Klub Drone'], ['Bold & Competitive', 'Berani & Kompetitif'],
    ['Startup Founder', 'Pendiri Startup'], ['Formal & Analytical', 'Formal & Analitis'],
    ['Repair Shop Owner', 'Pemilik Bengkel'], ['Friendly & Nostalgic', 'Ramah & Nostalgia'],
    ['Ergonomics Designer', 'Desainer Ergonomi'], ['Thoughtful & Gentle', 'Perhatian & Lembut'],
    ['Indie Game Artist', 'Artist Game Indie'], ['Shy & Expressive', 'Pemalu & Ekspresif'],
    ['Robotics Student', 'Mahasiswa Robotika'], ['Curious & Chaotic', 'Penasaran & Heboh'],
    ['Bakery Owner', 'Pemilik Toko Roti'], ['Cheerful & Foodie', 'Ceria & Hobi Makan'],
    ['Field Surveyor', 'Surveyor Lapangan'], ['Stoic & Practical', 'Tenang & Praktis'],
    ['Audio Engineer', 'Teknisi Audio'], ['Calm & Focused', 'Tenang & Fokus'],
    ['Indie Illustrator', 'Ilustrator Indie'], ['Warm & Dreamy', 'Hangat & Pemimpi'],
    ['Bike Mechanic', 'Mekanik Sepeda'], ['Cheerful & Blunt', 'Ceria & Apa Adanya'],
    ['Botanist', 'Ahli Botani'], ['Gentle & Curious', 'Lembut & Penasaran'],
    ['Game Dev', 'Developer Game'], ['Energetic & Nerdy', 'Energik & Kutubuku'],
    ['Florist', 'Pemilik Toko Bunga'], ['Bright & Kind', 'Ceria & Baik'],
    ['RC Hobbyist', 'Hobiis RC'], ['Excited & Loyal', 'Antusias & Setia'],
    ['Chef', 'Koki'], ['Crisp & Caring', 'Rapi & Peduli'],
    ['Architect', 'Arsitek'], ['Refined & Quiet', 'Tenang & Elegan'],
    ['Bookshop Owner', 'Pemilik Toko Buku'], ['Cozy & Gentle', 'Hangat & Kalem'],
    ['Robotics Tutor', 'Tutor Robotika'], ['Patient & Smart', 'Sabar & Pintar'],
    ['Jewelry Maker', 'Pengrajin Perhiasan'], ['Sharp & Artsy', 'Teliti & Artistik'],
    ['Drone Filmmaker', 'Videografer Drone'], ['Bold & Fast', 'Berani & Gesit'],
    ['Vet Nurse', 'Perawat Hewan'], ['Sweet & Reliable', 'Ramah & Andal'],
    ['Watchmaker', 'Pembuat Jam'], ['Calm & Precise', 'Tenang & Presisi'],
    ['Interior Designer', 'Desainer Interior'], ['Stylish & Warm', 'Modis & Hangat'],
    ['Ceramic Artist', 'Seniman Keramik'], ['Calm & Poetic', 'Tenang & Puitis'],
    ['Aerospace Student', 'Mahasiswa Kedirgantaraan'], ['Eager & Bright', 'Semangat & Cerdas'],
    ['Music Producer', 'Produser Musik'], ['Chill & Funky', 'Santai & Asik']
  ];

  // --- Client Chat Lines (EN -> natural ID) ---
  const CHAT_TO_ID = {
    'Hello, hope your studio is running smoothly today.': 'Halo, semoga studio kamu lancar ya hari ini.',
    'Remember to wash your hands and drink water between prints.': 'Jangan lupa cuci tangan dan minum air di sela kerja ya.',
    'Long shift at the clinic today! My mom used to make Sup Sayur whenever I looked tired.': 'Shift panjang banget di klinik hari ini! Jadi inget ibu suka bikinin Sup Sayur kalau aku capek.',
    'How is Atria doing? Tell her not to skip meals!': 'Atria apa kabar? Bilangin jangan telat makan ya!',
    'Always feels peaceful chatting with you between patients.': 'Selalu enak ngobrol santai sama kamu di sela jaga pasien.',
    'You are truly reliable. I saved my Emergency Med Case idea just for your studio!': 'Kamu beneran bisa diandalkan. Ide Kotak Medis aku simpan khusus buat studio kamu!',
    'Thank you, the package has arrived safely. The finish looks clean.': 'Makasih ya, paketnya sudah sampai dengan aman. Hasilnya rapi banget.',
    'Thank you! The package has arrived — my patients will love this.': 'Makasih! Paketnya udah sampai — pasien pasti suka.',
    'Thank you so much, the package has arrived in perfect shape. I always trust your hands.': 'Makasih banyak, paketnya sampai mulus. Aku selalu percaya sama hasil kerja kamu.',
    'Sup Sayur?! Oh, you remembered my favorite… this warmed my whole day.': 'Sup Sayur?! Kamu masih inget favoritku… langsung bikin hangat seharian.',
    'How thoughtful of you to send a meal! Thank you so much.': 'Baik banget sampai kirimin makanan! Makasih banyak ya.',

    'Yo! Cool printer setup you got there.': 'Yo! Keren juga setup printer kamu.',
    'Ever accidentally printed spaghetti? Happens to me all the time.': 'Pernah gagal print jadi benang kusut nggak? Aku sering banget nih.',
    'Dude, my grandma used to fry Telur Balado every Sunday morning — instant nostalgia.': 'Dulu nenekku tiap Minggu pagi bikin Telur Balado — langsung kangen.',
    'What filament are you digging lately? I am obsessed with PETG.': 'Lagi suka filamen apa? Aku lagi demen banget sama PETG.',
    'Best maker partner in town! Wanna geek out over new CAD tolerances later?': 'Partner maker terbaik! Kapan-kapan ngobrolin desain CAD yuk.',
    'Seriously, half my lab desk is your prints now. Respect!': 'Serius deh, setengah meja labku isinya hasil print kamu semua. Mantap!',
    'Awesome, the package has arrived. Looks solid!': 'Mantap, paketnya udah sampai. Keliatan kokoh!',
    'Yoo thank you, the package has arrived! Fits like a glove!': 'Yoo makasih, paketnya sampai! Pas banget ukurannya!',
    'LEGEND! The package has arrived and it is crisp as heck. Thank you!!': 'Keren parah! Paketnya udah sampai dan rapi banget. Makasih!!',
    'NO WAY — TELUR BALADO?! Dude you are literally the GOAT!!': 'Beneran Telur Balado?! Makasih banyak, kamu terbaik deh!!',
    'Sweet, free fuel for the maker bench! Thanks a ton!': 'Asik, amunisi buat kerja! Makasih banyak!',

    'Hey. Heard your print tolerances are decent.': 'Halo. Dengar-dengar hasil cetak kamu presisi ya.',
    'Fast turnaround matters in racing season.': 'Kalau musim balap gini, pengerjaan cepat itu penting banget.',
    'Crashed two quads today—still smiling! Grabbed Ayam Panggang after practice last week, so good.': 'Dua drone jatuh hari ini, tapi masih aman! Habis latihan minggu lalu makan Ayam Panggang, enak banget.',
    'Got any Carbon Fiber spools ready?': 'Ada stok Carbon Fiber nggak?',
    'Nobody builds cleaner frames than you. Here is to our next championship win!': 'Nggak ada yang bikin rangka serapi kamu. Semoga juara lagi!',
    'I trust you with all my competition rigs now. Don’t get too cocky!': 'Sekarang semua perlengkapan lomba aku percayain ke kamu. Jangan sombong ya!',
    'Package arrived. Weight is right on spec. Thanks.': 'Paket sampai. Beratnya pas sesuai spesifikasi. Makasih.',
    'Got it — package has arrived! Ready to tear up the track.': 'Udah diterima! Siap langsung dipakai di lintasan.',
    'Package has arrived, and it is insanely clean! Next trophy is half yours!': 'Paketnya sampai, rapi banget! Piala berikutnya setengah buat kamu!',
    'Ayam Panggang! Seriously? Best post-flight meal ever. Thank you!': 'Ayam Panggang! Seriusan? Makanan ternikmat habis terbang. Makasih!',
    'Ooh, club fuel! Appreciate it, maker.': 'Wah, makasih makanannya!',

    'Good day. I appreciate punctuality and clean tolerances.': 'Halo. Saya menghargai ketepatan waktu dan kerapian hasil.',
    'Quality consistency is key for prototype partners.': 'Konsistensi kualitas itu paling penting untuk partner prototipe.',
    'Back when I started out, I ate Tumis Jamur almost nightly while pitching investors.': 'Dulu waktu merintis, hampir tiap malam saya makan Tumis Jamur sambil kerja.',
    'Your studio metrics look very promising.': 'Perkembangan studio kamu terlihat sangat bagus.',
    'If we scale our hardware line, your studio is first on my vendor list.': 'Kalau kami perbesar lini produksi, studio kamu masuk daftar pertama.',
    'Rare to find a partner this dependable. Thank you.': 'Jarang ketemu partner seandal ini. Terima kasih.',
    'Thank you. The package has arrived as scheduled.': 'Terima kasih. Paket sudah sampai tepat waktu.',
    'The package has arrived. Very sharp finish, well done.': 'Paket sudah sampai. Hasil akhirnya sangat rapi.',
    'Thank you — the package has arrived and exceeded our QA review. Impressive work.': 'Terima kasih — paket sampai dan kualitasnya di atas ekspektasi kami.',
    'Tumis Jamur… remarkably nostalgic. Thank you for the kind gesture.': 'Tumis Jamur… jadi ingat masa lalu. Terima kasih atas perhatiannya.',
    'A meal delivery? Thoughtful. Much appreciated.': 'Kirim makanan? Terima kasih banyak ya.',

    'Halo nak, nice to meet a young maker with good hands.': 'Halo nak, senang ketemu anak muda yang telaten.',
    'Take your time with measurements—measure twice, print once!': 'Pelan-pelan aja pas ngukur — ukur dua kali, cetak sekali!',
    'You remind me of my late wife making simple Telur Dadar on rainy mornings.': 'Jadi ingat almarhumah istri suka bikinin Telur Dadar pas pagi hujan.',
    'How is business today? Need any tips on fixing old motors?': 'Gimana kerjaan hari ini? Kalau butuh tips servis dinamo bilang aja.',
    'Come by the shop anytime for tea, nak. You are like family here.': 'Kapan-kapan mampir ngopi ya, nak. Udah kayak keluarga sendiri.',
    'I wrote down my old Soto Ayam recipe so you can try it in your kitchen!': 'Bapak catatin resep Soto Ayam lama biar bisa kamu coba di dapur!',
    'Thank you, the package has arrived safely.': 'Makasih ya, paketnya udah sampai dengan aman.',
    'Thank you nak, the package has arrived! Sturdy just like the old days.': 'Makasih nak, paketnya sampai! Kokoh banget hasilnya.',
    'Thank you kindly, the package has arrived right on time. You make this old man proud!': 'Makasih banyak nak, tepat waktu banget. Bapak ikut bangga!',
    'Aduh, warm Telur Dadar! Just like home. Thank you so much, nak.': 'Aduh, Telur Dadar hangat! Berasa di rumah. Makasih banyak nak.',
    'Wah, you sent food for me? Thank you, may your studio prosper!': 'Wah, dikirim makanan segala? Makasih ya, semoga studionya makin lancar!',

    'Hi there! Love the warm lighting in your studio.': 'Halo! Suka deh sama suasana hangat di studio kamu.',
    'Remember to relax your shoulders right now.': 'Jangan lupa lemesin bahu sebentar ya.',
    'Fresh Salad Segar after morning yoga always resets my brain.': 'Salad Segar habis olahraga pagi selalu bikin pikiran seger.',
    'Good ergonomics should feel effortless, don’t you think?': 'Desain yang enak dipakai itu harusnya terasa natural, iya nggak?',
    'Talking with you always lowers my stress level.': 'Ngobrol sama kamu selalu bikin pikiran agak santai.',
    'I appreciate how gently and carefully you craft every order.': 'Aku suka banget kamu selalu teliti ngerjain tiap pesanan.',
    'The package has arrived! Every curve feels super comfortable.': 'Paketnya udah sampai! Bentuknya nyaman banget dipegang.',
    'Thank you so much, the package has arrived — it feels genuinely made with care.': 'Makasih banyak, paketnya sampai — keliatan banget dibuat dengan niat.',
    'Salad Segar! Crisp and colorful, just how I love it. Thank you!': 'Salad Segar! Seger banget, persis kayak kesukaanku. Makasih!',
    'That is so sweet of you. Thank you for the lovely meal!': 'Baik banget sih kamu. Makasih makanannya!',

    'H-hi… sorry if I message awkwardly.': 'H-halo… maaf kalau chatnya agak kaku.',
    'Your 3D stuff looks really neat though!': 'Hasil 3D kamu keliatan rapi banget!',
    'When I hit art block, a cold Smoothie Buah always saves me.': 'Kalau lagi buntu ide gambar, Smoothie Buah dingin selalu jadi penyelamat.',
    'Do you ever doodle late at night while prints run?': 'Kamu suka corat-coret malam sambil nunggu printer selesai nggak?',
    'Talking to you is way easier than talking to most people… thanks for always being kind.': 'Ngobrol sama kamu jauh lebih nyaman dibanding orang lain… makasih udah selalu baik.',
    'I might sneak a tiny cameo of Atria into my next indie game!': 'Kayaknya aku mau nyelipin karakter Atria di game indie berikutnya deh!',
    'Um, thank you… the package has arrived.': 'Emm, makasih… paketnya udah sampai.',
    'Thank you!! The package has arrived and it looks SO cute on my desk!': 'Makasih!! Paketnya sampai dan lucu banget pas ditaruh di meja!',
    'It arrived!! Thank you so so much — my whole workspace feels magical now!': 'Udah sampai!! Makasih banyak banget — meja kerjaku jadi makin enak diliat!',
    'Eep—Smoothie Buah!! My absolute favorite! Thank you!!': 'Wah Smoothie Buah!! Kesukaanku banget! Makasih!!',
    'Oh… for me? Thank you, I will savor it while drawing!': 'Oh… buat aku? Makasih ya, nanti dimakan sambil gambar!',

    'Hiii! Are you taking student rush orders?': 'Haii! Lagi nerima pesanan kebut buat tugas nggak?',
    'I definitely did NOT melt my last bracket with a heat gun… maybe.': 'Aku nggak melelehkan dudukan kemarin pakai heat gun kok… kayaknya.',
    'Mie Goreng at 2 AM during lab crunch hits DIFFERENT.': 'Mie Goreng jam 2 pagi pas lembur tugas itu rasanya beda banget.',
    'Whoa, teach me how you get layer lines so clean!': 'Wah, ajarin dong gimana caranya hasil cetak serapi itu!',
    'You saved my semester twice now! Sharing my Servo Gearbox CAD with you!': 'Kamu udah nyelametin semesterku dua kali! Aku bagiin desain Servo Gearbox ya!',
    'Can I intern at Atria Studio someday? Only half joking!': 'Kapan-kapan boleh magang di Atria Studio nggak? Setengah bercanda kok!',
    'Thanks! The package has arrived in one piece.': 'Makasih! Paketnya sampai dengan selamat.',
    'WHOA thank you, the package has arrived! Straight to the lab!': 'Wah makasih, paketnya sampai! Langsung dibawa ke lab!',
    'SAVED MY DEMO!! The package has arrived and fits perfectly. You rock!!': 'Penyelamat banget! Paketnya sampai dan langsung pas dipakai. Makasih!!',
    'MIE GORENG?! OH MAN I WAS STARVING — THANK YOU!!': 'MIE GORENG?! Pas banget lagi lapar berat — makasih!!',
    'Free food for a broke student?! Bless you!!': 'Dikasih makan gratis buat mahasiswa?! Makasih banget!!',

    'Hello hello! Always happy to support a fellow craftsperson.': 'Halo halo! Senang selalu bisa dukung sesama perajin.',
    'Smells like warm cinnamon in my bakery right now!': 'Di toko roti lagi wangi kayu manis hangat nih!',
    'My dad taught me coastal Ikan Bakar years ago — best weekend dish ever.': 'Dulu ayahku ngajarin resep Ikan Bakar — paling enak buat akhir pekan.',
    'Try adding a pinch of love and sea salt to everything you cook!': 'Coba tambahin sejumput garam pas masak, rasanya langsung beda!',
    'Anytime you visit the bakery, pastries are on the house for you and Atria!': 'Kapan-kapan mampir ke toko roti ya, buat kamu sama Atria gratis!',
    'So glad we are friends — enjoy my family Ikan Bakar recipe!': 'Senang bisa temenan — coba deh resep Ikan Bakar keluargaku!',
    'Thank you! The package has arrived safely at the bakery.': 'Makasih! Paketnya sudah sampai dengan aman di toko.',
    'Yay, thank you — the package has arrived! Looks lovely on the counter!': 'Yeay makasih — paketnya sampai! Bagus banget dipajang di meja!',
    'Thank you darling, the package has arrived! Sending you virtual cinnamon rolls!': 'Makasih ya, paketnya sudah sampai! Kapan-kapan aku kirim roti!',
    'Ikan Bakar?! Oh my heart — perfection! Thank you so much!': 'Ikan Bakar?! Enak banget ini — makasih banyak ya!',
    'Mmm, homemade treats! You have wonderful taste — thank you!': 'Mmm, masakan rumahan! Selera kamu oke banget — makasih!',

    'You do honest, solid work. Respect is earned, and you earned mine.': 'Kerja kamu jujur dan rapi. Saya salut banget.',
    'Passed down my family Rendang recipe — cook it slow and steady.': 'Saya bagiin resep Rendang keluarga — masaknya pelan-pelan aja biar meresap.',
    'Package arrived. Solid build. Thank you.': 'Paket sampai. Kokoh banget hasilnya. Terima kasih.',
    'Thank you — the package has arrived. Tested it in the pack, rock steady.': 'Terima kasih — paket sampai. Sudah dicoba dan kuat banget.',
    'Package has arrived. Top-grade craftsmanship as always. Thank you, partner.': 'Paket sampai. Kualitas selalu top. Terima kasih.',
    'Rendang Sapi. Reminds me of home. Thank you genuinely.': 'Rendang Sapi. Jadi ingat rumah. Terima kasih banyak.',
    'Solid rations. Appreciate you looking out.': 'Mantap makanannya. Terima kasih sudah ingat.',

    // Extra 20 clients shared natural lines
    'Nice to meet you — excited to work together.': 'Salam kenal — senang bisa kerja bareng.',
    'Always love checking in with you! How are the printers running?': 'Selalu senang nyapa kamu! Printer lagi lancar?',
    'Honestly, you are my favorite maker to work with!': 'Jujur, kamu partner maker paling enak buat diajak kerja!',
    'Count on me anytime — grateful to have Atria Studio around!': 'Kabarin kapan aja ya — beruntung banget ada Atria Studio!',
    'Thank you, the package arrived safely.': 'Makasih, paketnya sudah sampai dengan aman.',
    'Thanks a ton! The package arrived and looks crisp!': 'Makasih banyak! Paketnya sampai dan hasilnya rapi!',
    'Package arrived — absolute perfection as always! Thank you so much!': 'Paket sampai — hasilnya mantap seperti biasa! Makasih banyak!',
    'So thoughtful of you to send a meal — thank you!': 'Baik banget kirimin makanan — makasih ya!'
  };

  // --- Staff Group Chat exact lines (EN -> ID) ---
  const STAFF_TO_ID = {
    'Morning Boss! Ready to learn everything today.': 'Pagi Boss! Siap belajar dan bantu hari ini.',
    'Hello Boss! Thanks for checking in on the shop.': 'Halo Boss! Makasih udah ngecek toko.',
    'Morning Boss! Machines are warmed up — let us move fast!': 'Pagi Boss! Mesin udah siap — ayo gerak cepat!',
    'Hi Boss! I already lined up the trays for speed.': 'Hai Boss! Semua nampan udah aku siapin biar cepet.',
    'Good morning Boss! I will inspect every leaf and pot carefully.': 'Pagi Boss! Aku bakal cek kualitas tiap barang dengan teliti.',
    'Morning Boss! Aiming for Grade A & S today.': 'Pagi Boss! Target hari ini Grade A & S.',
    'Morning Boss! Door is open and the shop feels super welcoming!': 'Pagi Boss! Pintu udah dibuka, suasana toko enak banget!',
    'Hey Boss! I already straightened the Showcase for guests.': 'Halo Boss! Etalase udah aku rapihin buat pelanggan.',
    'Whoa, treats for us? Thank you so much, Boss!': 'Wah, ada jajan buat kita? Makasih banyak Boss!',
    'This really made my shift! Thanks Boss!': 'Langsung semangat kerja! Makasih Boss!',
    'Fuel for the shift! Watch how fast these orders fly now!': 'Bensin buat shift! Liat deh seberapa cepet kelarnya!',
    'Thanks Boss! Instant energy boost!': 'Makasih Boss! Langsung seger lagi!',
    'You spoil us, Boss! We will pour extra care into every batch.': 'Baik banget sih Boss! Kita bakal makin teliti ngerjainnya.',
    'So thoughtful — thank you! Going to make pristine plants.': 'Makasih banyak Boss! Bakal aku rawat serapi mungkin.',
    'This makes the whole team smile! Customers will feel the vibe!': 'Tim langsung senyum semua! Pelanggan pasti ikut nyaman!',
    'Thank you Boss! Sharing this around the counter.': 'Makasih Boss! Aku bagi ke temen-temen di kasir ya.',
    'Oh... okay, Boss. I will stop that order right away.': 'Oh… oke Boss. Aku hentikan sekarang juga.',
    'Understood, Boss. Sorry if that was inconvenient.': 'Siap Boss. Maaf kalau kurang pas.',
    'No worries, Boss! Task cancelled — let me know what is next.': 'Aman Boss! Tugas dibatalin — kabarin aja mau lanjut apa.',
    'All good! I will clear the tray and wait for your next call.': 'Siap! Aku beresin dulu sambil nunggu arahan berikutnya.',
    'Say no more, Boss! Cleared right away — always ready whenever you need me.': 'Siap Boss! Langsung beres — tinggal panggil kapan aja.',
    'Good call saving the cash for now, Boss. Ping me anytime!': 'Bagus juga hemat kas dulu Boss. Kabarin aja nanti!',
    'Okay Boss, I will wait on standby.': 'Oke Boss, aku stand by dulu.',
    'Got it, I will leave it alone for now.': 'Siap, aku biarin dulu sementara.',
    'No problem, Boss! Just ping me when you need a batch.': 'Nggak masalah Boss! Panggil aja kalau butuh produksi lagi.',
    'Gotcha! Standing by until you decide.': 'Siap! Aku nunggu keputusan Boss.',
    'Sure thing, Boss! Taking a quick breather — always got your back.': 'Siap Boss! Istirahat bentar dulu — aman!',
    'Copy that! Let me know the second you want me moving.': 'Siap! Begitu butuh langsung kabarin aja.',
    'Boss, my shift is done for today.': 'Boss, shiftku hari ini udah selesai.',
    'Clocking out now, Boss.': 'Aku pulang dulu ya Boss.',
    'I locked up the shop. Here is today’s daily report.': 'Toko udah dikunci. Ini laporan hariannya.',
    'Shop is locked up safely, Boss! Here is the daily report for your stamp.': 'Toko udah aman terkunci, Boss! Ini laporan harian buat dicek.',
    'Double-checked the locks and lights, Boss! Here is today’s report — tap to stamp!': 'Kunci sama lampu udah dicek semua, Boss! Ini laporannya.',
    'Thank you for today’s report.': 'Makasih laporan hari ini.',
    'Thanks everyone for the hard work today! Profit is banked.': 'Makasih kerja kerasnya hari ini! Profit udah masuk bank.',
    'You team is amazing! Thank you so much for today — proud of all of you!': 'Kalian keren banget hari ini! Makasih semua!'
  };

  // --- Dynamic Regex Templates (old & new chat history, toasts, order DMs) ---
  const ID_TEMPLATES = [
    [/^Hi! Could you print a (.+?) in (.+?)\? Reason: (.+)$/, 'Halo! Bisa cetak $1 pakai bahan $2? Alasannya: $3'],
    [/^Accepted! I'll make your (.+?) in (.+?)\.$/, 'Oke diterima! Aku kerjain $1 pakai bahan $2 ya.'],
    [/^Sorry, I can't take this project right now\.$/, 'Maaf, lagi belum bisa ambil proyek ini dulu.'],
    [/^Sent you a warm plate of (.+?)!$/, 'Aku kirimin $1 buat kamu!'],
    [/^Hey (.+?), how's your day going\?$/, 'Halo $1, gimana harinya?'],
    [/^Because we're close now \(Bond Lv\.3\), here's a special gift: (.+?)!$/, 'Karena kita udah akrab (Bond Lv.3), ini hadiah spesial buat kamu: $1!'],
    [/^Best partner ever \(Bond Lv\.5\)! Take my exclusive blueprint: (.+?)!$/, 'Partner terbaik (Bond Lv.5)! Ini blueprint eksklusif buat kamu: $1!'],
    [/^Congratulations on buying (.+?)! Wishing you calm and healthy days in your new property\.$/, 'Selamat atas pembelian $1! Semoga betah dan lancar terus di tempat baru.'],
    [/^WHOA congrats on buying (.+?)!! Huge upgrade — save me a tour!$/, 'Wah selamat beli $1!! Kapan-kapan ajak keliling dong!'],
    [/^Nice pickup on (.+?)! Way more room for drone rigs now!$/, 'Mantap beli $1! Tempatnya jadi jauh lebih lega ya!'],
    [/^Congratulations on acquiring (.+?)\. A strong step forward for Atria Studio\.$/, 'Selamat atas pembelian $1. Langkah bagus buat Atria Studio.'],
    [/^Wah selamat atas properti baru (.+?), nak! Semoga makin sukses dan berkah\.$/, 'Wah selamat atas properti baru $1, nak! Semoga makin sukses dan berkah.'],
    [/^Congrats on your new property, (.+?)! Wishing you cozy lighting and fresh creative energy\.$/, 'Selamat atas rumah barunya, $1! Semoga selalu nyaman dan penuh ide baru.'],
    [/^C-congrats on buying (.+?)! It sounds super cozy and inspiring…!$/, 'S-selamat beli $1! Kedengarannya nyaman banget…!'],
    [/^OHH congrats on buying (.+?)!! Can I visit the new studio after lab\?!$/, 'Wah selamat beli $1!! Boleh main ke sana nggak habis dari lab?'],
    [/^Yay, congrats on the new keys to (.+?)! Sending warm virtual pastries to celebrate!$/, 'Yeay selamat atas rumah barunya, $1! Kapan-kapan syukuran yuk!'],
    [/^Solid investment picking up (.+?)\. Great base for bigger work ahead\.$/, 'Mantap ambil $1. Basis bagus buat kerjaan ke depan.'],
    [/^Boss, we are short for (\d+)x (.+?): (.+?)\. Can I use (.+?) ATLO from Register Cash \((.+?) available\) to restock\?$/, 'Boss, bahan kurang buat $1x $2: $3. Boleh pakai $4 ATLO dari Kas Toko (tersedia $5) buat restock?'],
    [/^Boss! Task completed: (\d+)x (.+?) placed on Showcase \(overflow in Warehouse\)!$/, 'Boss! Tugas selesai: $1x $2 udah ditaruh di Etalase (sisanya di Gudang)!'],
    [/^Boss! Target done: (\d+)x (.+?) placed on Showcase!$/, 'Boss! Target selesai: $1x $2 udah ditaruh di Etalase!'],
    [/^Boss! Mist System paused for (.+?) — out of Nutrient in Warehouse!$/, 'Boss! Mist System berhenti buat $1 — stok Nutrisi habis di Gudang!'],
    [/^Boss! New item unlocked: (.+?)! Check Atlo Supply & Craft\.$/, 'Boss! Item baru terbuka: $1! Cek Atlo Supply.'],
    [/^Finished cooking (.+?)! Stored in the (Fridge|Freezer)\.$/, 'Selesai masak $1! Disimpan di $2.'],
    [/^Ready to cook (.+?)!$/, 'Siap masak $1!'],
    [/^Cooking started… \(~(\d+)s\)$/, 'Mulai masak… (~$1 dtk)'],
    [/^Added (.+?) to cart\.$/, '$1 masuk keranjang.'],
    [/^Need (.+?) ATLO\.$/, 'Butuh $1 ATLO.'],
    [/^(.+?) sent a project request on Atlobook!$/, '$1 kirim permintaan proyek di Atlobook!'],
    [/^Project accepted! Check the PC → 3D Studio to craft it\.$/, 'Proyek diterima! Buka PC → 3D Studio buat mulai.'],
    [/^Ate (.+?) \(\+(\d+) Energy, \+([\d.]+) Bond\)$/, 'Makan $1 (+$2 Energi, +$3 Bond)'],
    [/^No (.+?) left in the fridge\/freezer\.$/, 'Stok $1 habis di kulkas/freezer.'],
    [/^Hi! I am (.+?) \((.+?)\)\. Heard great things about Atria Studio!$/, 'Halo! Aku $1 ($2). Denger studio kamu bagus banget!'],
    [/^My (.+?) work gets so much easier with your prints\.$/, 'Kerjaan $1 aku jadi jauh lebih terbantu pakai hasil print kamu.'],
    [/^No way, you sent (.+?)\?! Thank you so much!$/, 'Wah beneran kirim $1?! Makasih banyak ya!'],
    [/^AT-GO Supply Driver: Your package has arrived at the front door of (.+?)! Visit the shop and tap the box to sign & receive\.$/, 'Kurir AT-GO: Paket sudah sampai di pintu depan $1! Datang ke toko dan ketuk kotak buat tanda tangan.']
  ];

  // Build maps for fast lookup
  // App shell and onboarding pairs [English, Indonesian]; added last so they win.
  PAIRS.push(...[["Ta-da! Your character is on the home page","Tada- karaktermu ada di halaman utama"],["Home","Beranda"],["Map","Peta"],["Relations","Relasi"],["Manuscript","Manuskrip"],["Close","Tutup"],["Done","Selesai"],["New entry","Entri baru"],["Back up data","Save data"],["Restore data","Insert data"],["Upload map","Unggah peta"],["New manuscript","New Manuscript"],["Import document","Import Document"],["All statuses","Semua status"],["Confirmed","Terkonfirmasi"],["Draft idea","Provisional"],["Draft idea / in progress","Provisional / rancangan"],["Map settings","Pengaturan peta"],["Upload your own map","Unggah petamu sendiri"],["Reset to the default map","Reset ke peta bawaan"],["Show the built-in compass","Tampilkan kompas bawaan"],["Details","Detail"],["Name","Nama"],["Category","Kategori"],["Summary","Ringkasan"],["Details / notes","Detail / catatan"],["Tags (comma separated)","Tag (pisahkan dengan koma)"],["Gender (for characters)","Gender (untuk tokoh)"],["Link to (tick)","Hubungkan ke (centang)"],["Change title","Ganti judul"],["Change character","Ganti karakter"],["Character 1","Karakter 1"],["Character 2","Karakter 2"],["Character 3","Karakter 3"],["— empty —","— kosong —"],["Start from ⋯ → Restore data.","Mulai dari ⋯ → Insert data."],["Connections","Hubungan"],["＋ Connection","＋ Hubungan"],["Related","Terkait"],["Organization color","Warna organisasi"],["Color","Warna"],["Tidy up","Rapikan"],["File name","Nama file"],["Choose location & save","Pilih lokasi & simpan"],["Save to Downloads","Unduh ke folder Download"],["Automatic","Otomatis"],["Towns & villages","Kota & desa"],["Edit entry →","Edit entri →"],["Not on the map yet","Belum ada di peta"],["Build","Bangun"],["Loading shelf…","Memuat rak…"],["Your personal library","Perpustakaan pribadimu"],["The shelf is still empty.","Rak masih kosong."],["＋ New manuscript","＋ Manuskrip baru"],["← Shelf","← Rak"],["Read","Baca"],["Original files","File asli"],["Download backup","Unduh cadangan"],["＋ Chapter from file","＋ Chapter dari file"],["← Done","← Selesai"],["Saved","Tersimpan"],["Title","Judul"],["Text","Teks"],["＋ Illustration","＋ Ilustrasi"],["Subtitle","Subjudul"],["Description","Deskripsi"],["Type","Jenis"],["Author","Penulis"],["Date created","Tanggal dibuat"],["Character","Tokoh"],["Organization","Organisasi"],["Place","Tempat"],["Event","Peristiwa"],["System","Sistem"],["Female","Perempuan"],["Male","Laki-laki"],["Unspecified","Tak terdefinisi"],["Not set","Belum diatur"],["Castle","Kastil"],["Empire","Kekaisaran"],["Church","Gereja"],["City","Kota"],["Village","Desa"],["Mine","Tambang"],["Port","Pelabuhan"],["Ruins","Reruntuhan"],["What should we call you?","Mau dipanggil apa?"],["So Atria knows how to greet you.","Biar Atria tahu cara menyapamu."],["Nickname","Nama panggilan"],["Welcome to Atlas","Selamat datang di Atlas"],["Your ideas deserve a world of their own. Let's build yours.","Idemu pantas punya dunianya sendiri. Yuk, kita bangun."],["Get Started","Mulai"],["Back","Kembali"],["Skip","Lewati"],["Continue","Lanjut"],["Give your world a name.","Kasih nama duniamu."],["Every great creation starts somewhere. What should we call your project?","Setiap karya besar ada awalnya. Proyekmu mau dinamai apa?"],["Project Name","Nama proyek"],["What's your vision?","Apa visimu?"],["Give your project a short motto that represents its spirit.","Tulis motto singkat yang mewakili semangat proyekmu."],["Project Motto","Motto proyek"],["Choose your creative direction.","Pilih arah kreatifmu."],["You can select multiple options.","Boleh pilih lebih dari satu."],["Comic","Komik"],["Screenplay","Skenario film"],["Script","Naskah drama"],["Short Story","Cerpen"],["Worldbuilding","Membangun dunia"],["Academic Writing / Thesis","Tulisan akademik / Skripsi"],["Other","Lainnya"],["Ready to begin?","Siap mulai?"],["Here is your world.","Ini duniamu."],["No motto yet","Belum ada motto"],["Start Your World","Mulai Duniamu"],["Meet Atria","Kenalin, Atria"],["Your digital partner who helps track your work and keeps you company while you create.","Partner digitalmu yang bantu track pekerjaan dan nemenin kamu berkarya."],["Continue on","Lanjutkan"],["Your World Awaits.","Duniamu Sudah Menunggu."],["Your map is ready, your ideas have a home, and your journey starts here. There's so much more to discover.","Petamu siap, idemu punya rumah, dan perjalananmu mulai dari sini. Masih banyak yang bisa kamu jelajahi."],["Explore Atlas","Jelajahi Atlas"],["You can always explore Atlas at your own pace.","Jelajahi Atlas santai aja, sesuai ritmemu."],["Take Atlas With You","Bawa Atlas ke Mana Aja"],["Keep your creative world just one tap away. Add Atlas to your home screen for a more app-like experience.","Duniamu cukup sekali tap. Tambahkan Atlas ke layar utama biar terasa seperti aplikasi."],["All files are stored locally on your device. No data is uploaded at all.","Semua file tersimpan lokal di perangkatmu. Tidak ada data yang diunggah sama sekali."],["Install Atlas","Pasang Atlas"],["Maybe Later","Nanti Aja"],["Open your browser menu (⋮ or the Share button) and choose “Add to Home screen”.","Buka menu browser (⋮ atau tombol Bagikan), lalu pilih “Tambahkan ke layar utama”."],["Atlas tour","Tur Atlas"],["WELCOME","SELAMAT DATANG"],["TO","UNTUK"],["with love","dengan sayang"],["I'm here to help you organize your work, track your progress, and keep every plan on course.","Aku di sini untuk membantumu mengatur pekerjaan, memantau progres, dan menjaga setiap rencana tetap terarah."],["Let's grow and achieve more together. Here's a little gift from me to start our journey!","Mari tumbuh dan capai lebih banyak hal bersama. Ini hadiah kecil dariku untuk memulai perjalanan kita!"],["Name your world and motto.\nHappy with it? Tap Confirm","Kasih judul dan motto duniamu.\nUdah pas? Tap Confirm"],["Change the title here","Ganti judulnya di sini"],["This is your home.\nOpen the gear","Ini rumahmu.\nBuka roda giginya, yuk"],["Now, peek at your map","Sekarang, intip petamu"],["Your map is in place!","Petamu udah terpasang!"],["Upload your map here","Upload petamu di sini"],["No map yet?\nJust tap Confirm","Belum punya?\nTap Confirm aja"],["Upload your own map here","Upload map-mu sendiri di sini"],["Got a dream map?\nOpen this first","Punya peta impian?\nBuka ini dulu"],["What's your first character's name?","Siapa nama tokoh pertamamu?"],["Your world is so quiet.\nLet's fill it","Duniamu masih sepi nih.\nKita isi, yuk"],["Bring a new character to life here","Lahirkan tokoh baru di sini"],["or use the name Atria","atau pakai nama Atria"],["or use the name Atlas","atau pakai nama Atlas"],["Hang on, filling it in...","Sebentar, diisiin ya..."],["Tick them so\nthey're connected","Centang dia,\nbiar mereka terhubung"],["Save, and it officially joins\nyour world","Simpan, biar resmi jadi\nbagian duniamu"],["See them over here","Lihat dia di sini"],["Here's their card.\nClose it with the arrow when you're done","Ini kartunya.\nTutup lewat panah kalau udah"],["One more time!","Sekali lagi!"],["Say hello, tap them","Kenalan dulu, tap dia"],["Let's head home first","Pulang dulu, yuk"],["Change your main character here","Ganti karakter utamamu di sini"],["Pick your character here","Pilih tokohmu di sini"],["What should your\nfirst place be called?","Mau dinamain apa\ntempat pertamamu?"],["Your character needs a home","Tokohmu butuh tempat tinggal"],["Build a new place here","Bangun tempat baru di sini"],["Look, they're connected","Lihat, mereka udah terhubung"],["tap to continue","ketuk untuk melanjutkan"],["Check, are they linked?","Cek, mereka udah nyambung?"],["Put it on the map","Taruh dia di peta"],["Your new place is waiting here","Tempat barumu nunggu di sini"],["Pick any category","Pilih kategori sesukamu"],["Tap its name","Tap namanya"],["Want to move it?\nOpen the lock","Mau pindah rumah?\nBuka gemboknya"],["Move your place around","Geser tempatmu sesukamu"],["Happy there?\nLock it here","Udah pas?\nKunci di sini"],["Your stories are written here","Ceritamu ditulis di sini"],["Save your manuscript","Simpan naskahmu"],["Type \"Welcome\"\nas the title","Ketik \"Welcome\"\njadi judulnya"],["Start a new manuscript","Mulai naskah baru"],["Open a blank page","Buka lembar kosongmu"],["Someone's waiting for you","Ada yang nunggu kamu"],["All done.\nTap Done","Udah jadi.\nTap Selesai"],["Atria is writing for you...","Atria lagi nulis buat kamu..."],["Swipe left\nto turn the page","Geser ke kiri\nbuat balik halaman"],["Close it here","Tutup di sini"],["Tap edit,\nAtria wants to write","Tap edit,\nAtria mau nulis"],["Open Chapter 1","Buka Chapter 1"],["So close! It has to be\n\"Atria welcome note\"","Hampir! Namanya harus\n\"Atria welcome note\""],["Tap the pencil and rename it\n\"Atria welcome note\"","Tap pensil, ganti namanya jadi\n\"Atria welcome note\""],["Add your first chapter","Tambah chapter pertamamu"],["Tap the box\nto stamp it","Tap kotaknya\nbuat stempel"],["Claim your gift","Klaim hadiah"],["Welcome Gift from Atria!","Welcome Gift dari Atria!"],["Open","Buka"]]);
  PAIRS.push(...[["For an elderly patient who struggles with jar lids.","Buat pasien lansia yang susah buka tutup toples."],["So our clinic team can keep field bandages neatly sealed.","Biar tim klinik bisa nyimpen perban lapangan dengan rapat."],["To hold patient reference notes during consultations.","Buat megang catatan referensi pasien waktu konsultasi."],["A little green herb pot makes the clinic desk feel calmer.","Pot herbal hijau kecil bikin meja klinik terasa lebih adem."],["So the cables on my soldering bench stop turning into noodles!","Biar kabel di meja solderku gak berubah jadi mie lagi!"],["Testing a humidity sensor box for the greenhouse corner.","Lagi ngetes kotak sensor kelembapan buat pojok rumah kaca."],["Custom keycaps make late-night coding ten times cooler!","Keycap custom bikin ngoding malam sepuluh kali lebih keren!"],["Need a sturdy phone dock for watching teardown tutorials.","Butuh dudukan HP yang kokoh buat nonton tutorial bongkar pasang."],["Need a lightweight frame before weekend FPV races!","Butuh frame yang ringan sebelum balapan FPV akhir pekan!"],["Keeping my aerial camera steady on sharp turns.","Biar kamera udaraku tetap stabil di tikungan tajam."],["Housing for our wind-speed telemetry rig.","Rumah buat rangkaian telemetri pengukur angin kami."],["Taming LiPo charger leads at the club hangar.","Buat ngerapiin kabel charger LiPo di hanggar klub."],["For executive video demos in our investor meeting room.","Buat demo video eksekutif di ruang rapat investor."],["Prototype enclosure for our upcoming smart-office pilot.","Casing prototipe buat uji coba kantor pintar kami nanti."],["Minimalist accent lighting for the lounge desk.","Lampu aksen minimalis buat meja lounge."],["Branded mechanical desk display piece.","Pajangan meja mekanis dengan branding kami."],["Helping my neighbor open medicine bottles comfortably.","Biar tetanggaku bisa buka botol obat dengan nyaman."],["Replacing a snapped hinge on an old workshop brace.","Ganti engsel patah di penyangga bengkel lama."],["Keeping my soldering station neat for once.","Biar meja solderku rapi, sekali ini aja."],["Checking customer repair videos hands-free.","Buat ngecek video reparasi pelanggan tanpa dipegang."],["Testing soft-curve handles for wrist comfort.","Lagi ngetes gagang lengkung biar pergelangan nyaman."],["Correcting neck angle during long tablet sketching sessions.","Biar leher gak miring waktu sketsa lama di tablet."],["Biophilic studio desk sample for a wellness client.","Sampel meja studio bernuansa alam buat klien wellness."],["Soft diffused evening glow without eye strain.","Cahaya sore yang lembut tanpa bikin mata capek."],["Sculpting shortcut keys for my pixel art tablet.","Bikin tombol pintas custom buat tablet pixel art-ku."],["Warm mood lighting while drawing cozy night scenes.","Lampu hangat buat nemenin gambar suasana malam yang cozy."],["Tiny desk companion so I feel less lonely during crunches.","Teman meja mungil biar gak kesepian pas lembur."],["Prop for keeping my color-palette references visible.","Penyangga biar referensi palet warnaku selalu kelihatan."],["My campus rover needs a backup mini scout frame!","Rover kampusku butuh frame scout mini cadangan!"],["Testing high-torque servo gears before finals week.","Ngetes roda gigi servo torsi tinggi sebelum minggu ujian."],["My ultrasonic sensor fell off twice… needs a real shell.","Sensor ultrasonikku copot dua kali… butuh casing beneran."],["Professor roasted my tangled breadboard wires again.","Dosenku ngomelin kabel breadboard yang kusut lagi."],["Growing fresh basil & mint right by the bakery window!","Mau nanam basil & mint segar di dekat jendela toko roti!"],["Holding tablet recipes while my hands are covered in flour.","Buat megang resep di tablet waktu tangan penuh tepung."],["Cute cozy glow for our weekend dessert counter.","Cahaya imut dan hangat buat meja dessert akhir pekan."],["Tidying our café espresso corner power cords.","Mau ngerapiin kabel di pojok espresso kafe kami."],["Needs rugged casing for dusty hilltop weather logging.","Butuh casing tangguh buat pencatat cuaca di bukit berdebu."],["Reinforced bracket for our heavy tripod rig.","Bracket yang diperkuat buat rig tripod kami yang berat."],["Quick mapping flights over rough terrain.","Buat penerbangan pemetaan cepat di medan yang berat."],["Compact backup kit for trail surveys.","Kit cadangan ringkas buat survei jalur."],["Need neat studio gear for my mixing desk.","Butuh perlengkapan studio yang rapi buat meja mixing-ku."],["A cute helper to keep my tablet area tidy.","Pembantu imut biar area tabletku tetap rapi."],["Sturdy parts for my repair bench!","Part yang kuat buat meja reparasiku!"],["Looking to hold my seedling labels and pots.","Buat naruh label bibit dan pot-potku."],["Building a slick ergonomic dev desk!","Lagi bangun meja developer yang ergonomis dan keren!"],["Want pretty display accents for my flower shop.","Mau aksen pajangan cantik buat toko bungaku."],["Custom mounts for my weekend RC track!","Dudukan custom buat lintasan RC akhir pekanku!"],["Helps keep kitchen timers and notes handy.","Biar timer dapur dan catatan gampang dijangkau."],["Clean geometric pieces for my drafting desk.","Potongan geometris yang bersih buat meja gambarku."],["Adds warm charm to our reading corner!","Nambah suasana hangat di pojok baca kami!"],["Demo parts for my weekend robotics class.","Part demo buat kelas robotik akhir pekanku."],["Organizing tiny tools and ring trays.","Buat ngerapiin alat kecil dan nampan cincin."],["Backup rig parts for an aerial shoot!","Part rig cadangan buat pemotretan udara!"],["Handy clips and holders for clinic shifts.","Klip dan holder praktis buat shift di klinik."],["Needs crisp tolerances for my repair bench.","Butuh ukuran yang presisi buat meja reparasiku."],["Statement desk pieces for client staging!","Pajangan meja yang mencolok buat penataan klien!"],["Sleek desk kits for our new studio office.","Set meja yang ramping buat kantor studio baru kami."],["Display stands for my glaze test tiles.","Dudukan pajangan buat ubin uji glasirku."],["Testing structural lightness for capstone!","Ngetes seberapa ringan strukturnya buat tugas akhir!"],["Custom mounts for my synth & cable wall.","Dudukan custom buat dinding synth & kabelku."],["Meet at Town Hall (COD)","COD di balai kota"],["Scan the QR code to transfer to","Gunakan kode QR untuk transfer ke"],["COD can only start from home or your shopfront.","COD bisa berangkat dari rumah atau ruko."],["Marketplace Seller","Penjual Marketplace"]]);
  const TO_ID = new Map(PAIRS);
  const TO_EN = new Map();
  PAIRS.forEach(([en, id]) => { if (!TO_EN.has(id)) TO_EN.set(id, en); });
  Object.entries(CHAT_TO_ID).forEach(([en, id]) => TO_ID.set(en, id));
  Object.entries(STAFF_TO_ID).forEach(([en, id]) => TO_ID.set(en, id));
  // Reverse chat & staff maps (for switching back to EN if anything was stored in ID)
  Object.entries(CHAT_TO_ID).forEach(([en, id]) => { if (!TO_EN.has(id)) TO_EN.set(id, en); });
  Object.entries(STAFF_TO_ID).forEach(([en, id]) => { if (!TO_EN.has(id)) TO_EN.set(id, en); });

  // Word/term replacements for mixed strings (e.g. "Cheese Toast", "1x Milk", "Bahan kurang untuk Cheese Pizza: ...")
  const TERM_TO_ID = [
    ['Bread, Pancake & Pizza', 'Roti, Pancake & Pizza'],
    ['Prep Ingredients (2-Step)', 'Bahan Olahan (Buat Dulu)'],
    ['Kitchen Counter (Seasonings, Flour & Yeast)', 'Kitchen Counter (Bumbu, Tepung & Ragi)'],
    ['Noodles & Ramen', 'Mie & Ramen'],
    ['Soups & Stews', 'Sup & Kuah'],
    ['Rice & Eggs', 'Nasi & Telur'],
    ['Main Dishes & Veggies', 'Lauk & Sayur'],
    ['Desserts & Frozen', 'Dessert & Beku'],
    ['Milk Ice Cream', 'Es Krim Susu'],
    ['Fruit Ice Cream', 'Es Krim Buah'],
    ['Sweet Iced Tea', 'Es Teh Manis'],
    ['Iced Milk Coffee', 'Es Kopi Susu'],
    ['Iced Lemonade', 'Es Lemon Segar'],
    ['Hot Chocolate', 'Cokelat Panas'],
    ['Iced Chocolate', 'Es Cokelat'],
    ['Ice Cubes', 'Es Batu'],
    ['Sweet Soy Sauce', 'Kecap Manis'],
    ['Oyster Sauce', 'Saus Tiram'],
    ['White Pepper', 'Merica'],
    ['Wheat Flour', 'Tepung Terigu'],
    ['Tea Leaves', 'Daun Teh'],
    ['Coffee Beans', 'Biji Kopi'],
    ['Matcha Powder', 'Bubuk Matcha'],
    ['Cocoa Powder', 'Bubuk Cokelat'],
    ['Drinking Water', 'Air Minum'],
    ['Tomato Sauce', 'Saus Tomat'],
    ['Cheese', 'Keju'], ['Milk', 'Susu'], ['Flour', 'Tepung Terigu'], ['Yeast', 'Ragi'],
    ['Butter', 'Mentega'], ['Water', 'Air'], ['Bread', 'Roti'], ['Noodles', 'Mie'],
    ['Garlic', 'Bawang Putih'], ['Shallot', 'Bawang Merah'], ['Chili', 'Cabai'],
    ['Ginger', 'Jahe'], ['Turmeric', 'Kunyit'], ['Lemongrass', 'Serai'],
    ['Tomato', 'Tomat'], ['Carrot', 'Wortel'], ['Potato', 'Kentang'], ['Spinach', 'Bayam'],
    ['Mushroom', 'Jamur'], ['Cabbage', 'Kubis'], ['Chicken', 'Ayam'], ['Beef', 'Sapi'],
    ['Shrimp', 'Udang'], ['Fish', 'Ikan'], ['Egg', 'Telur'], ['Tofu', 'Tahu'],
    ['Rice', 'Nasi'], ['Salt', 'Garam'], ['Sugar', 'Gula'],
    ['Ice Cream', 'Es Krim'], ['Soup', 'Sup'],
    ['Buy from Cash', 'Bayar dari Kas'], ['Register Cash', 'Kas Toko'],
    ['At door of ', 'Di pintu '], ['CRAVING', 'NGIDAM'],
    ['Locked:', 'Terkunci:'], ['Starter', 'Awal']
  ];
  const TERM_TO_EN = [
    ['Bahan Olahan (Buat Dulu)', 'Prep Ingredients (2-Step)'],
    ['Roti, Pancake & Pizza', 'Bread, Pancake & Pizza'],
    ['Kitchen Counter (Bumbu, Tepung & Ragi)', 'Kitchen Counter (Seasonings, Flour & Yeast)'],
    ['Mie & Ramen', 'Noodles & Ramen'],
    ['Sup & Kuah', 'Soups & Stews'],
    ['Nasi & Telur', 'Rice & Eggs'],
    ['Lauk & Sayur', 'Main Dishes & Veggies'],
    ['Dessert & Beku', 'Desserts & Frozen'],
    ['Es Krim Susu', 'Milk Ice Cream'],
    ['Es Krim Buah', 'Fruit Ice Cream'],
    ['Es Teh Manis', 'Sweet Iced Tea'],
    ['Es Kopi Susu', 'Iced Milk Coffee'],
    ['Es Lemon Segar', 'Iced Lemonade'],
    ['Cokelat Panas', 'Hot Chocolate'],
    ['Es Cokelat', 'Iced Chocolate'],
    ['Es Batu', 'Ice Cubes'],
    ['Kecap Manis', 'Sweet Soy Sauce'],
    ['Saus Tiram', 'Oyster Sauce'],
    ['Tepung Terigu', 'Wheat Flour'],
    ['Daun Teh', 'Tea Leaves'],
    ['Biji Kopi', 'Coffee Beans'],
    ['Bubuk Matcha', 'Matcha Powder'],
    ['Bubuk Cokelat', 'Cocoa Powder'],
    ['Air Minum', 'Drinking Water'],
    ['Saus Tomat', 'Tomato Sauce'],
    ['Bawang Putih', 'Garlic'],
    ['Bawang Merah', 'Shallot'],
    ['Pancake Polos', 'Plain Pancake'],
    ['Roti Tawar', 'Sliced Bread'],
    ['Mie Segar', 'Fresh Noodles'],
    ['Roti Bakar Keju', 'Cheese Toast'],
    ['Roti Bakar', 'Sweet Toast'],
    ['Pizza Keju', 'Cheese Pizza'],
    ['Pizza Jamur Keju', 'Mushroom Pizza'],
    ['Mie Kuah Telur', 'Egg Noodle Soup'],
    ['Mie Keju Pedas', 'Spicy Cheese Noodles'],
    ['Mie Goreng', 'Fried Noodles'],
    ['Mie Ayam', 'Chicken Noodles'],
    ['Mie Jamur', 'Mushroom Noodles'],
    ['Mie Udang', 'Shrimp Noodles'],
    ['Ramen Susu', 'Milk Ramen'],
    ['Nasi Goreng', 'Fried Rice'],
    ['Sup Sayur', 'Vegetable Soup'],
    ['Telur Dadar', 'Omelette'],
    ['Telur Balado', 'Chili Egg'],
    ['Ayam Panggang', 'Grilled Chicken'],
    ['Ikan Bakar', 'Grilled Fish'],
    ['Udang Asam', 'Chili Shrimp'],
    ['Tumis Jamur', 'Sauteed Mushrooms'],
    ['Salad Segar', 'Fresh Salad'],
    ['Kentang Panggang', 'Baked Potato'],
    ['Soto Ayam', 'Chicken Soup'],
    ['Rendang Sapi', 'Beef Rendang'],
    ['Rawon Sapi', 'Beef Stew'],
    ['Kopi Panas', 'Hot Coffee'],
    ['Teh Jahe', 'Ginger Tea'],
    ['Smoothie Buah', 'Berry Smoothie'],
    ['Pergi ke Salon', 'Go to Salon'],
    ['Apakah ini masih ada?', 'Is this still available?'],
    ['Nggak dulu', 'Maybe later'],
    ['COD di balai kota', 'Meet at Town Hall (COD)'],
    ['← Kembali', '← Back'],
    ['Datang ke tempat', 'Visit property'],
    ['Belum ada barang.', 'No items yet.'],
    ['Atur task baru', 'Assign new task'],
    ['Bayar Sekarang', 'Pay Now'],
    ['Gunakan kode QR untuk transfer ke', 'Use this QR code to transfer to'],
    ['Butuh Resin UV Printer', 'Requires Resin UV Printer'],
    ['Butuh Metal 3D Printer', 'Requires Metal 3D Printer'],
    ['Butuh Properti Lv.2+', 'Requires Property Lv.2+'],
    ['Butuh Properti Lv.4+', 'Requires Property Lv.4+'],
    ['Bahan kurang untuk ', 'Missing ingredients for '],
    ['Terkunci:', 'Locked:'],
    ['Di pintu ', 'At door of '],
    ['Dalam perjalanan ke toko.', 'On the way to the shop.'],
    ['Siap diambil di pintu toko!', 'Ready at the shop door!'],
    ['NGIDAM', 'CRAVING'],
    ['Keju', 'Cheese'], ['Susu', 'Milk'], ['Tepung', 'Flour'], ['Ragi', 'Yeast'],
    ['Air', 'Water'], ['Roti', 'Bread'], ['Mie', 'Noodles'], ['Cabai', 'Chili'],
    ['Jahe', 'Ginger'], ['Kunyit', 'Turmeric'], ['Serai', 'Lemongrass'],
    ['Tomat', 'Tomato'], ['Wortel', 'Carrot'], ['Kentang', 'Potato'],
    ['Bayam', 'Spinach'], ['Jamur', 'Mushroom'], ['Kubis', 'Cabbage'],
    ['Telur', 'Egg'], ['Ayam', 'Chicken'], ['Sapi', 'Beef'], ['Ikan', 'Fish'],
    ['Udang', 'Shrimp'], ['Tahu', 'Tofu'], ['Nasi', 'Rice'], ['Buah', 'Berries'],
    ['Garam', 'Salt'], ['Gula', 'Sugar'], ['Merica', 'Pepper'],
    ['Panci', 'Pot'], ['Wajan', 'Wok'], ['Panggangan', 'Grill'], ['Pisau', 'Knife'],
    ['Teh', 'Tea'], ['Kopi', 'Coffee'], ['Cokelat', 'Chocolate'],
    ['Masakan Gosong', 'Burnt Dish'], ['Kas Toko', 'Register Cash'],
    ['Kulkas', 'Fridge'], ['Dapur', 'Kitchen'], ['Gudang', 'Warehouse'],
    ['Etalase', 'Showcase'], ['Kasir', 'Register'], ['Staf', 'Staff'],
    ['Pesanan', 'Orders'], ['Keranjang', 'Cart'], ['Pengiriman', 'Deliveries']
  ];

  // Safe word-boundary replacement for short words so we never break substrings (e.g. "Air" inside "Airframe")
  const WORD_RE_CACHE = new Map();
  function replaceTerm(str, from, to) {
    if (!str.includes(from)) return str;
    if (/^[A-Za-z]{1,6}$/.test(from)) {
      let re = WORD_RE_CACHE.get(from);
      if (!re) { re = new RegExp(`\\b${from}\\b`, 'g'); WORD_RE_CACHE.set(from, re); }
      return str.replace(re, to);
    }
    return str.split(from).join(to);
  }

  function tr(str, lang) {
    if (!str || typeof str !== 'string') return str;
    const trim = str.trim();
    if (!trim) return str;
    const lg = lang || (typeof localStorage !== 'undefined' && localStorage.getItem('atria_lang') === 'id' ? 'id' : 'en');
    const exact = lg === 'id' ? TO_ID : TO_EN;
    if (exact.has(trim)) return str.replace(trim, exact.get(trim));
    if (trim.startsWith('● ')) {
      const bare = trim.slice(2).trim();
      if (exact.has(bare)) return str.replace(bare, exact.get(bare));
    }
    if (lg === 'id') {
      for (const [re, rep] of ID_TEMPLATES) {
        if (re.test(trim)) return str.replace(trim, trim.replace(re, rep));
      }
      // Also translate client prefix/substrings cleanly
      let out = str;
      for (const [a, b] of TERM_TO_ID) out = replaceTerm(out, a, b);
      return out;
    } else {
      let out = str;
      for (const [a, b] of TERM_TO_EN) out = replaceTerm(out, a, b);
      return out;
    }
  }

  let busy = false;
  function apply(root, lang) {
    if (busy || !root || typeof document === 'undefined' || !document.createTreeWalker) return;
    busy = true;
    try {
      const lg = lang || (localStorage.getItem('atria_lang') === 'id' ? 'id' : 'en');
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      let node;
      while ((node = walker.nextNode())) {
        const p = node.parentNode;
        if (!p || p.nodeName === 'SCRIPT' || p.nodeName === 'STYLE' || p.nodeName === 'TEXTAREA') continue;
        const orig = node.__atriaOrig ?? node.nodeValue;
        const next = tr(orig, lg);
        if (node.nodeValue !== next) {
          if (node.__atriaOrig == null) node.__atriaOrig = orig;
          node.nodeValue = next;
        }
      }
      // Also translate input placeholders
      if (root.querySelectorAll) {
        root.querySelectorAll('input[placeholder],textarea[placeholder]').forEach(el => {
          const orig = el.__atriaPhOrig ?? el.getAttribute('placeholder') ?? '';
          const next = tr(orig, lg);
          if (el.getAttribute('placeholder') !== next) {
            if (el.__atriaPhOrig == null) el.__atriaPhOrig = orig;
            el.setAttribute('placeholder', next);
          }
        });
      }
    } finally {
      busy = false;
    }
  }

  return { tr, apply, PAIRS, CHAT_TO_ID, STAFF_TO_ID };
})();
