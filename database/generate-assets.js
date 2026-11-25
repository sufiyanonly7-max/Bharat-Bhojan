/**
 * Bharat Bhojan - Indian Food Atlas Asset Generator
 * Generates distinct, lightweight museum-plate SVG illustrations for traditional Indian dishes
 * matching the Forest Green, Stone, Sage, and Brass editorial palette.
 * Ensures zero broken images and complete offline reliability.
 */

const fs = require('fs');
const path = require('path');

const imagesDir = path.join(__dirname, '..', 'public', 'assets', 'images');
if (!fs.existsSync(imagesDir)) {
    fs.mkdirSync(imagesDir, { recursive: true });
}

// Editorial Atlas Color System (derived strictly from Forest Green & Stone design tokens)
const palettes = {
    forestArchive: { bg: '#E4EAE5', frame: '#173C35', accent: '#173C35', secondary: '#587D70', gold: '#D9B96E', ink: '#182822', paper: '#F3F1EB' },
    botanicalSage: { bg: '#EDF1EC', frame: '#587D70', accent: '#254E45', secondary: '#587D70', gold: '#D9B96E', ink: '#182822', paper: '#FAF9F5' },
    brassStone:    { bg: '#F3F1EB', frame: '#173C35', accent: '#8E6D2F', secondary: '#587D70', gold: '#D9B96E', ink: '#182822', paper: '#FFFFFF' },
    slateHeritage: { bg: '#EAEEEC', frame: '#1F3B34', accent: '#36584E', secondary: '#739185', gold: '#D9B96E', ink: '#182822', paper: '#F7F6F1' }
};

