/* Spare parts catalog for parts.html.
   Mockup list of common parts a Mercury/Chaparral/Avalon dealer stocks or orders.
   Staff should confirm and edit this list (or later connect it to an inventory system).
   No prices or stock levels are shown: customers call or text to check. */
window.CAPRI_PART_CATEGORIES = [
  { id: "fluids", name: "Oil, Lube & Filters", blurb: "Quicksilver oils, gear lube and Mercury filters for routine maintenance." },
  { id: "engine", name: "Engine & Tune-Up", blurb: "Impellers, spark plugs, anodes and tune-up kits for Mercury and MerCruiser." },
  { id: "props", name: "Props & Lower Unit", blurb: "Aluminum and stainless props, prop hardware and lower unit service parts." },
  { id: "electrical", name: "Batteries & Electrical", blurb: "Marine batteries, switches, fuses, nav lights and wiring." },
  { id: "trailer", name: "Trailer Parts", blurb: "Bearings, hubs, lights, winch straps and tie-downs." },
  { id: "safety", name: "Safety Gear", blurb: "Life jackets, throwables, extinguishers and signaling devices." },
  { id: "docking", name: "Docking & Anchoring", blurb: "Dock lines, fenders, anchors and mooring hardware." },
  { id: "oem", name: "Chaparral, Avalon & Aura OEM", blurb: "Factory parts for the boats we sell, ordered by hull ID (HIN)." }
];

window.CAPRI_PARTS = [
  { name: "Quicksilver 4-stroke outboard oil", cat: "fluids", brand: "Quicksilver", fits: "Mercury FourStroke outboards" },
  { name: "Quicksilver 2-cycle oil", cat: "fluids", brand: "Quicksilver", fits: "2-stroke outboards" },
  { name: "Quicksilver high performance gear lube", cat: "fluids", brand: "Quicksilver", fits: "Outboard and sterndrive lower units" },
  { name: "Engine oil filter", cat: "fluids", brand: "Mercury", fits: "Mercury outboards and MerCruiser (by model)" },
  { name: "Water-separating fuel filter", cat: "fluids", brand: "Mercury", fits: "Outboards and sterndrives (by model)" },
  { name: "Fuel stabilizer & storage treatment", cat: "fluids", brand: "Quicksilver", fits: "All gasoline engines" },
  { name: "Water pump impeller kit", cat: "engine", brand: "Mercury", fits: "Outboards and MerCruiser (by model)" },
  { name: "Spark plugs", cat: "engine", brand: "NGK / Champion", fits: "Matched to your engine model" },
  { name: "Sacrificial anodes", cat: "engine", brand: "Quicksilver", fits: "Outboards and Bravo / Alpha drives" },
  { name: "100-hour service kit", cat: "engine", brand: "Mercury", fits: "Mercury FourStroke and Verado (by HP)" },
  { name: "Thermostat & gasket", cat: "engine", brand: "Mercury", fits: "By engine model" },
  { name: "Aluminum propeller", cat: "props", brand: "Mercury", fits: "Sized to your engine and boat" },
  { name: "Stainless steel propeller", cat: "props", brand: "Mercury", fits: "Enertia, Tempest, Bravo props (by model)" },
  { name: "Prop nut & thrust washer kit", cat: "props", brand: "Mercury", fits: "Outboards and sterndrives" },
  { name: "Lower unit seal kit", cat: "props", brand: "Mercury", fits: "By drive model" },
  { name: "Marine starting / dual-purpose battery", cat: "electrical", brand: "Marine", fits: "Group 24 / 27 / 31" },
  { name: "Battery switch", cat: "electrical", brand: "Marine", fits: "Single and dual battery systems" },
  { name: "Navigation light bulbs & LED replacements", cat: "electrical", brand: "Marine", fits: "Bow and stern lights" },
  { name: "Fuses & breakers", cat: "electrical", brand: "Marine", fits: "ATC/ATO blade fuses, panel breakers" },
  { name: "Trailer bearing kit", cat: "trailer", brand: "Trailer", fits: "Common axle sizes" },
  { name: "Bearing protectors / buddies", cat: "trailer", brand: "Trailer", fits: "Common hub sizes" },
  { name: "Trailer light kit", cat: "trailer", brand: "Trailer", fits: "Submersible LED" },
  { name: "Winch strap & hook", cat: "trailer", brand: "Trailer", fits: "Standard bow winches" },
  { name: "Transom tie-down straps", cat: "trailer", brand: "Trailer", fits: "Universal" },
  { name: "USCG-approved life jackets", cat: "safety", brand: "Various", fits: "Adult, youth and child sizes" },
  { name: "Throwable cushion / ring", cat: "safety", brand: "Various", fits: "Required on boats 16 ft and over" },
  { name: "Marine fire extinguisher", cat: "safety", brand: "Various", fits: "USCG-rated" },
  { name: "Visual distress signals & whistle / horn", cat: "safety", brand: "Various", fits: "Signaling kits" },
  { name: "Dock lines", cat: "docking", brand: "Various", fits: "3/8\" and 1/2\" double-braid" },
  { name: "Boat fenders", cat: "docking", brand: "Various", fits: "Sized to your boat" },
  { name: "Anchor kit with rode", cat: "docking", brand: "Various", fits: "Fluke and grapnel styles" },
  { name: "Cleats & hardware", cat: "docking", brand: "Various", fits: "Stainless deck hardware" },
  { name: "Chaparral OEM parts", cat: "oem", brand: "Chaparral", fits: "Order with your hull ID (HIN)" },
  { name: "Avalon pontoon OEM parts", cat: "oem", brand: "Avalon", fits: "Order with your hull ID (HIN)" },
  { name: "Aura pontoon OEM parts", cat: "oem", brand: "Aura", fits: "Order with your hull ID (HIN)" },
  { name: "Replacement covers & bimini parts", cat: "oem", brand: "OEM", fits: "By boat model" }
];
