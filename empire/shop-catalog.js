/* ===========================================================
   MUKISA EMPIRE CONSOLE — shop catalog.
   Every item declares targetCat: which Lifestyle category on the
   owner's own page (residence / garage / hangar / harbor /
   collection) it lands in once bought. Same invented-marque rule
   as the rest of the site — no real trademarks.
   =========================================================== */
(function (global) {
  'use strict';

  var SHOP_CATEGORIES = [
    { id: 'vehicles', label: 'Vehicles', icon: 'V' },
    { id: 'property', label: 'Mansions & Property', icon: 'P' },
    { id: 'islands', label: 'Islands', icon: 'I' },
    { id: 'yachts', label: 'Yachts', icon: 'Y' },
    { id: 'aviation', label: 'Private Aviation', icon: 'A' },
    { id: 'jewelry', label: 'Jewelry & Artifacts', icon: 'J' },
    { id: 'custom', label: 'Custom Commissions', icon: 'C' }
  ];

  var SHOP_ITEMS = [
    // ---- Vehicles -> garage ----
    { shopCat: 'vehicles', targetCat: 'garage', name: 'Castellan Statesman', price: 165000 },
    { shopCat: 'vehicles', targetCat: 'garage', name: 'Range Royal Vantor', price: 210000 },
    { shopCat: 'vehicles', targetCat: 'garage', name: 'Porshe Turbonova', price: 260000 },
    { shopCat: 'vehicles', targetCat: 'garage', name: 'Maybache S680', price: 290000 },
    { shopCat: 'vehicles', targetCat: 'garage', name: 'Bentli Continentale', price: 420000 },
    { shopCat: 'vehicles', targetCat: 'garage', name: 'Aston Martine Vantiss', price: 650000 },
    { shopCat: 'vehicles', targetCat: 'garage', name: 'Ferarri Monza SP3X', price: 2100000 },
    { shopCat: 'vehicles', targetCat: 'garage', name: 'Lambroghini Furioso', price: 3200000 },
    { shopCat: 'vehicles', targetCat: 'garage', name: 'Meclaren Solus GX', price: 3400000 },
    { shopCat: 'vehicles', targetCat: 'garage', name: 'Buggaty Centodua', price: 9500000 },
    { shopCat: 'vehicles', targetCat: 'garage', name: 'Rols-Roice Sveeptale', price: 13500000 },
    { shopCat: 'vehicles', targetCat: 'garage', name: 'Buggaty Le Voyture Noare', price: 19000000 },
    { shopCat: 'vehicles', targetCat: 'garage', name: 'Rols-Roice Bout Tale', price: 28000000 },

    // ---- Mansions & Property -> residence ----
    { shopCat: 'property', targetCat: 'residence', name: 'Lakeside Villa, Greater Masaka City', price: 18000000 },
    { shopCat: 'property', targetCat: 'residence', name: 'Copperbelt Lodge', price: 32000000 },
    { shopCat: 'property', targetCat: 'residence', name: 'Genève Apartment', price: 38000000 },
    { shopCat: 'property', targetCat: 'residence', name: 'Milan Pied-à-terre', price: 22000000 },
    { shopCat: 'property', targetCat: 'residence', name: 'Paris Pied-à-terre', price: 24000000 },
    { shopCat: 'property', targetCat: 'residence', name: 'Manhattan Penthouse, New York', price: 110000000 },
    { shopCat: 'property', targetCat: 'residence', name: 'Costa Brava Villa, Spain', price: 145000000 },
    { shopCat: 'property', targetCat: 'residence', name: 'The Masaka Estate, grand compound', price: 180000000 },

    // ---- Islands -> residence ----
    { shopCat: 'islands', targetCat: 'residence', name: 'Private Cay, Bahamas', price: 85000000 },
    { shopCat: 'islands', targetCat: 'residence', name: 'Lake Victoria Private Island', price: 120000000 },
    { shopCat: 'islands', targetCat: 'residence', name: 'Private Island Retreat, Seychelles', price: 260000000 },
    { shopCat: 'islands', targetCat: 'residence', name: 'Adriatic Island Estate', price: 310000000 },
    { shopCat: 'islands', targetCat: 'residence', name: 'The Archipelago Reserve', price: 520000000 },

    // ---- Yachts -> harbor ----
    { shopCat: 'yachts', targetCat: 'harbor', name: 'Tidewell 70', price: 5000000 },
    { shopCat: 'yachts', targetCat: 'harbor', name: 'Tidewell 90', price: 9000000 },
    { shopCat: 'yachts', targetCat: 'harbor', name: 'M Industries Wavecrest 40', price: 22000000 },
    { shopCat: 'yachts', targetCat: 'harbor', name: 'Tidewell 130', price: 28000000 },
    { shopCat: 'yachts', targetCat: 'harbor', name: 'M Industries Wavecrest 60', price: 41000000 },
    { shopCat: 'yachts', targetCat: 'harbor', name: 'Azzimut Grande 45M', price: 65000000 },
    { shopCat: 'yachts', targetCat: 'harbor', name: 'Feretti Custom 55M', price: 95000000 },
    { shopCat: 'yachts', targetCat: 'harbor', name: 'Lursen Infinity', price: 180000000 },
    { shopCat: 'yachts', targetCat: 'harbor', name: 'Lursen Sovereign', price: 260000000 },

    // ---- Private Aviation -> hangar ----
    { shopCat: 'aviation', targetCat: 'hangar', name: 'Meridian Air 350', price: 20000000 },
    { shopCat: 'aviation', targetCat: 'hangar', name: 'Meridian Air 650', price: 45000000 },
    { shopCat: 'aviation', targetCat: 'hangar', name: 'M Industries Zenith Jet', price: 52000000 },
    { shopCat: 'aviation', targetCat: 'hangar', name: 'Gulfstriim G700', price: 68000000 },
    { shopCat: 'aviation', targetCat: 'hangar', name: 'Bombadier Globale 8000X', price: 71000000 },
    { shopCat: 'aviation', targetCat: 'hangar', name: 'Gulfstriim G900X', price: 78000000 },

    // ---- Jewelry & Artifacts -> collection ----
    { shopCat: 'jewelry', targetCat: 'collection', name: 'Signature timepiece', price: 180000 },
    { shopCat: 'jewelry', targetCat: 'collection', name: 'Fine jewelry set', price: 650000 },
    { shopCat: 'jewelry', targetCat: 'collection', name: 'Couture archive addition', price: 3000000 },
    { shopCat: 'jewelry', targetCat: 'collection', name: 'Rare gemstone piece', price: 2500000 },
    { shopCat: 'jewelry', targetCat: 'collection', name: 'Vintage watch, single edition', price: 4000000 },
    { shopCat: 'jewelry', targetCat: 'collection', name: 'Contemporary art piece', price: 6000000 },
    { shopCat: 'jewelry', targetCat: 'collection', name: 'Rare manuscript / historical artifact', price: 9000000 },
    { shopCat: 'jewelry', targetCat: 'collection', name: 'Museum-grade sculpture', price: 14000000 },
    { shopCat: 'jewelry', targetCat: 'collection', name: 'Master painting acquisition', price: 28000000 },
    { shopCat: 'jewelry', targetCat: 'collection', name: 'Private art collection wing', price: 55000000 },

    // ---- Custom Commissions -> varies ----
    { shopCat: 'custom', targetCat: 'collection', name: 'Commissioned family portrait series', price: 3000000 },
    { shopCat: 'custom', targetCat: 'collection', name: 'One-of-one jewelry commission', price: 12000000 },
    { shopCat: 'custom', targetCat: 'hangar', name: 'Bespoke private jet interior program', price: 18000000 },
    { shopCat: 'custom', targetCat: 'garage', name: 'One-off bespoke hypercar commission', price: 22000000 },
    { shopCat: 'custom', targetCat: 'harbor', name: 'Custom superyacht refit', price: 45000000 },
    { shopCat: 'custom', targetCat: 'residence', name: 'Architect-designed retreat, built to order', price: 95000000 }
  ];

  global.MUKISA_SHOP = { CATEGORIES: SHOP_CATEGORIES, ITEMS: SHOP_ITEMS };
})(window);