const dishSvgs = [
    { file: 'placeholder.svg', plate: '00', title: 'Traditional Indian Dish', region: 'Indian Food Atlas', palette: 'forestArchive', symbol: 'thali' },
    { file: 'litti-chokha.svg', plate: '01', title: 'Litti Chokha', region: 'Bihar · East India', palette: 'brassStone', symbol: 'litti' },
    { file: 'thekua.svg', plate: '02', title: 'Thekua', region: 'Bihar · Festival Prasad', palette: 'brassStone', symbol: 'sweet' },
    { file: 'sattu-ghol.svg', plate: '03', title: 'Sattu Ghol', region: 'Bihar · Cooling Drink', palette: 'botanicalSage', symbol: 'drink' },
    { file: 'silao-khaja.svg', plate: '04', title: 'Silao Khaja', region: 'Bihar · GI Heritage', palette: 'brassStone', symbol: 'pastry' },
    { file: 'mithila-makhana-kheer.svg', plate: '05', title: 'Mithila Makhana Kheer', region: 'Bihar · GI Heritage', palette: 'forestArchive', symbol: 'kheer' },
    { file: 'bihari-malpua.svg', plate: '06', title: 'Bihari Malpua', region: 'Bihar · Festive Sweet', palette: 'brassStone', symbol: 'flatbread' },
    { file: 'dal-pittha.svg', plate: '07', title: 'Dal Pittha', region: 'Bihar · Steamed Bagiya', palette: 'botanicalSage', symbol: 'dumpling' },
    { file: 'gaya-tilkut.svg', plate: '08', title: 'Gaya Tilkut', region: 'Bihar · Artisanal Sweet', palette: 'slateHeritage', symbol: 'sesame' },
    { file: 'mishti-doi.svg', plate: '09', title: 'Mishti Doi', region: 'West Bengal · Clay Handi', palette: 'brassStone', symbol: 'handi' },
    { file: 'machher-jhol.svg', plate: '10', title: 'Machher Jhol', region: 'West Bengal · River Carp', palette: 'forestArchive', symbol: 'fish' },
    { file: 'chhena-poda.svg', plate: '11', title: 'Chhena Poda', region: 'Odisha · Baked Confection', palette: 'brassStone', symbol: 'cake' },
    { file: 'dalma.svg', plate: '12', title: 'Dalma', region: 'Odisha · Temple Lentils', palette: 'botanicalSage', symbol: 'bowl' },
    { file: 'sarson-saag.svg', plate: '13', title: 'Sarson Ka Saag', region: 'Punjab · Makki Roti', palette: 'forestArchive', symbol: 'saag' },
    { file: 'rogan-josh.svg', plate: '14', title: 'Kashmiri Rogan Josh', region: 'Kashmir · Wazwan', palette: 'slateHeritage', symbol: 'curry' },
    { file: 'himachali-siddu.svg', plate: '15', title: 'Himachali Siddu', region: 'Himachal · Mountain Bread', palette: 'brassStone', symbol: 'bread' },
    { file: 'garhwal-fannah.svg', plate: '16', title: 'Garhwal Ka Fannah', region: 'Uttarakhand · Gahat Dal', palette: 'slateHeritage', symbol: 'ironpot' },
    { file: 'kadhi-pakora.svg', plate: '17', title: 'Kadhi Pakora', region: 'Uttar Pradesh · Tangy Kadhi', palette: 'botanicalSage', symbol: 'bowl' },
    { file: 'dal-baati.svg', plate: '18', title: 'Dal Baati Churma', region: 'Rajasthan · Mewar Heritage', palette: 'brassStone', symbol: 'baati' },
    { file: 'gatte-sabzi.svg', plate: '19', title: 'Gatte Ki Sabzi', region: 'Rajasthan · Desert Cuisine', palette: 'slateHeritage', symbol: 'curry' },
    { file: 'gujarati-dhokla.svg', plate: '20', title: 'Gujarati Dhokla', region: 'Gujarat · Fermented Farsan', palette: 'brassStone', symbol: 'dhokla' },
    { file: 'puran-poli.svg', plate: '21', title: 'Puran Poli', region: 'Maharashtra · Festive Bread', palette: 'brassStone', symbol: 'flatbread' },
    { file: 'misal-pav.svg', plate: '22', title: 'Maharashtrian Misal', region: 'Maharashtra · Sprouted Matki', palette: 'slateHeritage', symbol: 'curry' },
    { file: 'goan-fish-curry.svg', plate: '23', title: 'Goan Fish Curry', region: 'Goa · Kokum & Coconut', palette: 'forestArchive', symbol: 'fish' },
    { file: 'goan-bebinca.svg', plate: '24', title: 'Goan Bebinca', region: 'Goa · GI Layered Dessert', palette: 'brassStone', symbol: 'cake' },
    { file: 'masala-dosa.svg', plate: '25', title: 'Masala Dosa', region: 'Karnataka · Crisp Crepe', palette: 'botanicalSage', symbol: 'dosa' },
    { file: 'ven-pongal.svg', plate: '26', title: 'Ven Pongal', region: 'Tamil Nadu · Harvest Feast', palette: 'brassStone', symbol: 'bowl' },
    { file: 'kerala-appam.svg', plate: '27', title: 'Kerala Palappam', region: 'Kerala · Lacy Fermented Bowl', palette: 'forestArchive', symbol: 'appam' },
    { file: 'kerala-avial.svg', plate: '28', title: 'Kerala Avial', region: 'Kerala · Coconut Sadya', palette: 'botanicalSage', symbol: 'saag' },
    { file: 'bisi-bele-bath.svg', plate: '29', title: 'Bisi Bele Bath', region: 'Karnataka · Mysore Palace', palette: 'slateHeritage', symbol: 'bowl' },
    { file: 'hyderabadi-haleem.svg', plate: '30', title: 'Hyderabadi Haleem', region: 'Telangana · GI Pounded Stew', palette: 'slateHeritage', symbol: 'handi' },
    { file: 'indori-poha.svg', plate: '31', title: 'Indori Poha', region: 'Madhya Pradesh · Malwa Street', palette: 'brassStone', symbol: 'poha' },
    { file: 'bhutte-ka-kees.svg', plate: '32', title: 'Bhutte Ka Kees', region: 'Madhya Pradesh · Grated Corn', palette: 'botanicalSage', symbol: 'corn' },
    { file: 'omita-khaar.svg', plate: '33', title: 'Omita Khaar', region: 'Assam · Banana Kolakhar', palette: 'forestArchive', symbol: 'bowl' },
    { file: 'masor-tenga.svg', plate: '34', title: 'Masor Tenga', region: 'Assam · Ou Tenga Broth', palette: 'botanicalSage', symbol: 'fish' },
    { file: 'naga-pork.svg', plate: '35', title: 'Naga Pork & Bamboo', region: 'Nagaland · Fermented Shoot', palette: 'slateHeritage', symbol: 'meat' },
    { file: 'manipuri-kangshoi.svg', plate: '36', title: 'Manipuri Kangshoi', region: 'Manipur · Ngari Broth', palette: 'forestArchive', symbol: 'bowl' },
    { file: 'himalayan-thukpa.svg', plate: '37', title: 'Himalayan Thukpa', region: 'Sikkim · Mountain Soup', palette: 'botanicalSage', symbol: 'noodles' }
];

