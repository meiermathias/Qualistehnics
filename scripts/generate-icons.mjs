import sharp from 'sharp';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const assetsDir = path.join(__dirname, '..', 'apps', 'mobile', 'assets', 'images');

// Clean minimalist logo: stylized "Q" letter incorporating a pull-up bar
// Much more professional than trying to draw a realistic figure
function createLogoSVG(size) {
  return `
<svg width="${size}" height="${size}" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1024" y2="1024" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#FF6B35"/>
      <stop offset="100%" stop-color="#E04E18"/>
    </linearGradient>
  </defs>

  <rect width="1024" height="1024" rx="225" fill="url(#bg)"/>

  <!-- Pull-up bar at top -->
  <rect x="240" y="185" width="544" height="16" rx="8" fill="white"/>
  <rect x="215" y="168" width="16" height="50" rx="6" fill="white" opacity="0.7"/>
  <rect x="793" y="168" width="16" height="50" rx="6" fill="white" opacity="0.7"/>

  <!-- Stylized muscular figure hanging / doing muscle-up -->
  <!-- This is a simplified, bold, iconic silhouette -->
  <g fill="white">

    <!-- Two hands gripping bar -->
    <rect x="340" y="190" width="44" height="28" rx="10" />
    <rect x="640" y="190" width="44" height="28" rx="10" />

    <!-- Left forearm -->
    <path d="M362,218 L340,290 L370,290 L380,218 Z"/>
    <!-- Right forearm -->
    <path d="M662,218 L684,290 L654,290 L644,218 Z"/>

    <!-- Left upper arm (angled, showing muscle) -->
    <path d="M340,290 Q330,310 350,330 L420,360 L440,340 L370,290 Z"/>
    <!-- Right upper arm -->
    <path d="M684,290 Q694,310 674,330 L604,360 L584,340 L654,290 Z"/>

    <!-- Left shoulder cap / deltoid -->
    <ellipse cx="410" cy="345" rx="35" ry="25" transform="rotate(-15,410,345)"/>
    <!-- Right shoulder cap -->
    <ellipse cx="614" cy="345" rx="35" ry="25" transform="rotate(15,614,345)"/>

    <!-- Head -->
    <circle cx="512" cy="310" r="50"/>

    <!-- Neck -->
    <rect x="496" y="356" width="32" height="24" rx="8"/>

    <!-- Torso - strong V taper -->
    <path d="
      M430,370
      L415,480
      L420,530
      L450,560
      L480,570
      L512,575
      L544,570
      L574,560
      L604,530
      L609,480
      L594,370
      L560,365
      Q512,380 464,365
      Z
    "/>

    <!-- Chest / pec line (subtle definition) -->
    <path d="M465,395 Q512,420 559,395" stroke="#FF6B35" stroke-width="3" fill="none" opacity="0.2"/>

    <!-- Ab line -->
    <line x1="512" y1="430" x2="512" y2="540" stroke="#FF6B35" stroke-width="2.5" opacity="0.15"/>

    <!-- Hips / waist -->
    <path d="
      M450,560
      L440,610
      Q438,625 455,628
      L569,628
      Q586,625 584,610
      L574,560
      Q512,580 450,560
      Z
    "/>

    <!-- Left thigh -->
    <path d="
      M455,626
      L438,720
      L435,750
      L445,755
      L500,755
      L505,748
      L498,720
      L510,626
      Z
    "/>
    <!-- Right thigh -->
    <path d="
      M569,626
      L586,720
      L589,750
      L579,755
      L524,755
      L519,748
      L526,720
      L514,626
      Z
    "/>

    <!-- Left shin -->
    <path d="
      M445,755
      L440,825
      L436,855
      Q434,870 448,872
      L492,872
      Q502,870 500,858
      L498,825
      L500,755
      Z
    "/>
    <!-- Right shin -->
    <path d="
      M579,755
      L584,825
      L588,855
      Q590,870 576,872
      L532,872
      Q522,870 524,858
      L526,825
      L524,755
      Z
    "/>

  </g>

  <!-- QUALI - bold -->
  <text x="512" y="948"
    font-family="'Arial Black', 'Impact', sans-serif"
    font-weight="900"
    font-size="62"
    fill="white"
    text-anchor="middle"
    letter-spacing="12"
    opacity="0.95">QUALISTHENICS</text>

</svg>`;
}

