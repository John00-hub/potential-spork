
  /* ─── CONFIG ─── */
  const PHONE = '2349011724825';
  const PAYSTACK_KEY = 'pk_live_964be344ae93745d0827899bbdf96140d60f899b';
  /* ─── IMAGE URL HELPER ─── */
  function imgUrl(raw, eager) {
    try {
      const u = new URL(raw);
      u.searchParams.set('w', eager ? '400' : '300');
      u.searchParams.set('q', eager ? '70' : '60');
      u.searchParams.set('auto', 'format');
      u.searchParams.set('fit', 'crop');
      return u.toString();
    } catch (_) { return raw; }
  }

  /* Grid thumbnails live in images/thumbs/ — ~6 KB each instead of 25-60 KB.
     Falls back to the original photo automatically if one is missing. */
  function thumb(raw) {
    if (!raw) return raw;
    return raw.indexOf('/images/') === 0 || raw.indexOf('images/') === 0
      ? raw.replace('images/', 'images/thumbs/')
      : raw;
  }

  /* ════════════════════════════════════════════════════════════════
     MENU DATA
  ════════════════════════════════════════════════════════════════ */
  /* Exposed on window so Supabase price loader can patch
     prices in real-time without touching the rest of this script. */
  const items = window.__menuItems = [

    /* ── RICE MEAL ── */
    { id:80, cat:'rice', name:'Jollof Rice',                         price:3000, desc:'Party jollof rice.',                                                           rating:9.4, popular:true,
      img:'images/jollof-rice.webp' },
    { id:87, cat:'rice', name:'Jollof Rice + Chicken',               price:5600, desc:'Perfectly seasoned party jollof rice served with chicken.',                    rating:9.2, popular:true,
      img:'images/jollof-chicken.webp' },
    { id:81, cat:'rice', name:'Fried Rice',                          price:3500, desc:'Nigerian fried rice.',                                                         rating:9.1,
      img:'images/fried-rice.webp' },
    { id:120, cat:'rice', name:'Chinese Fried Rice',                 price:5000, desc:'Basmati rice sautéed with shrimps and tasty Chinese seasons.',                rating:9.0,
      img:'images/chinese-fried-rice.webp' },
    { id:82, cat:'rice', name:'Basmati White Rice and Stew',                  price:5000, desc:'Premium basmati white rice.',                                                  rating:8.9,
      img:'images/basmati-white-rice.webp' },
    { id:83, cat:'rice', name:'Coconut Basmati Rice',                price:5000, desc:'Fragrant coconut basmati rice.',                                               rating:9.0,
      img:'images/coconut-basmati-rice.webp' },
    { id:121, cat:'rice', name:'Seafood Sauce with Basmati Rice',    price:9200, desc:'A sauce of calamari fish, prawns and shrimps served with basmati rice.',      rating:9.6, popular:true,
      img:'images/seafood-sauce-with-basmati-rice.webp' },
    { id:85, cat:'rice', name:'White Rice and Stew',                 price:4000, desc:'Plain white rice served with stew.',                                          rating:8.6,
      img:'images/white-rice.webp' },

    /* ── NIGERIAN SOUP ── */
    { id:30, cat:'soup', name:'Ogbono',                              price:3000, desc:'Classic Nigerian ogbono draw soup.',                                           rating:9.0,
      img:'images/ogbono.webp' },
    { id:31, cat:'soup', name:'Egusi',                               price:3000, desc:'Rich melon seed soup.',                                                        rating:9.3, popular:true,
      img:'images/egusi.webp' },
    { id:32, cat:'soup', name:'Okro',                                price:3500, desc:'Fresh okro soup.',                                                             rating:8.8,
      img:'images/okro.webp' },
    { id:33, cat:'soup', name:'Afang',                               price:3500, desc:'Traditional Afang soup.',                                                      rating:9.1,
      img:'images/afang.webp' },
    { id:35, cat:'soup', name:'Vegetable Soup',                           price:3500, desc:'Fresh vegetable soup.',                                                        rating:8.8,
      img:'images/vegetable.webp' },
    { id:36, cat:'soup', name:'Fisherman Soup',                      price:16000, desc:'Special fisherman soup.',                                                     rating:9.5,
      img:'images/fisherman-soup.webp' },
    { id:37, cat:'soup', name:'Seafood Okro',                        price:16000, desc:'Premium seafood okro soup.',                                                  rating:9.6, popular:true,
      img:'images/seafood-okro.webp' },

    /* ── SWALLOW ── */
    { id:60, cat:'swallow', name:'Semo (per wrap)',                  price:600,  desc:'Per wrap. Served with soup of choice.',                                        rating:8.6,
      img:'images/semo.webp' },
    { id:61, cat:'swallow', name:'Eba/Garri (per wrap)',             price:600,  desc:'Per wrap. Served with soup of choice.',                                        rating:8.6,
      img:'images/eba.webp' },
    { id:62, cat:'swallow', name:'Oatmeal (per wrap)',               price:1000, desc:'Per wrap. Smooth oatmeal swallow.',                                           rating:8.6,
      img:'images/semo.webp' },
    { id:63, cat:'swallow', name:'Plantain Flour (per wrap)',        price:1000, desc:'Per wrap. Smooth plantain flour swallow.',                                    rating:8.5,
      img:'images/plantain-flour.webp' },
    { id:64, cat:'swallow', name:'Poundo Yam (per wrap)',            price:1000, desc:'Per wrap. Smooth poundo yam swallow.',                                        rating:8.8,
      img:'images/poundo-yam.webp' },

    /* ── PROTEIN ── */
    { id:50, cat:'protein', name:'Beef',                              price:1500, desc:'Fried / grilled beef.',                               rating:8.7,
      img:'images/beef.webp' },
    { id:51, cat:'protein', name:'Goat Meat',                         price:1500, desc:'Tender goat meat.',                                    rating:8.8,
      img:'images/goat-meat.webp' },
    { id:52, cat:'protein', name:'Chicken (1/8)',                    price:2600, desc:'Fried or grilled chicken, 1/8 portion.',                                       rating:8.7,
      img:'images/chicken-eighth.webp' },
    { id:53, cat:'protein', name:'Chicken (1/4)',                    price:5000, desc:'Fried or grilled chicken, 1/4 portion.',                                       rating:9.3, popular:true,
      img:'images/chicken-quarter.webp' },
    { id:54, cat:'protein', name:'Catfish',                          price:5000, desc:'Grilled or fried catfish.',                                                    rating:9.0,
      img:'images/catfish.webp' },
    { id:55, cat:'protein', name:'Croaker',                          price:6000, desc:'Grilled or fried croaker fish.',                                               rating:9.1,
      img:'images/croake.webp' },
    { id:56, cat:'protein', name:'Jumbo size snail',                 price:7500, desc:'Per lobe. Perfectly seasoned snail.',                                          rating:9.5,
      img:'images/snail.webp' },

    /* ── CHIPS & FRIES ── */
    { id:1,  cat:'chips', name:'Fried Yam Chips',                   price:3000, desc:'Served with Stew.',                                                             rating:8.7,
      img:'images/yam-chips.webp' },
    { id:2,  cat:'chips', name:'Sweet Potatoes (Large Size)',        price:2500, desc:'Served with Stew.',                                                             rating:8.6,
      img:'images/sweet-potatoes-large.webp' },
    { id:3,  cat:'chips', name:'Sweet Potatoes (Regular Size)',      price:1300, desc:'Sweet potato chips.',                                                           rating:8.5,
      img:'images/sweet-potatoes-regular.webp' },
    { id:4,  cat:'chips', name:'French Fries (Large Size)',          price:2500, desc:'Served with ketchup.',                                                          rating:9.2, popular:true,
      img:'images/french-fries-large.webp' },
    { id:5,  cat:'chips', name:'French Fries (Regular Size)',        price:1300, desc:'Served with ketchup.',                                                          rating:8.6,
      img:'images/french-fries-regular.webp' },
    { id:6,  cat:'chips', name:'Fried Plantain',                    price:2000, desc:'Served with stew.',                                                             rating:8.7,
      img:'images/plantain.webp' },
    { id:7,  cat:'chips', name:'Chef Precious Chips & Chicken',      price:7200, desc:'Special crispy fresh fries & soulfully spiced fried ¼ chicken.',               rating:9.5, popular:true,
      img:'images/chef-precious-chips-and-chicken.webp' },
    { id:8,  cat:'chips', name:'Yam Porridge',                       price:4000, desc:'Rich and hearty Nigerian yam porridge.',                                        rating:8.8,
      img:'images/yam-porridge.webp' },
    { id:9,  cat:'chips', name:'Plain Omelette',                     price:3000, desc:'Fluffy plain omelette.',                                                        rating:8.5,
      img:'images/plain-omelette.webp' },
    { id:10, cat:'chips', name:'Sardine Omelette',                   price:5000, desc:'Omelette with sardine filling.',                                                rating:8.7,
      img:'images/sardine-omelette.webp' },

    /* ── NIGERIA PEPPER SOUP ── */
    { id:20, cat:'pepper-soup', name:'Chicken Pepper Soup',          price:5000, desc:'Served with Bread Rolls.',                                                     rating:9.3, popular:true,
      img:'images/chicken-pepper-soup.webp' },
    { id:21, cat:'pepper-soup', name:'Goat Meat Pepper Soup',        price:5000, desc:'Served with Bread Rolls.',                                                     rating:9.0,
      img:'images/goat-meat-pepper-soup.webp' },
    { id:22, cat:'pepper-soup', name:'Catfish Pepper Soup',          price:6000, desc:'Served with Bread Rolls.',                                                     rating:9.1,
      img:'images/fish-pepper-soup.webp' },
    { id:23, cat:'pepper-soup', name:'Croaker Fish Pepper Soup',     price:6000, desc:'Served with Bread Rolls.',                                                     rating:9.0,
      img:'images/croaker-fish-pepper-soup.webp' },
    { id:24, cat:'pepper-soup', name:'Dry Fish Pepper Soup',         price:6500, desc:'Served with Bread Rolls.',                                                     rating:8.9,
      img:'images/dry-fish-pepper-soup.webp' },

    /* ── SALAD & SANDWICHES ── */
    { id:40, cat:'salad', name:'Chicken Caesar Salad',               price:9000, desc:'Farm fresh lettuce, cucumber, chicken breast, parmesan cheese, almond seeds, green & black olives, mustard sauce.', rating:9.2,
      img:'images/chicken-caesar-salad.webp' },
    { id:41, cat:'salad', name:'Timeout Salad',                      price:8500, desc:'Lettuce, shredded carrots, bell pepper, chicken breast, cabbage, cucumber, almond nuts, green and black olives.', rating:9.0,
      img:'images/timeout-salad.webp' },
    { id:43, cat:'salad', name:'Chicken Club Sandwich',              price:4800, desc:'Sliced tomato, seasoned chicken crumbs, lettuce, cucumber, served with crispy French fries.',                     rating:8.9,
      img:'images/chicken-club-sandwich.webp' },
    { id:45, cat:'salad', name:'Salad (Coleslaw)',                   price:1500, desc:'Creamy coleslaw salad.',                                                       rating:8.6,
      img:'images/salad-coleslaw.webp' },
    { id:46, cat:'salad', name:'Vegetable Salad',                    price:4500, desc:'Fresh vegetable salad.',                                                       rating:8.7,
      img:'images/vegetable-salad.webp' },

    /* ── PASTA ── */
    { id:70, cat:'pasta', name:'Indomie (Special) Egg',              price:3500, desc:'Special indomie with egg.',                                                    rating:8.8,
      img:'images/indomie-special-egg.webp' },
    { id:71, cat:'pasta', name:'Indomie with 1/8 Chicken',           price:5500, desc:'Indomie noodles served with 1/8 chicken.',                                    rating:9.0,
      img:'images/indomie-with-chicken.webp' },
    { id:72, cat:'pasta', name:'Spaghetti Napolitano',                price:3500, desc:'Classic spaghetti napolitano.',                                               rating:8.9,
      img:'images/spaghetti-napolitano.webp' },
    { id:73, cat:'pasta', name:'Spaghetti Napolitano with Fish (Catfish or Croaker)', price:9000, desc:'Spaghetti napolitano served with catfish or croaker.', rating:9.4,
      img:'images/spaghetti-napolitano-with-fish.webp' },

    /* ── BEANS SPECIALE ── */
    { id:90, cat:'beans', name:'Vegetable Beans',                    price:4000, desc:'Delicious honey beans garnished with fresh vegetables.',                       rating:8.9,
      img:'images/vegetable-beans.webp' },
    { id:91, cat:'beans', name:'Akidi (Black Beans) with Yam/Plantain/Sweet Potato', price:5500, desc:'Black beans served with choice of yam, plantain or sweet potato.',          rating:9.1,
      img:'images/akidi-black-beans.webp' },

    /* ── BURGERS & SHAWARMA ── */
    { id:100, cat:'burger', name:'Chicken/Beef Burger without French Fries', price:3000, desc:'Beef/chicken patty, lettuce, cheese, tomatoes, steamed onions, cucumber.',    rating:8.8,
      img:'images/chicken-beef-burger.webp' },
    { id:101, cat:'burger', name:'Chicken/Beef Burger with Fries (Regular)', price:4300, desc:'Burger with regular size french fries.',                              rating:9.2, popular:true,
      img:'images/chicken-beef-burger-with-fries-regular.webp' },
    { id:102, cat:'burger', name:'Chicken/Beef Burger with Fries (Large)', price:5500, desc:'Burger with large size french fries.',                                  rating:9.1,
      img:'images/chicken-beef-burger-with-fries-large.webp' },
    { id:103, cat:'burger', name:'Regular Shawarma (Beef/Chicken/Goat)', price:3700, desc:'Regular-sized shawarma.',                                                 rating:8.9,
      img:'images/regular-shawarma.webp' },
    { id:104, cat:'burger', name:'Jumbo Shawarma (Beef/Chicken/Goat)', price:4800, desc:'Jumbo-sized shawarma.',                                                     rating:9.2,
      img:'images/jumbo-shawarma.webp' },
    { id:105, cat:'burger', name:'Extra Sausage',                    price:800,  desc:'Add extra sausage to your order.',                                             rating:8.5,
      img:'images/extra-sausage.webp' },
    { id:106, cat:'burger', name:'Extra Burger Patty',               price:1600, desc:'Add an extra patty to your burger.',                                          rating:8.6,
      img:'images/extra-burger-patty.webp' },

    /* ── SPECIAL CHOPS ── */
    { id:111, cat:'chops', name:'Pepper Goatmeat',                   price:5500, desc:'Spicy pepper goat meat.',                                                     rating:9.2,
      img:'images/pepper-goat-meat.webp' },
    { id:112, cat:'chops', name:'Pepper Beef',                       price:5500, desc:'Spicy pepper beef.',                                                          rating:9.1,
      img:'images/pepper-beef.webp' },
    { id:113, cat:'chops', name:'Pepper Chicken',                    price:5500, desc:'Spicy pepper chicken.',                                                       rating:9.3,
      img:'images/pepper-chicken.webp' },
    { id:114, cat:'chops', name:'Goat Head (Isi Ewu)',                price:10000, desc:'Traditional Isi Ewu — goat head pepper soup.',                              rating:9.5,
      img:'images/goat-head-isi-ewu.webp' },
    { id:116, cat:'chops', name:'Pepper Catfish',                    price:6000, desc:'Spicy pepper catfish.',                                                       rating:9.2,
      img:'images/pepper-catfish.webp' },

    /* ── CHINESE SPECIAL ── */


    /* ── DRINKS/JUICES ── */
    { id:130, cat:'drinks', name:'Water',                            price:500,  desc:'Table water.',                                                                 rating:8.5,
      img:'images/water.webp' },
    { id:131, cat:'drinks', name:'Minerals',                         price:600,  desc:'Chilled soft drink.',                                                          rating:8.5,
      img:'images/minerals.webp' },
    { id:132, cat:'drinks', name:'Malt',                             price:1200, desc:'Premium malt drink.',                                                          rating:8.7,
      img:'images/malt.webp' },
    { id:133, cat:'drinks', name:'Five Alive',                       price:2500, desc:'Five Alive fruit juice.',                                                      rating:8.6,
      img:'images/five-alive.webp' },
    { id:134, cat:'drinks', name:'Cranberry (Big Pack)',             price:4500, desc:'Big pack cranberry juice.',                                                    rating:8.7,
      img:'images/cranberry-big-pack.webp' },
    { id:135, cat:'drinks', name:'Origin Bitters',                   price:2500, desc:'Origin bitters.',                                                             rating:8.6,
      img:'images/origin-bitters.webp' },
    { id:136, cat:'drinks', name:'Double Black',                     price:2500, desc:'Double black drink.',                                                         rating:8.6,
      img:'images/double-black.webp' },

    /* ── BEER ── */
    { id:144, cat:'beer', name:'M/Extra Smooth',                     price:1500, desc:'Malta extra smooth.',                                                          rating:8.5,
      img:'images/m-extra-smooth.webp' },

    /* ── FRESH JUICE ── */
    { id:160, cat:'juice', name:'Orange Juice (35cl)',               price:3000, desc:'Freshly squeezed orange juice.',                                               rating:9.1,
      img:'images/orange-juice.webp' },
    { id:161, cat:'juice', name:'Watermelon Juice (35cl)',           price:2600, desc:'Fresh watermelon juice.',                                                      rating:9.0,
      img:'images/watermelon-juice.webp' },
    { id:162, cat:'juice', name:'Watermelon & Orange (35cl)',        price:3000, desc:'Blend of watermelon and orange.',                                              rating:9.1,
      img:'images/watermelon-and-orange-juice.webp' },
    { id:163, cat:'juice', name:'Mix of Orange & Pineapple (35cl)',  price:3500, desc:'Orange and pineapple blend.',                                                  rating:8.9,
      img:'images/mix-orange-and-pineapple.webp' },
    { id:164, cat:'juice', name:'Mix of Apple & Cucumber (35cl)',    price:3500, desc:'Apple and cucumber blend.',                                                    rating:8.9,
      img:'images/mix-apple-and-cucumber.webp' },
    { id:165, cat:'juice', name:'Mix of Carrot, Pineapple & Apple (35cl)', price:3500, desc:'Carrot, pineapple and apple blend.',                                   rating:9.0,
      img:'images/mix-carrot-pineapple-apple.webp' },
    { id:166, cat:'juice', name:'Mix of Apple, Pineapple, Cucumber (35cl)', price:3600, desc:'Apple, pineapple and cucumber blend.',                                 rating:8.9,
      img:'images/mix-apple-pineapple-cucumber.webp' },
    { id:167, cat:'juice', name:'Any Other Mixture of Choice (35cl)', price:3600, desc:'Custom juice blend of your choice.',                                         rating:9.2, popular:true,
      img:'images/any-other-mixture.webp' },

    /* ── WHISKY ── */
    { id:188, cat:'whisky', name:'Observatory 20',                   price:57000,  desc:'Observatory 20 premium spirit.',                                             rating:9.0,
      img:'images/observatory-20.webp' },

    /* ── RED/WHITE WINES ── */
    { id:190, cat:'wine', name:'Escudo Rojo',                        price:38000,  desc:'Premium Chilean red wine.',                                                  rating:9.1,
      img:'images/escudo-rojo.webp' },
    { id:191, cat:'wine', name:'Carlo Rossi',                        price:15000,  desc:'Carlo Rossi red wine.',                                                      rating:8.7,
      img:'images/carlo-rossi.webp' },
    { id:192, cat:'wine', name:'Carlo Rossi (Sweet)',                price:20000,  desc:'Carlo Rossi sweet wine.',                                                    rating:8.8,
      img:'images/carlo-rossi-sweet.webp' },
    { id:193, cat:'wine', name:'Four Cousins',                       price:13000,  desc:'Four Cousins South African wine.',                                           rating:8.6,
      img:'images/four-cousins.webp' },

    /* ── CHAMPAGNE ── */
    { id:200, cat:'champagne', name:'Moët Rosé',                     price:290000, desc:'Moët & Chandon Rosé Impérial champagne.',                                   rating:9.6,
      img:'images/moet-rose.webp' },
    { id:201, cat:'champagne', name:'Moët Brut',                     price:220000, desc:'Moët & Chandon Brut Impérial champagne.',                                   rating:9.5,
      img:'images/moet-brut.webp' },
    { id:202, cat:'champagne', name:'Veuve Clicquot Brut',           price:260000, desc:'Veuve Clicquot Yellow Label Brut.',                                          rating:9.5,
      img:'images/veuve-clicquot-brut.webp' },
    { id:203, cat:'champagne', name:'Veuve Clicquot Rosé',           price:300000, desc:'Veuve Clicquot Rosé champagne.',                                             rating:9.6,
      img:'images/veuve-clicquot-rose.webp' },
    { id:204, cat:'champagne', name:'Andre Rosé',                    price:32000,  desc:'Andre Rosé sparkling wine.',                                                 rating:8.9,
      img:'images/andre-rose.webp' },
    { id:205, cat:'champagne', name:'Andre Brut',                    price:25000,  desc:'Andre Brut sparkling wine.',                                                 rating:8.8,
      img:'images/andre-brut.webp' },

    /* ── PROMO BUNDLE — hidden from menu, only added via the promo button ── */
    { id:999, cat:'__promo__', name:'Jollof Rice + Chicken (Offer)', price:5600,
      desc:'Special promo bundle — Jollof Rice & Chicken (1/4).', rating:9.4,
      img:'images/jollof-chicken.webp' },
  ];

  const CAT_LABELS = {
    all:       'All Items',
    chips:     'Chips & Fries',
    'pepper-soup': 'Nigeria Pepper Soup',
    soup:      'Nigerian Soup',
    salad:     'Salad & Sandwiches',
    protein:   'Protein',
    swallow:   'Swallow',
    pasta:     'Pasta',
    rice:      'Rice Meal',
    beans:     'Beans Speciale',
    burger:    'Burgers & Shawarma',
    chops:     'Special Chops',
    chinese:   'Chinese Special',
    drinks:    'Drinks/Juices',
    beer:      'Beer',
    juice:     'Fresh Juice',
    cocktails: 'Cocktails',
    whisky:    'Whisky',
    wine:      'Red/White Wines',
    champagne: 'Champagne',
  };

  /* ─── PROMO ENGINE ─── */
  /**
   * Drink categories excluded from food promo.
   * Promo is for food items ONLY — not drinks, beer, juice, cocktails, whisky, wine, or champagne.
   */
  const DRINK_CATS = new Set(['drinks', 'beer', 'juice', 'cocktails', 'whisky', 'wine', 'champagne']);

  /* Factory-sealed drinks that do not use takeaway packaging (water, beer, soda, wine, spirits) */
  const FACTORY_DRINK_CATS = new Set(['drinks', 'beer', 'cocktails', 'whisky', 'wine', 'champagne']);

  /* Specific items EXEMPT from the ₦500 takeaway pack fee:
     - Jumbo Shawarma (id: 104)
     - Regular Shawarma (id: 103)
     - Sweet Potatoes Large Size (id: 2) & Regular Size (id: 3)
     - French Fries Large Size (id: 4) & Regular Size (id: 5)
     - Extra Sausage (id: 105)
     - Extra Burger Patty (id: 106)
     - Fried Plantain (id: 6)
     - Beef (id: 50)
     - Goat Meat (id: 51)
     - Chicken 1/8 (id: 52)
     - Chicken 1/4 (id: 53)
     - Croaker (id: 55)
     All other menu items carry a compulsory ₦500 takeaway pack fee per unit,
     including Pepper Soups, Pepper Meat / Special Chops, Burgers, Fresh Juices, Catfish, etc. */
  const TAKEAWAY_EXEMPT_IDS = new Set([104, 103, 2, 3, 4, 5, 105, 106, 6, 50, 51, 52, 53, 55]);
  const TAKEAWAY_PACK_FEE   = 500; /* Naira per eligible item */

  function isItemTakeawayEligible(item) {
    if (!item) return false;
    /* Fresh juices carry compulsory takeaway pack fee */
    if (item.cat === 'juice') return true;
    /* Factory-sealed drinks carry no takeaway pack fee */
    if (FACTORY_DRINK_CATS.has(item.cat)) return false;
    /* Specific exempt items */
    if (TAKEAWAY_EXEMPT_IDS.has(item.id)) return false;
    /* All other menu items require a takeaway pack */
    return true;
  }

  function takeawayPackFee() {
    return Object.values(cart).filter(function(e) {
      return isItemTakeawayEligible(e.item);
    }).reduce(function(sum, e) {
      return sum + TAKEAWAY_PACK_FEE * e.qty;
    }, 0);
  }

  /* ─── CART STATE ─── */
  let cart = {};

  /* ─── ITEM OPTIONS (Customize) ───
     Dishes whose name carries a slash-choice ("Beef/Chicken/Goat") get an
     inline option panel instead of a plain Add button. Every choice here is
     PRICE-NEUTRAL: the menu charges one price for all fillings, so the
     server-side pricing contract (price from menu_items by id) is untouched.
     `base` is the clean cart/order label with the choice removed. */
  const ITEM_OPTIONS = {
    103: { base: 'Regular Shawarma',               ask: 'Choose your filling', choices: ['Beef', 'Chicken', 'Goat'], toggles: ['No Sausage', 'Extra Spicy'] },
    104: { base: 'Jumbo Shawarma',                 ask: 'Choose your filling', choices: ['Beef', 'Chicken', 'Goat'], toggles: ['No Sausage', 'Extra Spicy'] },
    100: { base: 'Burger without French Fries',    ask: 'Chicken or beef?',    choices: ['Chicken', 'Beef'] },
    101: { base: 'Burger with Fries (Regular)',    ask: 'Chicken or beef?',    choices: ['Chicken', 'Beef'] },
    102: { base: 'Burger with Fries (Large)',      ask: 'Chicken or beef?',    choices: ['Chicken', 'Beef'] },
    73:  { base: 'Spaghetti Napolitano with Fish', ask: 'Choose your fish',    choices: ['Catfish', 'Croaker'] },
    91:  { base: 'Akidi (Black Beans)',            ask: 'Served with',         choices: ['Yam', 'Plantain', 'Sweet Potato'] },
  };

  /* One-tap add-ons shown in the "Add something extra" strip (menu ids). */
  const EXTRA_IDS = [105, 106, 52, 50, 51, 6];

  function cartTotal() {
    const itemsTotal = Object.values(cart).reduce((s, e) => s + e.item.price * e.qty, 0);
    return itemsTotal + takeawayPackFee();
  }
  function cartCount() { return Object.values(cart).reduce((s, e) => s + e.qty, 0); }
  /* Total units of one dish across all its option variants
     (plain key "103" plus composites like "103|Chicken|Extra Spicy"). */
  function qtyInCart(id) {
    let q = 0;
    for (const k in cart) if (String(k).split('|')[0] === String(id)) q += cart[k].qty;
    return q;
  }
  function naira(n)    { return '₦' + Number(n).toLocaleString('en-NG'); }
  function esc(str)    { return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  function hi(text, q) {
    if (!q) return text;
    return text.replace(new RegExp('(' + esc(q) + ')', 'gi'), '<mark>$1</mark>');
  }

  /* ═══ TEMPORARY ITEM PAUSES (out of stock) ═══
     Add an entry here to pause a menu item until a set time.
     When `until` passes, the item automatically becomes available
     again — no code change needed to un-pause. */
  const PAUSED_ITEMS = [
    { id: 31, until: new Date('2026-09-04T15:00:00+01:00'), back: '3:00 PM' } /* Egusi — out of stock */
  ];

  function pauseInfo(item) {
    const p = PAUSED_ITEMS.find(x => x.id === item.id);
    return (p && p.until.getTime() > Date.now()) ? p : null;
  }
  function isItemOut(item) {
    /* true when the item is flagged out in the data list, time-paused
       (PAUSED_ITEMS), or disabled live from the admin panel
       (menu_availability in Firebase). */
    return !!item.out || !!pauseInfo(item) ||
           !!(window.__availDisabled && window.__availDisabled[item.id]);
  }

  function renderCard(item, idx, query) {
    const rating   = item.rating || 4.5;
    const paused   = pauseInfo(item);
    const adminOff = !!(window.__availDisabled && window.__availDisabled[item.id]);
    const isOut    = !!item.out || !!paused || adminOff;
    const outLabel = paused ? ('Back at ' + paused.back) : (adminOff ? 'Out of stock' : 'Sold Out');
    const inCart  = qtyInCart(item.id);
    const hasOpts = !!ITEM_OPTIONS[item.id];
    const eager   = idx < 4;
    /* Grid cards use a ~6 KB thumbnail; the full-size photo is only for
       the hero and the item itself. ?w= never resized anything. */
    const src     = thumb(item.img);
    const full    = item.img;
    const loading = eager ? 'eager' : 'lazy';
    const fetchp  = eager ? 'high'  : 'auto';

    const isPerPiece = item.id === 50 || item.id === 51;
    const perPieceLabel = isPerPiece ? `<span style="font-size:13px;color:var(--gold);font-weight:700;letter-spacing:0.5px;white-space:nowrap;">(per piece)</span>` : '';
    const priceHTML = `<span class="card-price">${naira(item.price)}</span>${perPieceLabel}`;

    return `
    <article class="card${isOut ? ' is-out' : ''}" id="item-${item.id}" style="animation-delay:${idx * 40}ms"> <div class="card-badges">
        ${isOut
          ? `<span class="card-badge paused">⏸ ${outLabel}</span>`
          : (item.popular ? '<span class="card-badge popular">🔥 Popular</span>' : '')}
        ${!isOut && item.pricePill === 'Premium' ? '<span class="card-badge">👑 Premium</span>' : ''}
      </div>
      <div class="card-img-wrap">
        <img
          ${eager ? `src="${src}"` : `data-src="${src}"`}
          data-full="${full}"
          alt="${item.name}"
          loading="${loading}"
          decoding="async"
          fetchpriority="${fetchp}"
          referrerpolicy="no-referrer"
          width="300"
          height="200"
        />
        ${item.rating ? `<div class="card-rating-chip"><span class="rating-star">★</span><span class="rating-num">${rating}</span></div>` : ''}
      </div>
      <div class="card-body">
        <div class="card-name">${hi(item.name, query)}</div>
        <div class="card-meta">
          <div class="price-row">
            ${priceHTML}
          </div>
        </div>
        <div class="card-actions">
          <button class="add-cart-btn ${inCart > 0 ? 'added' : ''} ${isOut ? 'disabled' : ''}"
            ${isOut ? 'disabled' : (hasOpts ? `onclick="toggleOptions(${item.id})"` : `onclick="addToCart(${item.id})"`)}>
            ${isOut
              ? `⏸ ${outLabel}`
              : (hasOpts
                  ? (inCart > 0 ? `✓ In Cart (${inCart})` : 'Customize')
                  : (inCart > 0 ? `✓ In Cart (${inCart})` : '+ Add to Cart'))}
          </button>
        </div>
      </div>
    </article>`;
  }

  /* ─── MENU STATE ─── */
  let activeCat = 'all';
  let query     = '';

  function filtered() {
    let list = activeCat === 'all' ? items : items.filter(i => i.cat === activeCat);
    list = list.filter(i => i.cat !== '__promo__'); /* always hide promo bundle from grid */
    if (query) {
      const q = query.toLowerCase();
      list = list.filter(i =>
        i.name.toLowerCase().includes(q) ||
        i.desc.toLowerCase().includes(q) ||
        i.cat.toLowerCase().includes(q)
      );
    }
    return list;
  }

  /* ─── PROGRESSIVE RENDER ───
     The first screenful paints immediately; the rest of the menu is
     appended in small chunks while the main thread stays free for taps,
     so a 92-dish grid never blocks the first interaction.
     Search always covers the complete menu because it reads `items`,
     not the DOM. */
  const FIRST_BATCH = 8;
  const BATCH       = 12;
  let   renderToken = 0;      /* stale chunks from an older list are dropped */
  let   cardIndex   = {};     /* itemId -> card element, for O(1) updates */

  function skeleton(n) {
    let s = '';
    for (let i = 0; i < n; i++) {
      s += '<div class="card skeleton" aria-hidden="true">' +
             '<div class="card-img-wrap sk-img"></div>' +
             '<div class="card-body">' +
               '<div class="sk-line sk-70"></div>' +
               '<div class="sk-line sk-40"></div>' +
               '<div class="sk-btn"></div>' +
             '</div></div>';
    }
    return s;
  }

  function paintBatch(grid, list, from, token) {
    if (token !== renderToken) return;
    const to = Math.min(from + BATCH, list.length);
    let html = '';
    for (let i = from; i < to; i++) html += renderCard(list[i], i, query);
    if (!html) return;
    grid.insertAdjacentHTML('beforeend', html);
    const fresh = grid.querySelectorAll(':scope > .card:not(.ready)');
    fresh.forEach(card => {
      card.classList.add('fade-in', 'ready');
      observer.observe(card);
      const id = card.id ? Number(card.id.replace('item-', '')) : null;
      if (id) cardIndex[id] = card;
    });
    primeCardImages(grid);
    if (to < list.length) {
      if ('requestIdleCallback' in window) requestIdleCallback(() => paintBatch(grid, list, to, token), { timeout: 300 });
      else setTimeout(() => paintBatch(grid, list, to, token), 32);
    }
  }

  /* Also exposed so Supabase price loader can call it after patching prices. */
  window.__renderMenu = render;
  function render() {
    const grid    = document.getElementById('menuGrid');
    const label   = document.getElementById('sectionLabel');
    const countEl = document.getElementById('sectionCount');
    const bar     = document.getElementById('searchBar');
    const termEl  = document.getElementById('searchTerm');
    const list    = filtered();
    const token   = ++renderToken;

    label.textContent   = CAT_LABELS[activeCat] || 'All Items';
    countEl.textContent = list.length + (list.length === 1 ? ' dish' : ' dishes');

    /* Extras strip: visible on the full menu only (not while searching or
       inside a single category), always priced from the live `items`. */
    const strip = document.getElementById('extrasStrip');
    if (strip) {
      const showStrip = !query && activeCat === 'all';
      strip.style.display = showStrip ? '' : 'none';
      if (showStrip) renderExtras();
    }
    if (query) { bar.classList.add('visible'); termEl.textContent = '"' + query + '"'; }
    else bar.classList.remove('visible');

    cardIndex = {};

    if (!list.length) {
      grid.innerHTML = `<div class="no-results"><span class="no-results-icon">${query ? '🔍' : '🍽'}</span><div class="no-results-text">${query ? 'No dishes match "' + query + '"' : 'Nothing here yet!'}</div>${query ? '<div class="no-results-hint">Try a different word.</div>' : ''}</div>`;
      return;
    }

    /* First paint: instant skeletons so the layout never jumps, then the
       first batch of real cards in the same frame. */
    const first = Math.min(FIRST_BATCH, list.length);
    grid.innerHTML = skeleton(first);

    let html = '';
    for (let i = 0; i < first; i++) html += renderCard(list[i], i, query);
    grid.innerHTML = html;
    grid.querySelectorAll(':scope > .card').forEach(card => {
      card.classList.add('fade-in', 'ready');
      observer.observe(card);
      const id = card.id ? Number(card.id.replace('item-', '')) : null;
      if (id) cardIndex[id] = card;
    });
    primeCardImages(grid);

    if (first < list.length) {
      if ('requestIdleCallback' in window) requestIdleCallback(() => paintBatch(grid, list, first, token), { timeout: 250 });
      else setTimeout(() => paintBatch(grid, list, first, token), 24);
    }
  }

  /* ─── INTERSECTION OBSERVER ───
     Declared EARLY on purpose: the first render() can fire from
     enforcePausedItems() below (auto-unpause of expired items), and
     render() needs `observer` to already exist or the whole script
     dies with "Cannot access 'observer' before initialization". */
  /* Menu photography loads as the card is approached, not all at once.
     Cards keep width/height, so nothing shifts while they load. */
  function primeCardImages(scope){
    var nodes = (scope || document).querySelectorAll('img[data-src]');
    if (!nodes.length) return;
    if (!('IntersectionObserver' in window)) {
      nodes.forEach(function(im){ im.src = im.getAttribute('data-src'); im.removeAttribute('data-src'); });
      return;
    }
    var picObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var im = en.target, src = im.getAttribute('data-src');
        if (src) { im.src = src; im.removeAttribute('data-src'); }
        picObs.unobserve(im);
      });
    }, { rootMargin: '600px 0px' });
    nodes.forEach(function (im) { picObs.observe(im); });
  }

  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('show');
        observer.unobserve(entry.target);
      }
    });
  }, { rootMargin: '0px 0px 200px 0px', threshold: 0 });

  /* ─── CARD PATCHING ───
     A cart tap, a price change or a stock toggle only touches the one
     card affected. The previous code rebuilt the entire grid, which is
     what made add-to-cart feel heavy on a low-end phone. */
  function patchCard(id) {
    const card = cardIndex[id];
    if (!card) return;
    const item = items.find(i => i.id === id);
    if (!item) return;
    const qty = qtyInCart(id);
    const btn = card.querySelector('.add-cart-btn');
    if (!btn) return;
    if (btn.disabled && btn.classList.contains('disabled')) return; /* sold out: leave as-is */
    btn.classList.toggle('added', qty > 0);
    if (ITEM_OPTIONS[id]) {
      const open = !!card.querySelector('.opt-panel');
      btn.textContent = open ? '\u2715 Close' : (qty > 0 ? '\u2713 In Cart (' + qty + ')' : 'Customize');
    } else {
      btn.textContent = qty > 0 ? '\u2713 In Cart (' + qty + ')' : '+ Add to Cart';
    }
    const priceEl = card.querySelector('.card-price');
    if (priceEl) priceEl.textContent = naira(item.price);
  }

  /* ─── CART FUNCTIONS ─── */
  function addToCart(id) {
    const item = items.find(i => i.id === id);
    if (!item) return;
    if (isItemOut(item)) return; /* paused / sold out — cannot be added */
    if (cart[id]) cart[id].qty++;
    else cart[id] = { item, qty: 1 };
    updateCartUI();
    patchCard(id);
    const fab = document.getElementById('cartFab');
    fab.style.transform = 'scale(1.15)';
    setTimeout(() => { fab.style.transform = ''; }, 200);
  }

  /* Enforce item pauses: drop paused items from the cart, and
     automatically un-pause items once their `until` time passes. */
  function enforcePausedItems() {
    let changed = false;
    for (let i = PAUSED_ITEMS.length - 1; i >= 0; i--) {
      if (PAUSED_ITEMS[i].until.getTime() <= Date.now()) { PAUSED_ITEMS.splice(i, 1); changed = true; }
    }
    for (const id of Object.keys(cart)) {
      if (isItemOut(cart[id].item)) { delete cart[id]; changed = true; }
    }
    if (changed) { updateCartUI(); render(); }
  }
  enforcePausedItems();
  setInterval(enforcePausedItems, 30000);

  window.__updateCartUI = updateCartUI;
  function updateCartUI() {
    const count   = cartCount();
    const total   = cartTotal();
    const fab     = document.getElementById('cartFab');
    const countEl = document.getElementById('cartFabCount');
    const textEl  = document.getElementById('cartFabText');

    countEl.textContent = count;
    textEl.textContent  = count > 0 ? naira(total) : 'View Cart';
    fab.classList.toggle('visible', count > 0);

    const itemsEl      = document.getElementById('cartItems');
    const totalEl      = document.getElementById('cartTotal');
    const checkBtn     = document.getElementById('checkoutBtn');
    const takeawayRow  = document.getElementById('takeawayRow');
    const takeawayEl   = document.getElementById('cartTakeaway');

    const packFee = takeawayPackFee();
    if (packFee > 0) {
      takeawayEl.textContent   = naira(packFee);
      takeawayRow.style.display = '';
    } else {
      takeawayRow.style.display = 'none';
    }

    totalEl.textContent = naira(total);
checkBtn.disabled   = count === 0 || !isWithinOrderingHours();
    const clearBtnEl = document.getElementById('clearCartBtn');
    if (clearBtnEl) clearBtnEl.style.display = count === 0 ? 'none' : '';
    if (typeof renderExtras === 'function') renderExtras();
    if (count === 0) {
      itemsEl.innerHTML = `<div class="cart-empty"><span class="cart-empty-icon">🛒</span>Your cart is empty.<br/>Add items from the menu!</div>`;
      return;
    }

    itemsEl.innerHTML = Object.entries(cart).map(([key, { item, qty, label }]) => {
      const cartPriceHTML = `<span>${naira(item.price * qty)}</span>`;
      const safeKey = String(key).replace(/\\/g, '\\\\').replace(/'/g, "\\'");

      return `
      <div class="cart-item">
        <img class="cart-item-img" src="${imgUrl(item.img, false)}" alt="${label || item.name}" loading="lazy" decoding="async" referrerpolicy="no-referrer"/>
        <div class="cart-item-info">
          <div class="cart-item-name">${label || item.name}</div>
          <div class="cart-item-price">${cartPriceHTML}</div>
        </div>
        <div class="cart-qty">
          <button class="qty-btn ${qty === 1 ? 'remove' : ''}" onclick="changeQty('${safeKey}', -1)">${qty === 1 ? '🗑' : '−'}</button>
          <span class="qty-num">${qty}</span>
          <button class="qty-btn" onclick="changeQty('${safeKey}', 1)">+</button>
        </div>
      </div>`;
    }).join('');
  }

  function changeQty(id, delta) {
    if (!cart[id]) return;
    cart[id].qty += delta;
    if (cart[id].qty <= 0) delete cart[id];
    updateCartUI();
    patchCard(parseInt(String(id).split('|')[0], 10));
  }

  /* ─── CUSTOMIZE PANELS ───
     A dish with ITEM_OPTIONS gets an inline panel (no modal): pick the
     variant (radio) and any free toggles (checkboxes), then Add to Cart.
     Each variant/toggle combination becomes its own cart line, keyed
     "id|choice|toggle,toggle", so the kitchen sees exactly what to cook.
     Options are price-neutral → server pricing by id stays correct. */
  function toggleOptions(id) {
    const card = cardIndex[id];
    if (!card) return;
    const existing = card.querySelector('.opt-panel');
    document.querySelectorAll('.opt-panel').forEach(function (p) { p.remove(); });
    Object.keys(cardIndex).forEach(function (k) {
      const c = cardIndex[k];
      if (c && c !== card) {
        const b = c.querySelector('.add-cart-btn');
        if (b && !b.disabled) {
          const q = qtyInCart(Number(k));
          b.textContent = q > 0 ? '\u2713 In Cart (' + q + ')' : (ITEM_OPTIONS[Number(k)] ? 'Customize' : '+ Add to Cart');
        }
      }
    });
    if (existing) { patchCard(id); return; }   /* second tap = close */

    const item = items.find(function (i) { return i.id === id; });
    const o = ITEM_OPTIONS[id];
    if (!item || !o) return;
    const out = isItemOut(item);
    const panel = document.createElement('div');
    panel.className = 'opt-panel';
    panel.innerHTML =
      '<div class="opt-ask">' + o.ask + '</div>' +
      '<div class="opt-choices">' + o.choices.map(function (c, i) {
        return '<label class="opt-choice"><input type="radio" name="opt-' + id + '" value="' + c + '"' + (i === 0 ? ' checked' : '') + '><span>' + c + '</span></label>';
      }).join('') + '</div>' +
      (o.toggles && o.toggles.length
        ? '<div class="opt-toggles">' + o.toggles.map(function (t) {
            return '<label class="opt-toggle"><input type="checkbox" value="' + t + '"><span>' + t + '</span></label>';
          }).join('') + '</div>'
        : '') +
      '<button class="opt-add-btn"' + (out ? ' disabled' : ' onclick="addOptionToCart(' + id + ')"') + '>' +
        (out ? 'Sold Out' : '+ Add to Cart') + '</button>';
    const body = card.querySelector('.card-body');
    (body || card).appendChild(panel);
    patchCard(id);
  }

  function addOptionToCart(id) {
    const item = items.find(function (i) { return i.id === id; });
    const o = ITEM_OPTIONS[id];
    if (!item || !o) return;
    if (isItemOut(item)) return;
    const card = cardIndex[id];
    const panel = card && card.querySelector('.opt-panel');
    let choice = o.choices[0];
    const toggles = [];
    if (panel) {
      const sel = panel.querySelector('input[type="radio"]:checked');
      if (sel) choice = sel.value;
      panel.querySelectorAll('input[type="checkbox"]:checked').forEach(function (cb) { toggles.push(cb.value); });
    }
    const key   = id + '|' + choice + (toggles.length ? '|' + toggles.join(',') : '');
    const label = o.base + ' \u2014 ' + choice + (toggles.length ? ' (' + toggles.join(', ') + ')' : '');
    if (cart[key]) cart[key].qty++;
    else cart[key] = { item: item, qty: 1, key: key, label: label };
    updateCartUI();
    if (panel) panel.remove();
    patchCard(id);
    const fab = document.getElementById('cartFab');
    if (fab) { fab.style.transform = 'scale(1.15)'; setTimeout(function () { fab.style.transform = ''; }, 200); }
    try {
      if (window.gtag) gtag('event', 'add_to_cart', { currency: 'NGN', value: item.price, items: [{ item_id: id, item_name: label, price: item.price }] });
      if (window.fbq) fbq('AddToCart', { content_name: label, currency: 'NGN', value: item.price });
    } catch (e) {}
  }

  /* ─── EXTRAS STRIP ───
     One-tap add-ons (Extra Sausage, Extra Patty, proteins, plantain) shown
     above the full menu. Priced live from `items`, so admin price edits and
     sold-out states flow through automatically. */
  function renderExtras() {
    const strip = document.getElementById('extrasStrip');
    if (!strip || strip.style.display === 'none') return;
    const picks = EXTRA_IDS.map(function (id) { return items.find(function (i) { return i.id === id; }); }).filter(Boolean);
    if (!picks.length) { strip.style.display = 'none'; return; }
    /* Build the strip once; afterwards only patch names/prices/buttons in
       place so a horizontal scroll position and tap targets stay stable
       while the cart changes. */
    if (strip.dataset.built !== '1') {
      strip.innerHTML =
        '<div class="extras-head"><span class="extras-eyebrow">Add something extra</span><span class="extras-sub">One tap to add</span></div>' +
        '<div class="extras-row">' + picks.map(function (item) {
          return '<div class="extra-card" data-extra-id="' + item.id + '">' +
            '<div class="extra-info"><div class="extra-name"></div><div class="extra-price"></div></div>' +
            '<button class="extra-add-btn" type="button" aria-label=""></button>' +
          '</div>';
        }).join('') + '</div>';
      strip.dataset.built = '1';
    }
    picks.forEach(function (item) {
      const card = strip.querySelector('[data-extra-id="' + item.id + '"]');
      if (!card) return;
      const out = isItemOut(item);
      const q = qtyInCart(item.id);
      const nameEl = card.querySelector('.extra-name');
      const priceEl = card.querySelector('.extra-price');
      const btn = card.querySelector('.extra-add-btn');
      if (nameEl.textContent !== item.name) nameEl.textContent = item.name;
      priceEl.textContent = naira(item.price);
      card.classList.toggle('is-out', out);
      btn.disabled = out;
      btn.classList.toggle('added', q > 0);
      btn.textContent = out ? '⏸' : (q > 0 ? '\u2713 ' + q : '+');
      btn.setAttribute('aria-label', out ? item.name + ' sold out' : 'Add ' + item.name);
      btn.onclick = out ? null : function () { addToCart(item.id); };
    });
  }

  /* ─── CLEAR CART ─── */
  function clearCart() {
    if (!Object.keys(cart).length) return;
    if (!confirm('Are you sure you want to clear your cart?')) return;
    cart = {};
    document.querySelectorAll('.opt-panel').forEach(function (p) { p.remove(); });
    updateCartUI();
    Object.keys(cardIndex).forEach(function (k) { patchCard(Number(k)); });
  }

  /* ─── CART DRAWER ─── */
  function openCart() {
    document.getElementById('cartOverlay').classList.add('open');
    document.getElementById('cartDrawer').classList.add('open');
    document.body.style.overflow = 'hidden';
    const withinHours = isWithinOrderingHours();
    document.getElementById('checkoutBtn').disabled = !withinHours;

    let cartNoteHTML;
    if (withinHours) {
      cartNoteHTML = '🔒 Secured by Paystack · Cards, Bank Transfer & USSD';
    } else if (window.__sitePaused) {
      const msg = window.__pauseMessage
        ? window.__pauseMessage
        : 'Online ordering is currently paused. Please check back soon.';
      cartNoteHTML = '🚫 <strong style="font-size:15px;color:#ff6b6b;display:block;text-align:center;line-height:1.6;">' + msg + '</strong>';
    } else {
      cartNoteHTML = '🚫 <strong style="font-size:15px;color:#ff6b6b;display:block;text-align:center;line-height:1.6;">We are currently closed.<br/>Orders accepted daily<br/>9am – 10pm (Abuja time)</strong>';
    }
    document.getElementById('cartNote').innerHTML = cartNoteHTML;
  }
  function closeCart() {
    document.getElementById('cartOverlay').classList.remove('open');
    document.getElementById('cartDrawer').classList.remove('open');
    document.body.style.overflow = '';
  }

  document.getElementById('cartFab').addEventListener('click', openCart);
document.getElementById('cartClose').addEventListener('click', closeCart);
document.getElementById('cartOverlay').addEventListener('click', closeCart);

  /* ─── CHECKOUT ─── */
  function isWithinOrderingHours() {
    /* 1. Admin has manually paused via Firebase → always closed */
    if (window.__sitePaused === true) return false;
    /* 2. Normal opening hours check (Africa/Lagos time) */
    const now  = new Date();
    const wat  = new Date(now.toLocaleString('en-US', { timeZone: 'Africa/Lagos' }));
    const hour = wat.getHours();
    const day  = wat.getDay(); // 0 = Sunday
    if (day === 0) return hour >= 12 && hour < 22;
    return hour >= 9 && hour < 22;
  }
  document.getElementById('checkoutBtn').addEventListener('click', function () {
    closeCart();
    setTimeout(function () { document.getElementById('modalOverlay').classList.add('open'); }, 300);
  });
  document.getElementById('modalCancel').addEventListener('click', function () {
    document.getElementById('modalOverlay').classList.remove('open');
    setTimeout(openCart, 300);
  });

  document.getElementById('modalPay').addEventListener('click', function () {
    const name    = document.getElementById('custName').value.trim();
    const email   = document.getElementById('custEmail').value.trim();
    const phone   = document.getElementById('custPhone').value.trim();
    const address = document.getElementById('custAddress').value.trim();

    if (!name || !email || !phone || !address) { alert('Please fill in all fields to continue.'); return; }
    if (!email.includes('@')) { alert('Please enter a valid email address.'); return; }

    const total      = cartTotal();
    const packFee    = takeawayPackFee();
    const orderItems = Object.values(cart).map(({ item, qty, label }) =>
      (label || item.name) + ' x' + qty + ' = ' + naira(item.price * qty)
    ).join('\n') + (packFee > 0 ? '\n📦 Takeaway Pack = ' + naira(packFee) : '');

    const payBtn = document.getElementById('modalPay');
    payBtn.disabled    = true;
    payBtn.textContent = 'Opening payment…';

    /* ── Load Paystack on first checkout only (not on page load) ── */
    (function ensurePaystack(after){
      if (window.PaystackPop && typeof window.PaystackPop.setup === 'function') return after();
      var s=document.createElement('script');
      s.src='https://js.paystack.co/v1/inline.js'; s.async=true;
      s.onload=after;
      s.onerror=function(){ payBtn.textContent='Payment unavailable'; payBtn.disabled=false;
        alert('Could not reach the payment service. Please check your connection and try again.'); };
      document.head.appendChild(s);
    })(function(){


    // Save order details before Paystack opens (in case page reloads on live mobile payments)
    var _orderSnap = JSON.stringify({ name: name, email: email, phone: phone, address: address, orderItems: orderItems, total: total, packFee: packFee });
 sessionStorage.setItem('pendingOrderData', _orderSnap);
 try { localStorage.setItem('pendingOrderData', _orderSnap); } catch (e) {}
 window.__pendingOrder = { name: name, email: email, phone: phone, address: address, orderItems: orderItems, total: total, packFee: packFee };

    const handler = PaystackPop.setup({
      key:      PAYSTACK_KEY,
      email:    email,
      amount:   total * 100,
      currency: 'NGN',
      ref:      'TIMEOUT-' + Date.now(),
      metadata: {
        custom_fields: [
          { display_name: 'Customer Name',    variable_name: 'name',    value: name    },
          { display_name: 'Phone',            variable_name: 'phone',   value: phone   },
          { display_name: 'Delivery Address', variable_name: 'address', value: address },
          { display_name: 'Order Details',    variable_name: 'order',   value: orderItems }
        ]
      },
callback: function(response) {
    gtag('event', 'conversion', {
      'send_to': 'AW-18076585067/kdbeCKawpa8cEOuYy6tD',
      'transaction_id': response.reference
    });
    
    // Read saved order data (survives page reload on live mobile payments)
    var _saved = {};
        try {
          _saved = window.__pendingOrder
                || JSON.parse(localStorage.getItem('pendingOrderData') || 'null')
                || JSON.parse(sessionStorage.getItem('pendingOrderData') || 'null')
                || {};
        } catch (e) { _saved = {}; }

        var name       = _saved.name       || (typeof name !== 'undefined' ? name : '')             || '';
        var email      = _saved.email      || (typeof email !== 'undefined' ? email : '')           || '';
        var phone      = _saved.phone      || (typeof phone !== 'undefined' ? phone : '')           || '';
        var address    = _saved.address    || (typeof address !== 'undefined' ? address : '')       || '';
        var orderItems = _saved.orderItems || (typeof orderItems !== 'undefined' ? orderItems : '') || '';
        var total      = _saved.total      || (typeof total !== 'undefined' ? total : 0)            || 0;
        var packFee    = _saved.packFee    || (typeof packFee !== 'undefined' ? packFee : 0)        || 0;

        var cartItemsArr = Object.values(cart).map(function(e) {
          return { name: e.label || e.item.name, note: null, qty: e.qty, unitPrice: e.item.price };
        });

        sessionStorage.setItem('timeoutOrder', JSON.stringify({
          id:            'TOR-' + Date.now(),
          reference:     response.reference,
          method:        'Card',
          date:          new Date().toISOString(),
          items:         cartItemsArr,
          deliveryFee:   0,
          serviceCharge: 0,
          takeawayFee:   packFee
        }));
// Save to localStorage for admin dashboard
(function() {
  var existing = [];
  try { existing = JSON.parse(localStorage.getItem('timeout_orders') || '[]'); } catch(_) {}
  var newOrder = {
    id:        Date.now(),
    ref:       response.reference,
    method:    'Card',
    time:      new Date().toLocaleString('en-NG'),
    status:    'Pending',
    total:     total,
    customer: { name: name, email: email, phone: phone, address: address },
    items:    Object.values(cart).map(function(e) {
      return { item: { name: e.label || e.item.name, cat: e.item.cat }, qty: e.qty, unitPrice: e.item.price };
    })
  };
  existing.push(newOrder);
  localStorage.setItem('timeout_orders', JSON.stringify(existing));
})();

    /* ═══ RELIABLE ORDER LOG (runs in the same scope, has the real values) ═══ */
    (function () {
      var rec = {
        ref: response.reference,
        name: name || '',
        phone: phone || '',
        address: address || '',
        items: orderItems || '',
        total: total || 0,
        status: 'paid',
        ts: Date.now(),
        iso: new Date().toISOString(),
        day: new Date().toLocaleDateString('en-GB', { timeZone: 'Africa/Lagos' })
      };
      /* One save, awaited and retried; one purchase event per reference.
         (Audit #3: this used to fire a fire-and-forget PUT and never check
         that the order reached the database. Audit #7: purchase fired up to
         three times for a single order.) */
      var _save = window.__TOsaveOrder
        ? window.__TOsaveOrder(rec.ref, rec)
        : Promise.resolve(false);
      _save.then(function (ok) {
        if (!ok && window.__TOorderFallback) window.__TOorderFallback(rec);
      });
      if (window.__TOpurchase) window.__TOpurchase(rec.ref, rec.total);
    })();


        // ── AUTO EMAIL NOTIFICATION (Web3Forms) ──────────────────
        // Fires automatically the moment Paystack confirms payment.
        // No customer action needed.
        fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            access_key:  '835754e3-15ac-493d-b197-3dfa217d6038',
            subject:     '🛒 New Order — Timeout Restaurant',
            from_name:   'Timeout Restaurant Website',
            to_email:    'anthonynwabuona@gmail.com',
            Customer:    name,
            Phone:       phone,
            Address:     address,
            'Order Summary': orderItems,
            'Total Paid':    naira(total),
            'Payment Ref':   response.reference,
            'Payment Method':'Card (Paystack)'
          })
        }).then(function(res) {
          return res.json();
        }).then(function(data) {
          if (data && data.success) {
            console.log('✅ Web3Forms email sent successfully');
          } else {
            console.warn('⚠️ Web3Forms email may not have sent:', data);
          }
        }).catch(function(err) {
          console.warn('❌ Web3Forms notification failed:', err);
        });
        // ─────────────────────────────────────────────────────────

        showSuccess(response.reference, name, phone, address, orderItems, total);
      },
      onClose: function () {
        history.replaceState(null, '', '/');
        payBtn.disabled    = false;
        payBtn.textContent = 'Pay Now 🔒';
      }
    });

    handler.openIframe();
    });
  });

  /* ─── SUCCESS ─── */
  function showSuccess(ref, name, phone, address, orderItems, total) {
    document.getElementById('successRef').textContent = ref;
    document.getElementById('successOverlay').classList.add('open');

    const msg = '✅ *New Order — Timeout Restaurant*\n\n' +
      '👤 *Customer:* ' + name + '\n' +
      '📞 *Phone:* '    + phone   + '\n' +
      '📍 *Address:* '  + address + '\n\n' +
      '🛒 *Order Summary:*\n' + orderItems + '\n\n' +
      '💰 *Total Paid:* ' + naira(total) + '\n' +
      '🧾 *Payment Ref:* ' + ref + '\n\n' +
      'Payment confirmed via Paystack ✅';

    document.getElementById('successWaBtn').onclick = function () {
      window.open('https://wa.me/' + PHONE + '?text=' + encodeURIComponent(msg), '_blank');
    };

    cart = {};
    updateCartUI();
    /* cart is empty: clear every card's badge without rebuilding the grid */
    Object.keys(cardIndex).forEach(function (id) { patchCard(Number(id)); });
  }

  document.getElementById('successDoneBtn').addEventListener('click', function () {
    document.getElementById('successOverlay').classList.remove('open');
  });

  /* ─── CATEGORY NAV ─── */
  document.getElementById('catNav').addEventListener('click', function (e) {
    const btn = e.target.closest('.cat-btn');
    if (!btn) return;
    document.querySelectorAll('.cat-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    activeCat = btn.dataset.cat;
    query     = '';
    document.getElementById('searchInput').value = '';
    document.getElementById('searchClear').classList.remove('visible');
    render();
    const menuEl = document.getElementById('menuSection');
    const navH   = document.querySelector('.cat-wrap').offsetHeight;
    const top    = menuEl.getBoundingClientRect().top + window.scrollY - navH - 10;
    window.scrollTo({ top: top, behavior: 'smooth' });
  });

  /* ─── SEARCH ─── */
  const searchInput = document.getElementById('searchInput');
  const searchClear = document.getElementById('searchClear');

  let searchTimer = null;
  let lastQuery   = '';
  searchInput.addEventListener('input', function () {
    const raw = searchInput.value.trim();
    searchClear.classList.toggle('visible', raw.length > 0);
    clearTimeout(searchTimer);
    /* 150 ms debounce: typing stays instant, but a fast typist never
       triggers a rebuild per keystroke. */
    searchTimer = setTimeout(function () {
      if (raw === lastQuery) return;
      lastQuery = raw;
      query = raw;
      if (query && activeCat !== 'all') {
        activeCat = 'all';
        document.querySelectorAll('.cat-btn').forEach(b =>
          b.classList.toggle('active', b.dataset.cat === 'all')
        );
      }
      render();
    }, 150);
  });

  function doClearSearch() {
    clearTimeout(searchTimer);
    query = ''; lastQuery = ''; searchInput.value = '';
    searchClear.classList.remove('visible');
    render(); searchInput.focus();
  }
  searchClear.addEventListener('click', doClearSearch);
  document.getElementById('clearBarBtn').addEventListener('click', doClearSearch);

  /* ─── EXPLORE BUTTON ─── */
  document.getElementById('exploreBtn').addEventListener('click', function () {
    const menuEl = document.getElementById('menuSection');
    const navH   = document.querySelector('.cat-wrap').offsetHeight;
    const top    = menuEl.getBoundingClientRect().top + window.scrollY - navH - 10;
    window.scrollTo({ top: top, behavior: 'smooth' });
  });

  /* ─── PROMO CTA ─── */
  document.getElementById('promoCta').addEventListener('click', function () {
    var _promoItem = items.find(function(i){ return i.id === 999; });
    if (_promoItem && isItemOut(_promoItem)) {
      alert('Sorry, this deal is currently unavailable. Please check back soon!');
      return;
    }
    addToCart(999); /* Promo bundle: Jollof Rice + Chicken */
    openCart();
  });

  /* ── FEATURED DEAL CARD PRICES ──────────────────────────────
     The card price must stay in sync with the cart at all times.
     (Audit finding #5.) */
  (function () {
    /* Both prices are editable from admin.html (Firebase menu_prices):
         item 87  = Jollof Rice + Chicken (normal menu price)
         item 999 = the deal price charged by the "Order Now" button
       If no deal price has been saved, the deal simply matches item 87. */
    var DEFAULT_ORIG  = 5600; // fallback Jollof Rice + Chicken price
    var DEFAULT_PROMO = 5600; // fallback deal price (no discount until one is saved)

    /* Read a price that Firebase has already delivered, if any */
    function livePrice(id) {
      var row = window.__sbPrices && window.__sbPrices.find(function (r) { return r.item_id === id; });
      return (row && typeof row.price === 'number') ? row.price : null;
    }

    function applyPromoPrice(ORIG, DEAL) {
      if (typeof DEAL !== 'number' || DEAL <= 0) DEAL = ORIG;
      var isDiscount = DEAL < ORIG;
      var savings    = ORIG - DEAL;
      var pct        = isDiscount ? Math.round((savings / ORIG) * 100) : 0;

      var priceMain  = document.getElementById('promoPriceMain');
      var priceWas   = document.getElementById('promoPriceWas');
      var priceLabel = document.getElementById('promoPriceLabel');
      var ctaPrice   = document.getElementById('promoCTAPrice');

      if (priceMain)  priceMain.textContent = '₦' + DEAL.toLocaleString();
      if (priceWas) {
        priceWas.textContent   = '₦' + ORIG.toLocaleString();
        priceWas.style.display = isDiscount ? 'inline' : 'none';
      }
      if (priceLabel) {
        priceLabel.textContent = isDiscount
          ? pct + '% Off — Save ₦' + savings.toLocaleString()
          : 'Deal price';
      }
      if (ctaPrice) {
        ctaPrice.innerHTML = isDiscount
          ? '<s style="color:#c8b89a;font-weight:600;font-size:0.85em;">₦' + ORIG.toLocaleString() + '</s>&nbsp;₦' + DEAL.toLocaleString()
          : '₦' + DEAL.toLocaleString();
      }

      /* Keep the cart in sync with what is displayed */
      var menu = window.__menuItems || [];
      var origItem = menu.find(function (i) { return i.id === 87; });
      if (origItem) origItem.price = ORIG;
      var dealItem = menu.find(function (i) { return i.id === 999; });
      if (dealItem) dealItem.price = DEAL;
    }

    /* Recompute whenever prices arrive from Firebase */
    window.__refreshPromoPrice = function () {
      var menu  = window.__menuItems || [];
      var oItem = menu.find(function (i) { return i.id === 87; });
      var dItem = menu.find(function (i) { return i.id === 999; });
      var ORIG  = livePrice(87)  || (oItem ? oItem.price : DEFAULT_ORIG);
      var DEAL  = livePrice(999) || (dItem ? dItem.price : DEFAULT_PROMO);
      applyPromoPrice(ORIG, DEAL);
    };

    window.__refreshPromoPrice();
    /* Prices may still be in flight — check again shortly */
    setTimeout(function () { if (typeof window.__refreshPromoPrice === 'function') window.__refreshPromoPrice(); }, 1500);
  })();

/* ─── CUSTOMER REVIEWS DATA ─── */
const reviews = [
  {
    name: "Chidinma Okoro",
    location: "Garki, Abuja",
    text: "The Jollof Rice + Chicken is actually better than what my mum cooks 😂 Portion is very generous and delivery was fast!",
    rating: 5,
    avatar: "👩🏽‍🍳"
  },
  {
    name: "Emmanuel Adebayo",
    location: "Maitama, Abuja",
    text: "Ordered Seafood Okro and Fisherman Soup for family dinner. Everything was fresh, well packaged and very delicious.",
    rating: 5,
    avatar: "🧔🏾"
  },
  {
    name: "Aisha Mohammed",
    location: "Wuse II, Abuja",
    text: "Their Catfish Pepper Soup is my weakness. I've ordered it more than 6 times this month. Always consistent!",
    rating: 5,
    avatar: "👩🏾"
  },
  {
    name: "David Okafor",
    location: "Asokoro, Abuja",
    text: "Jumbo Shawarma and Chinese Fried Rice combo is fire! Payment was smooth and food arrived hot.",
    rating: 5,
    avatar: "👨🏾‍💼"
  }
];

/* Render Reviews Function */
function renderReviews() {
  const grid = document.getElementById('reviewsGrid');
  if (!grid) return;

  grid.innerHTML = reviews.map(r => `
    <div class="review-card">
      <div class="stars">${'★'.repeat(r.rating)}</div>
      <div class="review-text">${r.text}</div>
      <div class="review-author">
        <div class="review-avatar">${r.avatar}</div>
        <div class="review-info">
          <h4>${r.name}</h4>
          <p>${r.location}</p>
        </div>
      </div>
    </div>
  `).join('');
}
  /* ─── INIT ─── */
  /* find all leftover "font-family: 'Cormorant'" fallbacks etc. */
  render();
updateCartUI();
renderReviews();        // ← Add this line

  /* Schedule renders through rAF so typing in search and rapid clicks
     never queue more than one full-grid rebuild per frame. */
  (function(){
    var queued=false;
    window.__renderMenu = function(){
      if(queued) return; queued=true;
      requestAnimationFrame(function(){ queued=false; render(); });
    };
  })();