function renderArtworkBySymbol(symbol, p) {
    switch (symbol) {
        case 'litti':
        case 'baati':
            return `
              <ellipse cx="0" cy="24" rx="98" ry="26" fill="${p.paper}" stroke="${p.frame}" stroke-width="1.5"/>
              <circle cx="-30" cy="2" r="22" fill="${p.gold}" stroke="${p.frame}" stroke-width="1.5"/>
              <circle cx="28" cy="0" r="23" fill="${p.gold}" stroke="${p.frame}" stroke-width="1.5"/>
              <circle cx="0" cy="-16" r="21" fill="#C49E4E" stroke="${p.frame}" stroke-width="1.5"/>
              <path d="M-36 0 Q-30 -6 -24 2 M22 -4 Q28 4 34 -2 M-5 -20 Q2 -12 7 -18" stroke="${p.frame}" stroke-width="1.2" fill="none"/>
              <ellipse cx="0" cy="22" rx="45" ry="11" fill="${p.secondary}" opacity="0.28"/>`;
        case 'drink':
            return `
              <path d="M-34 -42 L34 -42 L26 42 C24 50 -24 50 -26 42 Z" fill="${p.paper}" stroke="${p.frame}" stroke-width="2"/>
              <path d="M-30 -16 L30 -16 L24 38 C22 44 -22 44 -24 38 Z" fill="${p.gold}" opacity="0.72"/>
              <ellipse cx="0" cy="-16" rx="30" ry="7" fill="${p.gold}" stroke="${p.frame}" stroke-width="1.2"/>
              <path d="M6 -56 L22 18" stroke="${p.frame}" stroke-width="2.5" stroke-linecap="round"/>
              <path d="M-16 -24 C-22 -38 -6 -40 -2 -28" fill="${p.secondary}"/>`;
        case 'dosa':
        case 'appam':
            return `
              <ellipse cx="0" cy="26" rx="112" ry="30" fill="${p.paper}" stroke="${p.frame}" stroke-width="1.5"/>
              <path d="M-85 16 L75 -24 C90 -10 85 18 65 24 L-75 28 C-92 26 -95 20 -85 16 Z" fill="${p.gold}" stroke="${p.frame}" stroke-width="1.5"/>
              <circle cx="48" cy="22" r="18" fill="${p.paper}" stroke="${p.frame}" stroke-width="1.5"/>
              <circle cx="48" cy="22" r="13" fill="${p.secondary}" opacity="0.7"/>
              <circle cx="-48" cy="24" r="15" fill="${p.paper}" stroke="${p.frame}" stroke-width="1.5"/>
              <circle cx="-48" cy="24" r="10" fill="${p.gold}" opacity="0.5"/>`;
        case 'dhokla':
        case 'cake':
            return `
              <rect x="-78" y="20" width="156" height="12" rx="2" fill="${p.paper}" stroke="${p.frame}" stroke-width="1.5"/>
              <rect x="-56" y="-22" width="48" height="40" fill="${p.gold}" stroke="${p.frame}" stroke-width="1.5"/>
              <rect x="6" y="-22" width="48" height="40" fill="${p.gold}" stroke="${p.frame}" stroke-width="1.5"/>
              <rect x="-25" y="-44" width="48" height="36" fill="#E3C77F" stroke="${p.frame}" stroke-width="1.5"/>
              <circle cx="-35" cy="-10" r="2" fill="${p.frame}"/><circle cx="28" cy="-8" r="2" fill="${p.frame}"/>
              <path d="M-8 -44 C-14 -56 2 -60 6 -48" fill="${p.secondary}"/>`;
        case 'pastry':
        case 'sweet':
        case 'sesame':
            return `
              <ellipse cx="0" cy="26" rx="102" ry="26" fill="${p.paper}" stroke="${p.frame}" stroke-width="1.5"/>
              <ellipse cx="-26" cy="4" rx="26" ry="18" fill="${p.gold}" stroke="${p.frame}" stroke-width="1.5"/>
              <ellipse cx="26" cy="6" rx="26" ry="18" fill="${p.gold}" stroke="${p.frame}" stroke-width="1.5"/>
              <ellipse cx="0" cy="-14" rx="28" ry="19" fill="#E5CA84" stroke="${p.frame}" stroke-width="1.5"/>
              <path d="M-12 -14 L12 -14 M0 -24 L0 -4" stroke="${p.frame}" stroke-width="1.1"/>`;
        case 'dumpling':
        case 'bread':
        case 'flatbread':
            return `
              <ellipse cx="0" cy="28" rx="106" ry="28" fill="${p.paper}" stroke="${p.frame}" stroke-width="1.5"/>
              <path d="M-54 12 C-42 -24 42 -24 54 12 C34 26 -34 26 -54 12 Z" fill="${p.gold}" stroke="${p.frame}" stroke-width="1.5"/>
              <path d="M-36 12 Q0 -8 36 12" fill="none" stroke="${p.frame}" stroke-width="1.2" stroke-dasharray="3 3"/>
              <circle cx="0" cy="-4" r="5" fill="${p.secondary}"/>`;
        case 'fish':
            return `
              <ellipse cx="0" cy="24" rx="106" ry="30" fill="${p.paper}" stroke="${p.frame}" stroke-width="1.5"/>
              <ellipse cx="0" cy="20" rx="88" ry="22" fill="${p.gold}" opacity="0.35"/>
              <path d="M-45 6 C-15 -18 25 -14 48 6 C25 24 -15 24 -45 6 Z" fill="${p.secondary}" stroke="${p.frame}" stroke-width="1.5"/>
              <path d="M48 6 L66 -6 L62 18 Z" fill="${p.secondary}" stroke="${p.frame}" stroke-width="1.5"/>
              <circle cx="-26" cy="4" r="3" fill="${p.paper}"/>
              <circle cx="10" cy="-2" r="6" fill="${p.gold}" opacity="0.7"/>`;
        case 'saag':
        case 'corn':
        case 'poha':
            return `
              <path d="M-76 0 C-72 48 72 48 76 0 Z" fill="${p.accent}" stroke="${p.frame}" stroke-width="1.5"/>
              <ellipse cx="0" cy="0" rx="76" ry="18" fill="${p.paper}" stroke="${p.frame}" stroke-width="1.5"/>
              <ellipse cx="0" cy="0" rx="64" ry="13" fill="${p.secondary}" opacity="0.85"/>
              <circle cx="-18" cy="-4" r="7" fill="${p.gold}"/>
              <circle cx="16" cy="2" r="8" fill="${p.gold}"/>
              <path d="M-4 -10 C-10 -22 6 -24 8 -10" fill="${p.accent}"/>`;
        case 'noodles':
        case 'kheer':
        case 'handi':
        case 'bowl':
        case 'curry':
        case 'ironpot':
        case 'meat':
        default:
            return `
              <ellipse cx="0" cy="42" rx="92" ry="14" fill="${p.frame}" opacity="0.09"/>
              <path d="M-72 0 C-68 46 68 46 72 0 Z" fill="${p.accent}" stroke="${p.frame}" stroke-width="1.5"/>
              <ellipse cx="0" cy="0" rx="72" ry="18" fill="${p.paper}" stroke="${p.frame}" stroke-width="1.5"/>
              <ellipse cx="0" cy="0" rx="60" ry="13" fill="${p.gold}" opacity="0.55"/>
              <circle cx="-14" cy="-2" r="9" fill="${p.secondary}" opacity="0.85"/>
              <circle cx="15" cy="1" r="10" fill="${p.gold}" stroke="${p.frame}" stroke-width="1"/>
              <path d="M-24 -26 C-28 -44 -14 -52 -20 -68 M0 -30 C6 -48 -6 -58 0 -74 M24 -26 C18 -44 32 -52 26 -68" fill="none" stroke="${p.secondary}" stroke-width="1.8" stroke-linecap="round"/>`;
    }
}