function createIconOnlySVG(size) {
  return `
<svg width="${size}" height="${size}" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1024" y2="1024" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#FF6B35"/>
      <stop offset="100%" stop-color="#E04E18"/>
    </linearGradient>
  </defs>

  <rect width="1024" height="1024" rx="225" fill="url(#bg)"/>

  <!-- Pull-up bar -->
  <rect x="190" y="175" width="644" height="18" rx="9" fill="white"/>
  <rect x="162" y="156" width="18" height="56" rx="7" fill="white" opacity="0.7"/>
  <rect x="844" y="156" width="18" height="56" rx="7" fill="white" opacity="0.7"/>

  <g fill="white">
    <!-- Hands -->
    <rect x="310" y="180" width="50" height="32" rx="12" />
    <rect x="664" y="180" width="50" height="32" rx="12" />

    <!-- Forearms -->
    <path d="M335,212 L310,296 L345,296 L358,212 Z"/>
    <path d="M689,212 L714,296 L679,296 L666,212 Z"/>

    <!-- Upper arms -->
    <path d="M310,296 Q298,318 320,340 L398,374 L420,352 L345,296 Z"/>
    <path d="M714,296 Q726,318 704,340 L626,374 L604,352 L679,296 Z"/>

    <!-- Shoulders -->
    <ellipse cx="388" cy="356" rx="38" ry="28" transform="rotate(-15,388,356)"/>
    <ellipse cx="636" cy="356" rx="38" ry="28" transform="rotate(15,636,356)"/>

    <!-- Head -->
    <circle cx="512" cy="315" r="55"/>

    <!-- Neck -->
    <rect x="494" y="366" width="36" height="26" rx="10"/>

    <!-- Torso V-shape -->
    <path d="
      M408,382 L390,502 L396,555 L430,588 L470,600 L512,605
      L554,600 L594,588 L628,555 L634,502 L616,382
      L575,376 Q512,392 449,376 Z
    "/>

    <!-- Hips -->
    <path d="M430,588 L418,645 Q416,662 435,665 L589,665 Q608,662 606,645 L594,588 Q512,610 430,588 Z"/>

    <!-- Left leg -->
    <path d="M435,663 L415,770 L412,802 L424,808 L486,808 L492,800 L480,770 L498,663 Z"/>
    <path d="M424,808 L418,875 L414,910 Q412,926 428,928 L482,928 Q494,926 492,912 L488,875 L492,808 Z"/>

    <!-- Right leg -->
    <path d="M589,663 L609,770 L612,802 L600,808 L538,808 L532,800 L544,770 L526,663 Z"/>
    <path d="M600,808 L606,875 L610,910 Q612,926 596,928 L542,928 Q530,926 532,912 L536,875 L532,808 Z"/>
  </g>
</svg>`;
}

function createAdaptiveSVG(size) {
  return `
<svg width="${size}" height="${size}" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
  <rect x="200" y="195" width="624" height="14" rx="7" fill="#FF6B35"/>
  <rect x="176" y="180" width="14" height="44" rx="5" fill="#FF6B35" opacity="0.75"/>
  <rect x="834" y="180" width="14" height="44" rx="5" fill="#FF6B35" opacity="0.75"/>

  <g fill="#FF6B35">
    <rect x="325" y="200" width="46" height="28" rx="10"/>
    <rect x="653" y="200" width="46" height="28" rx="10"/>

    <path d="M348,228 L326,305 L358,305 L370,228 Z"/>
    <path d="M676,228 L698,305 L666,305 L654,228 Z"/>

    <path d="M326,305 Q314,325 336,345 L408,376 L428,355 L358,305 Z"/>
    <path d="M698,305 Q710,325 688,345 L616,376 L596,355 L666,305 Z"/>

    <ellipse cx="398" cy="360" rx="36" ry="26" transform="rotate(-15,398,360)"/>
    <ellipse cx="626" cy="360" rx="36" ry="26" transform="rotate(15,626,360)"/>

    <circle cx="512" cy="320" r="52"/>
    <rect x="495" y="368" width="34" height="24" rx="9"/>

    <path d="M418,388 L400,505 L406,555 L438,586 L476,598 L512,603 L548,598 L586,586 L618,555 L624,505 L606,388 L568,382 Q512,396 456,382 Z"/>

    <path d="M438,586 L426,640 Q424,656 442,658 L582,658 Q600,656 598,640 L586,586 Q512,606 438,586 Z"/>

    <path d="M442,656 L424,758 L420,788 L432,794 L490,794 L496,786 L484,758 L500,656 Z"/>
    <path d="M582,656 L600,758 L604,788 L592,794 L534,794 L528,786 L540,758 L524,656 Z"/>

    <path d="M432,794 L426,858 L422,890 Q420,905 435,907 L486,907 Q497,905 495,892 L490,858 L496,794 Z"/>
    <path d="M592,794 L598,858 L602,890 Q604,905 589,907 L538,907 Q527,905 529,892 L534,858 L528,794 Z"/>
  </g>

  <text x="512" y="968" font-family="'Arial Black','Impact',sans-serif" font-weight="900" font-size="58" fill="#FF6B35" text-anchor="middle" letter-spacing="10">QUALISTHENICS</text>
</svg>`;
}

async function generate() {
  const iconSvg = Buffer.from(createLogoSVG(1024));
  await sharp(iconSvg).resize(1024, 1024).png().toFile(path.join(assetsDir, 'icon.png'));
  console.log('✅ icon.png');

  const adaptiveSvg = Buffer.from(createAdaptiveSVG(1024));
  await sharp(adaptiveSvg).resize(1024, 1024).png().toFile(path.join(assetsDir, 'adaptive-icon.png'));
  console.log('✅ adaptive-icon.png');

  const splashSvg = Buffer.from(createIconOnlySVG(512));
  await sharp(splashSvg).resize(512, 512).png().toFile(path.join(assetsDir, 'splash-icon.png'));
  console.log('✅ splash-icon.png');

  await sharp(iconSvg).resize(48, 48).png().toFile(path.join(assetsDir, 'favicon.png'));
  console.log('✅ favicon.png');

  console.log('\n🎉 Done!');
}

generate().catch(console.error);
