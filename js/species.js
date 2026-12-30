// =====================================================================
// LAST CAMPFIRE - Real-World Boreal/Taiga Botanical & Survival Catalog
// 20 Authentic Entries: 8 Regular Woods, 2 Special Woods, 8 Regular Foods, 2 Special Foods
// =====================================================================

export const SPECIES = {
  // ===========================
  // WOOD SPECIES (10)
  // ===========================
  paper_birch: {
    id: "paper_birch",
    category: "wood",
    rarity: "regular",
    group: "resilient",
    image: "assets/species/paper_birch.png",
    name: { id: "Birch Kertas", en: "Paper Birch" },
    latin: "Betula papyrifera",
    taxonomy: { id: "Betulaceae • Pohon Peluruh Boreal", en: "Betulaceae • Boreal Deciduous Tree" },
    fact: {
      id: "Kulit luarnya mengandung senyawa triterpena betulin dan minyak alami yang tahan air sehingga tetap menyala meski basah tertimpa salju, namun kayunya tipis dan cepat habis terbakar.",
      en: "Its outer bark is rich in waterproof betulin oils that ignite even when wet with snow, though the light wood itself burns out rapidly."
    },
    immediatePlus: { id: "Ambil 2 unit (3 dengan Kapak)", en: "Gather 2 units (3 with Axe)" },
    immediateMinus: { id: "Bawa >= 3 unit: -1 poin gerak saat dadu", en: "Carrying >= 3: -1 move point on roll" },
    delayedPlus: { id: "Setor segar: +2 Fuel & +2 Poin", en: "Deliver fresh: +2 Fuel & +2 Points" },
    delayedMinus: { id: "Lembap setelah 2 malam (turun jadi +1 Fuel & +1 Poin)", en: "Dampens after 2 nights (drops to +1 Fuel & +1 Pt)" },
    rules: {
      gatherBase: 2,
      axeBonus: 1,
      fuel: 2,
      dampFuel: 1,
      points: 2,
      shelfLife: 2,
      heavyThreshold: 3
    }
  },

  black_spruce: {
    id: "black_spruce",
    category: "wood",
    rarity: "regular",
    group: "resilient",
    image: "assets/species/black_spruce.png",
    name: { id: "Spruce Hitam", en: "Black Spruce" },
    latin: "Picea mariana",
    taxonomy: { id: "Pinaceae • Konifer Taiga", en: "Pinaceae • Taiga Conifer" },
    fact: {
      id: "Konifer dominan hutan taiga yang tumbuh sangat lambat di atas tanah gambut beku; serat kayunya padat dan penuh getah resin yang menghasilkan bara panas tahan lama.",
      en: "A dominant taiga conifer that grows slowly over frozen peatlands; its dense, resin-rich grain produces long-lasting, high-heat embers."
    },
    immediatePlus: { id: "Tahan simpan selamanya di tas", en: "Keeps indefinitely in bag" },
    immediateMinus: { id: "Berat: ambil 1 unit (2 dgn Kapak) & -1 poin gerak saat dibawa", en: "Heavy: gather 1 (2 w/ Axe) & -1 move point carried" },
    delayedPlus: { id: "Setor: +2 Fuel & +2 Poin", en: "Deliver: +2 Fuel & +2 Points" },
    delayedMinus: { id: "Api penuh (10/10): asap pekat, hanya +1 Poin", en: "Full fire (10/10): thick smoke, only +1 Point" },
    rules: {
      gatherBase: 1,
      axeBonus: 1,
      fuel: 2,
      points: 2,
      shelfLife: null,
      heavyThreshold: 1,
      noBonusAtMaxFire: true
    }
  },

  tamarack_larch: {
    id: "tamarack_larch",
    category: "wood",
    rarity: "regular",
    group: "specialized",
    image: "assets/species/tamarack_larch.png",
    name: { id: "Larch Amerika", en: "Tamarack Larch" },
    latin: "Larix laricina",
    taxonomy: { id: "Pinaceae • Konifer Gugur Daun", en: "Pinaceae • Deciduous Conifer" },
    fact: {
      id: "Salah satu dari sedikit konifer yang menggugurkan jarumnya setiap musim dingin; kayunya sangat keras, tahan busuk, dan memiliki nilai kalor pembakaran tertinggi di taiga.",
      en: "One of the few conifers that sheds its needles each winter; its rot-resistant heartwood delivers one of the highest heat values in the taiga."
    },
    immediatePlus: { id: "Tidak membusuk & tanpa beban gerak", en: "Never spoils & no movement penalty" },
    immediateMinus: { id: "Kayu sangat keras: hanya 1 unit (2 dgn Kapak)", en: "Very hard timber: only 1 unit (2 w/ Axe)" },
    delayedPlus: { id: "Kalor tinggi: +2 Fuel & +2 Poin per batang", en: "High calorific value: +2 Fuel & +2 Points each" },
    delayedMinus: { id: "Sangat diincar pencuri (Steal)", en: "Prime target for rival Steal actions" },
    rules: {
      gatherBase: 1,
      axeBonus: 1,
      fuel: 2,
      points: 2,
      shelfLife: null
    }
  },

  quaking_aspen: {
    id: "quaking_aspen",
    category: "wood",
    rarity: "regular",
    group: "specialized",
    image: "assets/species/quaking_aspen.png",
    name: { id: "Poplar Gemetar", en: "Quaking Aspen" },
    latin: "Populus tremuloides",
    taxonomy: { id: "Salicaceae • Pohon Pionir Utara", en: "Salicaceae • Northern Pioneer Tree" },
    fact: {
      id: "Pohon berbatang lunak yang mudah ditebang dengan peralatan sederhana, tetapi kayu segarnya memiliki kadar air di atas 45% sehingga berasap tebal dan sulit menyala.",
      en: "A soft-wooded tree easy to harvest with basic tools, yet its green wood holds over 45% moisture, producing heavy smoke and minimal heat."
    },
    immediatePlus: { id: "Mudah dipanen: ambil 3 unit sekaligus tanpa Kapak", en: "Easy harvest: gather 3 units at once without Axe" },
    immediateMinus: { id: "Cepat memenuhi kapasitas tas kayu", en: "Fills wood carry capacity quickly" },
    delayedPlus: { id: "Kayu Shelter (1 unit Builder) & mengering di Api/Shelter (+1 Fuel/+1 Poin)", en: "Shelter wood (1 unit Builder) & dries at Fire/Shelter (+1 Fuel/+1 Pt)" },
    delayedMinus: { id: "Kayu basah: +0 Fuel & +0 Poin jika disetor ke Api Unggun", en: "Green wet wood: +0 Fuel & +0 Pts if fed to Campfire" },
    rules: {
      gatherBase: 3,
      axeBonus: 0,
      fuel: 0,
      driedFuel: 1,
      points: 0,
      shelfLife: null,
      builderOneWoodShelter: true,
      canDryAtWarmth: true
    }
  },

  jack_pine: {
    id: "jack_pine",
    category: "wood",
    rarity: "regular",
    group: "specialized",
    image: "assets/species/jack_pine.png",
    name: { id: "Pinus Jack", en: "Jack Pine" },
    latin: "Pinus banksiana",
    taxonomy: { id: "Pinaceae • Konifer Serotinous", en: "Pinaceae • Serotinous Conifer" },
    fact: {
      id: "Konifer taiga Amerika Utara yang kerucut bijinya tersegel resin dan baru terbuka oleh panas api; kayunya kaya getah sehingga memercik keras saat terbakar.",
      en: "A North American taiga pine whose resin-sealed cones open only with fire heat; its pitch-heavy wood pops and sparks violently when burned."
    },
    immediatePlus: { id: "Ambil 2 unit (3 dengan Kapak), tanpa beban gerak", en: "Gather 2 units (3 w/ Axe), no carry penalty" },
    immediateMinus: { id: "Getah lengket: tanpa Kapak, sisa poin gerak habis", en: "Sticky pitch: without Axe, remaining move points end" },
    delayedPlus: { id: "Setor: +1 Fuel/+1 Poin (Api <= 4: +2 Fuel & +2 Poin)", en: "Deliver: +1 Fuel/+1 Pt (Fire <= 4: +2 Fuel & +2 Pts)" },
    delayedMinus: { id: "Api besar (>= 8): percikan bara -1 HP (kecuali Builder)", en: "High fire (>= 8): sparks deal -1 HP (except Builder)" },
    rules: {
      gatherBase: 2,
      axeBonus: 1,
      fuel: 1,
      lowFireFuel: 2,
      points: 1,
      shelfLife: null,
      stickyNoAxe: true,
      sparkHighFire: true
    }
  },

  balsam_fir: {
    id: "balsam_fir",
    category: "wood",
    rarity: "regular",
    group: "specialized",
    image: "assets/species/balsam_fir.png",
    name: { id: "Fir Balsam", en: "Balsam Fir" },
    latin: "Abies balsamea",
    taxonomy: { id: "Pinaceae • Cemara Subarktik", en: "Pinaceae • Subarctic Fir" },
    fact: {
      id: "Cemara khas hutan utara yang kulit batangnya memiliki kantung getah bening (Canada balsam) bersifat antiseptik alami untuk luka, namun kayunya lunak dan cepat lembap.",
      en: "A northern fir whose bark blisters hold clear Canada balsam resin—a natural antiseptic for wounds—though its soft wood absorbs snow moisture fast."
    },
    immediatePlus: { id: "Ambil 2 unit & getah antiseptik pulihkan +1 HP (1x/petak)", en: "Gather 2 units & antiseptic resin heals +1 HP (1x/tile)" },
    immediateMinus: { id: "Menyerap salju dalam 2 malam (turun jadi 0 Fuel & 0 Poin)", en: "Soaks snow in 2 nights (drops to 0 Fuel & 0 Pts)" },
    delayedPlus: { id: "Setor segar: +1 Fuel & +1 Poin", en: "Deliver fresh: +1 Fuel & +1 Point" },
    delayedMinus: { id: "Bermalam di luar Api tanpa Pisau: dadu 1–2 = -1 HP", en: "Overnight outside Fire w/o Knife: roll 1–2 = -1 HP" },
    rules: {
      gatherBase: 2,
      axeBonus: 1,
      fuel: 1,
      dampFuel: 0,
      points: 1,
      shelfLife: 2,
      firstHarvestHeal: 1,
      predatorRollOutside: true
    }
  },

  subarctic_willow: {
    id: "subarctic_willow",
    category: "wood",
    rarity: "regular",
    group: "resilient",
    image: "assets/species/subarctic_willow.png",
    name: { id: "Dedalu Subarktik", en: "Subarctic Willow" },
    latin: "Salix alaxensis",
    taxonomy: { id: "Salicaceae • Perdu Tepian Sungai", en: "Salicaceae • Riparian Shrub-Tree" },
    fact: {
      id: "Spesies willow lentur di tepian sungai beku Alaska dan Kanada; kulit cabangnya mengandung salisin pereda nyeri alami dan rangkanya ideal untuk tempat berlindung.",
      en: "A flexible willow along frozen Alaskan and Canadian rivers; its bark contains natural pain-relieving salicin and its branches make ideal shelter frames."
    },
    immediatePlus: { id: "Ambil 2 unit (3 dgn Kapak) & 1 unit cukup bangun Shelter", en: "Gather 2 (3 w/ Axe) & 1 unit builds a Shelter for anyone" },
    immediateMinus: { id: "Kayu ringan berkalori rendah", en: "Lightweight low-calorific wood" },
    delayedPlus: { id: "Setor: +1 Fuel & +1 Poin", en: "Deliver: +1 Fuel & +1 Point" },
    delayedMinus: { id: "Tidak memberi bonus bahan bakar ekstra", en: "No extra fuel bonus" },
    rules: {
      gatherBase: 2,
      axeBonus: 1,
      fuel: 1,
      points: 1,
      shelfLife: null,
      anyOneWoodShelter: true
    }
  },

  grey_alder: {
    id: "grey_alder",
    category: "wood",
    rarity: "regular",
    group: "resilient",
    image: "assets/species/grey_alder.png",
    name: { id: "Alder Abu-abu", en: "Grey Alder" },
    latin: "Alnus incana",
    taxonomy: { id: "Betulaceae • Penambat Nitrogen Boreal", en: "Betulaceae • Boreal Nitrogen-Fixer" },
    fact: {
      id: "Pohon tepian sungai boreal yang kayunya padat dan menghasilkan asap bersih kaya senyawa fenolik, secara tradisional digunakan untuk mengasapi dan mengawetkan makanan.",
      en: "A boreal streamside tree whose dense wood produces clean, phenolic-rich smoke traditionally used to cure and preserve trail rations."
    },
    immediatePlus: { id: "Ambil 2 unit (3 dgn Kapak) & tahan simpan selamanya", en: "Gather 2 (3 w/ Axe) & keeps indefinitely" },
    immediateMinus: { id: "Bawa >= 2 unit: -1 poin gerak saat dadu", en: "Carrying >= 2: -1 move point on roll" },
    delayedPlus: { id: "Setor: +1 Fuel, +1 Poin & awetkan makanan di Api (+1R)", en: "Deliver: +1 Fuel, +1 Pt & smokes food at Fire (+1R)" },
    delayedMinus: { id: "Api kecil (<= 2): sulit menyala (+0 Fuel & +0 Poin)", en: "Dying fire (<= 2): hard to light (+0 Fuel & +0 Pts)" },
    rules: {
      gatherBase: 2,
      axeBonus: 1,
      fuel: 1,
      dyingFireFuel: 0,
      points: 1,
      shelfLife: null,
      heavyThreshold: 2,
      smokePreservesFood: true
    }
  },

  resin_fatwood: {
    id: "resin_fatwood",
    category: "wood",
    rarity: "special",
    group: "special",
    image: "assets/species/resin_fatwood.png",
    name: { id: "Teras Resin Fatwood", en: "Resin-Rich Fatwood" },
    latin: "Pinus resinosa",
    taxonomy: { id: "SPESIAL • Teras Getah Pinus Tua", en: "SPECIAL • Old-Growth Pine Heartwood" },
    fact: {
      id: "Bagian inti akar dan pangkal batang pinus tua yang jenuh getah resin alami; tahan air sepenuhnya, menyala instan di tengah badai, dan menghasilkan panas ekstrem.",
      en: "The resin-saturated heartwood of old pine stumps; completely waterproof, it ignites instantly in blizzards and burns with intense, sustained heat."
    },
    immediatePlus: { id: "Ambil 2 unit (3 dgn Kapak) tanpa beban & anti-lembap", en: "Gather 2 (3 w/ Axe) with zero weight penalty & waterproof" },
    immediateMinus: { id: "Tidak ada efek negatif", en: "No negative effects" },
    delayedPlus: { id: "Setor ke Api Unggun: +3 Fuel & +3 Poin per batang", en: "Deliver to Campfire: +3 Fuel & +3 Points per log" },
    delayedMinus: { id: "Tidak ada efek negatif", en: "No negative effects" },
    rules: {
      gatherBase: 2,
      axeBonus: 1,
      fuel: 3,
      points: 3,
      shelfLife: null,
      noNegative: true
    }
  },

  northern_white_cedar: {
    id: "northern_white_cedar",
    category: "wood",
    rarity: "special",
    group: "special",
    image: "assets/species/northern_white_cedar.png",
    name: { id: "Aras Putih Kering Alami", en: "Seasoned White Cedar" },
    latin: "Thuja occidentalis",
    taxonomy: { id: "SPESIAL • Aras Kering Angin Kutub", en: "SPECIAL • Wind-Seasoned Northern Cedar" },
    fact: {
      id: "Kayu aras utara yang mengering bertahun-tahun oleh angin dingin; sangat ringan, mengandung minyak thujaplicin anti-busuk alami, dan unggul untuk api maupun rangka shelter.",
      en: "Northern cedar naturally seasoned by arctic winds; feather-light, protected by antifungal thujaplicin oils, and prized for both steady fires and shelter frames."
    },
    immediatePlus: { id: "Ambil 2 unit, +1 poin gerak instan, & 1 unit = Shelter", en: "Gather 2, +1 instant move point, & 1 unit = Shelter" },
    immediateMinus: { id: "Tidak ada efek negatif", en: "No negative effects" },
    delayedPlus: { id: "Setor: +2 Fuel, +2 Poin & tahan susut api malam ini (-1 saja)", en: "Deliver: +2 Fuel, +2 Pts & halves tonight's fire burn (-1)" },
    delayedMinus: { id: "Tidak ada efek negatif", en: "No negative effects" },
    rules: {
      gatherBase: 2,
      axeBonus: 1,
      fuel: 2,
      points: 2,
      shelfLife: null,
      immediateMoveBonus: 1,
      anyOneWoodShelter: true,
      stabilizeFireNight: true,
      noNegative: true
    }
  },

  // ===========================
  // FOOD SPECIES (10)
  // ===========================
  lingonberry: {
    id: "lingonberry",
    category: "food",
    rarity: "regular",
    group: "resilient",
    image: "assets/species/lingonberry.png",
    name: { id: "Lingonberry", en: "Lingonberry" },
    latin: "Vaccinium vitis-idaea",
    taxonomy: { id: "Ericaceae • Beri Subarktik", en: "Ericaceae • Subarctic Berry" },
    fact: {
      id: "Beri merah subarktik yang mengandung asam benzoat tinggi sebagai pengawet alami sehingga tetap segar di bawah salju sepanjang musim dingin, namun rendah lemak.",
      en: "A subarctic red berry packed with natural benzoic acid that preserves it fresh under winter snow, though it lacks dense caloric fats."
    },
    immediatePlus: { id: "Ambil 2 unit & tidak pernah busuk di tas", en: "Gather 2 units & never spoils in bag" },
    immediateMinus: { id: "Rendah lemak untuk suhu beku ekstrem", en: "Low in fats for extreme sub-zero cold" },
    delayedPlus: { id: "Dimakan malam: +1 poin gerak di ronde berikutnya", en: "Eaten at night: +1 move point next round" },
    delayedMinus: { id: "Dimakan di luar Api Unggun: dadu 1–2 = -1 HP (kecuali Cook)", en: "Eaten outside Fire: roll 1–2 = -1 HP (except Cook)" },
    rules: {
      gatherBase: 2,
      shelfLife: null,
      nightHeal: 0,
      nextRoundMoveBonus: 1,
      outsideColdRoll: true
    }
  },

  cloudberry: {
    id: "cloudberry",
    category: "food",
    rarity: "regular",
    group: "specialized",
    image: "assets/species/cloudberry.png",
    name: { id: "Cloudberry", en: "Cloudberry" },
    latin: "Rubus chamaemorus",
    taxonomy: { id: "Rosaceae • Beri Emas Rawa Gambut", en: "Rosaceae • Peat-Bog Amber Berry" },
    fact: {
      id: "Beri emas rawa gambut kutub dengan kandungan vitamin C hingga 3–4 kali lipat jeruk, tetapi buahnya sangat lunak dan cepat terfermentasi bila disimpan terlalu lama.",
      en: "An amber arctic bog berry containing up to 3–4 times the vitamin C of oranges, yet its delicate drupelets ferment quickly if stored unpreserved."
    },
    immediatePlus: { id: "Kaya vitamin C & gula alami pemulih tubuh", en: "Rich in vitamin C & restorative natural sugars" },
    immediateMinus: { id: "Ambil 1 unit & busuk dalam 2 malam (+1 malam dgn Cook)", en: "Gather 1 unit & spoils in 2 nights (+1 night w/ Cook)" },
    delayedPlus: { id: "Dimakan malam: mencegah lapar & pulihkan +1 HP", en: "Eaten at night: prevents hunger & restores +1 HP" },
    delayedMinus: { id: "Hilang jika melewati batas umur simpan", en: "Lost if kept past shelf life" },
    rules: {
      gatherBase: 1,
      shelfLife: 2,
      nightHeal: 1
    }
  },

  reindeer_lichen: {
    id: "reindeer_lichen",
    category: "food",
    rarity: "regular",
    group: "specialized",
    image: "assets/species/reindeer_lichen.png",
    name: { id: "Lumut Rusa", en: "Reindeer Lichen" },
    latin: "Cladonia rangiferina",
    taxonomy: { id: "Cladoniaceae • Lumut Kerak (Liken) Taiga", en: "Cladoniaceae • Fruticose Taiga Lichen" },
    fact: {
      id: "Liken lantai hutan taiga kaya karbohidrat kompleks (lichenin) yang bergizi setelah direbus atau dinetralkan, tetapi mengandung asam fumarprotocetraric dan atranorin yang pahit serta mengiritasi lambung bila dimakan mentah.",
      en: "A ground-dwelling taiga lichen rich in complex carbohydrates (lichenin) once boiled, yet it contains bitter fumarprotocetraric acid and atranorin that irritate the stomach if eaten raw."
    },
    immediatePlus: { id: "Melimpah: ambil 3 unit & tahan simpan selamanya", en: "Plentiful: gather 3 units & keeps indefinitely" },
    immediateMinus: { id: "Asam fumarprotocetraric pahit jika mentah", en: "Bitter fumarprotocetraric acid when raw" },
    delayedPlus: { id: "Dimakan di Api Unggun (direbus): pulihkan +1 HP", en: "Eaten at Campfire (boiled): restores +1 HP" },
    delayedMinus: { id: "Dimakan mentah di luar Api: -1 HP (kecuali Cook)", en: "Eaten raw outside Fire: -1 HP (except Cook)" },
    rules: {
      gatherBase: 3,
      shelfLife: null,
      nightHealAtFire: 1,
      rawPenaltyOutsideFire: 1
    }
  },

  siberian_pine_nuts: {
    id: "siberian_pine_nuts",
    category: "food",
    rarity: "regular",
    group: "specialized",
    image: "assets/species/siberian_pine_nuts.png",
    name: { id: "Kacang Pinus Siberia", en: "Siberian Pine Nuts" },
    latin: "Pinus sibirica",
    taxonomy: { id: "Pinaceae • Biji Kerucut Taiga", en: "Pinaceae • Taiga Cedar-Pine Seeds" },
    fact: {
      id: "Biji kerucut pinus taiga yang mengandung ~60% lemak dan protein padat energi; menjadi incaran utama beruang serta satwa hutan menjelang musim dingin.",
      en: "Energy-dense taiga pine seeds packing ~60% fats and protein; their rich aroma attracts hungry forest predators before winter dormancy."
    },
    immediatePlus: { id: "Tahan simpan selamanya & padat energi", en: "Keeps indefinitely & densely caloric" },
    immediateMinus: { id: "Sulit dikupas dari kerucut beku (hanya 1 unit)", en: "Hard to shell from frozen cones (only 1 unit)" },
    delayedPlus: { id: "Dimakan malam: +1 HP & +2 poin gerak ronde berikutnya", en: "Eaten at night: +1 HP & +2 move points next round" },
    delayedMinus: { id: "Dibawa bermalam di luar Api tanpa Pisau: dadu 1–2 = -1 HP", en: "Carried overnight outside Fire w/o Knife: roll 1–2 = -1 HP" },
    rules: {
      gatherBase: 1,
      shelfLife: null,
      nightHeal: 1,
      nextRoundMoveBonus: 2,
      predatorRollOutside: true
    }
  },

  black_crowberry: {
    id: "black_crowberry",
    category: "food",
    rarity: "regular",
    group: "resilient",
    image: "assets/species/black_crowberry.png",
    name: { id: "Crowberry Hitam", en: "Black Crowberry" },
    latin: "Empetrum nigrum",
    taxonomy: { id: "Ericaceae • Semak Tundra-Taiga", en: "Ericaceae • Tundra-Taiga Shrub" },
    fact: {
      id: "Beri hitam dari semak rendah tundra-taiga yang tetap menempel di ranting di bawah salju sepanjang musim dingin; kaya air dan antioksidan tetapi sangat rendah kalori.",
      en: "A dark berry on low tundra-taiga shrubs that clings to branches beneath snow all winter; rich in water and antioxidants but very low in calories."
    },
    immediatePlus: { id: "Sangat melimpah: ambil 3 unit & tidak pernah busuk", en: "Very abundant: gather 3 units & never spoils" },
    immediateMinus: { id: "Kandungan kalori dan gula sangat rendah", en: "Very low in calories and sugars" },
    delayedPlus: { id: "Selalu mencegah penalti kelaparan malam hari", en: "Reliably prevents night starvation penalty" },
    delayedMinus: { id: "Kurang energi: -1 poin gerak di ronde berikutnya", en: "Low energy: -1 move point on next round's roll" },
    rules: {
      gatherBase: 3,
      shelfLife: null,
      nightHeal: 0,
      nextRoundMovePenalty: 1
    }
  },

  bog_cranberry: {
    id: "bog_cranberry",
    category: "food",
    rarity: "regular",
    group: "resilient",
    image: "assets/species/bog_cranberry.png",
    name: { id: "Cranberry Rawa Utara", en: "Northern Bog Cranberry" },
    latin: "Vaccinium oxycoccos",
    taxonomy: { id: "Ericaceae • Beri Rawa Sphagnum", en: "Ericaceae • Sphagnum Bog Berry" },
    fact: {
      id: "Tumbuh di atas hamparan lumut Sphagnum subarktik dan tahan beku; kaya vitamin C serta asam organik tajam yang terasa perih di lambung jika dimakan mentah saat lemah.",
      en: "Grows across subarctic Sphagnum moss bogs and withstands hard frosts; rich in vitamin C and sharp organic acids that upset weakened stomachs if eaten raw."
    },
    immediatePlus: { id: "Ambil 2 unit & tahan simpan 4 malam", en: "Gather 2 units & keeps for 4 nights" },
    immediateMinus: { id: "Sangat asam bila dimakan dalam kondisi terluka parah", en: "Sharply acidic when eaten while badly injured" },
    delayedPlus: { id: "Dimakan di Api Unggun / Shelter: +1 poin gerak ronde depan", en: "Eaten at Fire / Shelter: +1 move point next round" },
    delayedMinus: { id: "Dimakan di luar Shelter/Api saat HP <= 2: -1 HP (kecuali Cook)", en: "Eaten outside Shelter/Fire at HP <= 2: -1 HP (except Cook)" },
    rules: {
      gatherBase: 2,
      shelfLife: 4,
      nightHeal: 0,
      nextRoundMoveBonusAtSafe: 1,
      acidicLowHpOutside: true
    }
  },

  chaga_mushroom: {
    id: "chaga_mushroom",
    category: "food",
    rarity: "regular",
    group: "specialized",
    image: "assets/species/chaga_mushroom.png",
    name: { id: "Jamur Chaga", en: "Chaga Conk Fungus" },
    latin: "Inonotus obliquus",
    taxonomy: { id: "Hymenochaetaceae • Jamur Parasit Birch", en: "Hymenochaetaceae • Parasitic Birch Conk" },
    fact: {
      id: "Jamur parasit patogenik yang menginfeksi luka pada batang pohon birch hidup, membusukkan teras kayunya selama bertahun-tahun hingga pohon mati; keras seperti kayu saat mentah, tetapi rebusannya kaya senyawa fenolik dan menghangatkan tubuh.",
      en: "A parasitic fungus that infects wounds on living birch trunks, causing progressive white heart rot that eventually kills the host tree; wood-hard raw, yet its hot decoction warms and restores exhausted travelers."
    },
    immediatePlus: { id: "Tidak pernah busuk (ambil 2 unit dengan Pisau/Kapak)", en: "Never spoils (gather 2 units with Knife or Axe)" },
    immediateMinus: { id: "Keras menempel di batang: 1 unit tanpa alat", en: "Wood-hard on trunk: 1 unit without tools" },
    delayedPlus: { id: "Direbus di Api Unggun: mencegah lapar & pulihkan +2 HP", en: "Brewed at Campfire: prevents hunger & heals +2 HP" },
    delayedMinus: { id: "Dimakan mentah di luar Api: -1 HP (kecuali Cook)", en: "Eaten raw outside Fire: -1 HP (except Cook)" },
    rules: {
      gatherBase: 1,
      knifeOrAxeBonus: 1,
      shelfLife: null,
      nightHealAtFire: 2,
      rawPenaltyOutsideFire: 1
    }
  },

  scots_pine_cambium: {
    id: "scots_pine_cambium",
    category: "food",
    rarity: "regular",
    group: "resilient",
    image: "assets/species/scots_pine_cambium.png",
    name: { id: "Kambium Pinus Utara", en: "Scots Pine Inner Bark" },
    latin: "Pinus sylvestris",
    taxonomy: { id: "Pinaceae • Pangan Darurat Nordik (Pettuleipä)", en: "Pinaceae • Nordic Emergency Cambium" },
    fact: {
      id: "Lapisan kulit dalam lunak pinus yang secara historis dijadikan pangan musim dingin di Skandinavia; kaya serat dan vitamin C, namun mengupas kulit beku menguras tenaga.",
      en: "The soft inner bark of northern pine historically harvested as winter survival food in Scandinavia; rich in fiber and vitamin C, though peeling frozen bark is exhausting."
    },
    immediatePlus: { id: "Ambil 2 unit & tahan simpan 3 malam", en: "Gather 2 units & keeps for 3 nights" },
    immediateMinus: { id: "Menguras tenaga: -2 sisa poin gerak (-1 dgn Pisau)", en: "Exhausting peel: -2 remaining move pts (-1 w/ Knife)" },
    delayedPlus: { id: "Aman dicerna di mana pun tanpa risiko keracunan", en: "Safe to digest anywhere with no toxicity risk" },
    delayedMinus: { id: "Sangat kering: memblokir pemulihan HP jika dimakan di ruang terbuka", en: "Very dry: blocks HP healing if eaten outdoors" },
    rules: {
      gatherBase: 2,
      shelfLife: 3,
      nightHeal: 0,
      harvestMoveCost: 2,
      blockHealOutdoors: true
    }
  },

  caribou_pemmican: {
    id: "caribou_pemmican",
    category: "food",
    rarity: "special",
    group: "special",
    image: "assets/species/caribou_pemmican.png",
    name: { id: "Pemmikan Karibu", en: "Caribou Pemmican" },
    latin: "Rangifer tarandus & Vaccinium",
    taxonomy: { id: "SPESIAL • Ransum Ekspedisi Subarktik", en: "SPECIAL • Subarctic Expedition Ration" },
    fact: {
      id: "Pangan ekspedisi tradisional masyarakat adat subarktik dari daging karibu kering tumbuk, lemak hewani padat kalori, dan beri liar; awet bertahun-tahun tanpa pembekuan.",
      en: "Traditional subarctic expedition food crafted from pounded dried caribou meat, rendered fat, and wild berries; shelf-stable for years in extreme cold."
    },
    immediatePlus: { id: "Ambil 2 unit, anti-busuk, & +1 poin gerak instan", en: "Gather 2 units, never spoils, & +1 instant move point" },
    immediateMinus: { id: "Tidak ada efek negatif", en: "No negative effects" },
    delayedPlus: { id: "Dimakan malam: +2 HP & +1 poin gerak ronde berikutnya", en: "Eaten at night: +2 HP & +1 move point next round" },
    delayedMinus: { id: "Tidak ada efek negatif", en: "No negative effects" },
    rules: {
      gatherBase: 2,
      shelfLife: null,
      immediateMoveBonus: 1,
      nightHeal: 2,
      nextRoundMoveBonus: 1,
      noNegative: true
    }
  },

  arctic_char: {
    id: "arctic_char",
    category: "food",
    rarity: "special",
    group: "special",
    image: "assets/species/arctic_char.png",
    name: { id: "Arctic Char Asap Dingin", en: "Cold-Smoked Arctic Char" },
    latin: "Salvelinus alpinus",
    taxonomy: { id: "SPESIAL • Ikan Air Dingin Paling Utara", en: "SPECIAL • Northernmost Freshwater/Arctic Fish" },
    fact: {
      id: "Ikan salmonid air dingin paling utara di dunia yang kaya asam lemak omega-3, protein, dan vitamin D; pengasapan dingin membuatnya awet sekaligus menjaga daya tahan tubuh terhadap hipotermia.",
      en: "The northernmost cold-water salmonid fish, packed with omega-3 fats, protein, and vitamin D; cold-smoking preserves it while fortifying the body against hypothermia."
    },
    immediatePlus: { id: "Ambil 2 unit tanpa penalti & tidak pernah busuk", en: "Gather 2 units with no penalty & never spoils" },
    immediateMinus: { id: "Tidak ada efek negatif", en: "No negative effects" },
    delayedPlus: { id: "Dimakan malam: +1 HP & kebal -1 HP badai Blizzard malam itu", en: "Eaten at night: +1 HP & immune to tonight's Blizzard -1 HP" },
    delayedMinus: { id: "Tidak ada efek negatif", en: "No negative effects" },
    rules: {
      gatherBase: 2,
      shelfLife: null,
      nightHeal: 1,
      blizzardImmuneNight: true,
      noNegative: true
    }
  }
};

export const SPECIES_LIST = Object.values(SPECIES);
export const WOOD_SPECIES = SPECIES_LIST.filter(s => s.category === "wood");
export const FOOD_SPECIES = SPECIES_LIST.filter(s => s.category === "food");