function escapeXml(str) {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
}

function generateSvgContent(item) {
    const p = palettes[item.palette] || palettes.forestArchive;
    const artwork = renderArtworkBySymbol(item.symbol, p);
    const safeTitle = escapeXml(item.title);
    const safeRegion = escapeXml(item.region.toUpperCase());

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 400" width="100%" height="100%">
  <!-- Archival Stone & Botanical Backdrop -->
  <rect width="600" height="400" fill="${p.bg}"/>
  <rect x="14" y="14" width="572" height="372" fill="none" stroke="${p.frame}" stroke-width="1" opacity="0.35"/>
  <rect x="20" y="20" width="560" height="360" fill="none" stroke="${p.frame}" stroke-width="0.5" opacity="0.25"/>

  <!-- Cartographic / Botanical Grid Lines -->
  <g opacity="0.14" stroke="${p.frame}" stroke-width="1" fill="none">
    <circle cx="300" cy="175" r="118" stroke-dasharray="4 4"/>
    <circle cx="300" cy="175" r="92"/>
    <line x1="140" y1="175" x2="460" y2="175"/>
    <line x1="300" y1="42" x2="300" y2="308"/>
  </g>

  <!-- Museum Plate Index Tag -->
  <text x="36" y="46" font-family="'Inter', 'Segoe UI', sans-serif" font-size="11" font-weight="600" fill="${p.frame}" letter-spacing="1.5" opacity="0.75">
    PLATE NO. ${escapeXml(item.plate)} · ILLUSTRATED ARCHIVE
  </text>
  <circle cx="556" cy="42" r="5" fill="${p.gold}"/>

  <!-- Dish Illustration Composition -->
  <g transform="translate(300, 178)">
    ${artwork}
  </g>

  <!-- Editorial Caption Footer Strip -->
  <line x1="40" y1="308" x2="560" y2="308" stroke="${p.frame}" stroke-width="1" opacity="0.25"/>
  <text x="300" y="336" font-family="Georgia, 'Times New Roman', serif" font-size="23" font-weight="bold" fill="${p.ink}" text-anchor="middle">
    ${safeTitle}
  </text>
  <text x="300" y="360" font-family="'Inter', 'Segoe UI', sans-serif" font-size="11" font-weight="600" fill="${p.secondary}" text-anchor="middle" letter-spacing="1.8">
    ${safeRegion}
  </text>
</svg>`;
}

dishSvgs.forEach(item => {
    const filePath = path.join(imagesDir, item.file);
    fs.writeFileSync(filePath, generateSvgContent(item), 'utf8');
});

console.log(`✓ Generated ${dishSvgs.length} Atlas plate SVG illustrations in public/assets/images/`);
