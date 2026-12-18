import React from 'react';

/**
 * Hand-crafted Western American-cartoon SVGs faithfully recreating all 13 Cowboy Cards
 * from Texas Hold It (決戰小便斗).
 */

function RopeFrame() {
  return (
    <g stroke="#B8A48A" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <rect x="10" y="10" width="140" height="200" rx="8" strokeDasharray="none" opacity="0.85" />
      {/* 4 corner rope figure-8 knots */}
      <path d="M12,26 C6,16 16,6 26,12 C32,16 20,28 12,26 Z" fill="#F2E9D8" />
      <path d="M148,26 C154,16 144,6 134,12 C128,16 140,28 148,26 Z" fill="#F2E9D8" />
      <path d="M12,194 C6,204 16,214 26,208 C32,204 20,192 12,194 Z" fill="#F2E9D8" />
      <path d="M148,194 C154,204 144,214 134,208 C128,204 140,192 148,194 Z" fill="#F2E9D8" />
    </g>
  );
}

function UrinalBackdrop() {
  return (
    <g>
      {/* Porcelain mint-green urinal behind cowboy */}
      <path
        d="M54,96 L106,96 L102,158 C100,174 90,180 80,182 C70,180 60,174 58,158 Z"
        fill="#A8C4A0"
        stroke="#4B5E47"
        strokeWidth="2.5"
      />
      <path
        d="M62,102 L98,102 L95,154 C93,166 86,171 80,173 C74,171 67,166 65,154 Z"
        fill="#C3D9BC"
        stroke="#6B8366"
        strokeWidth="1.5"
      />
      {/* Drain pipe at bottom */}
      <rect x="75" y="180" width="10" height="9" rx="2" fill="#7D9677" stroke="#4B5E47" strokeWidth="1.8" />
      {/* Floor shadow */}
      <ellipse cx="80" cy="193" rx="34" ry="5" fill="#C9BDA9" opacity="0.7" />
    </g>
  );
}

function PeeStream({ side }) {
  if (side === 'right') {
    return (
      <g>
        <path
          d="M92,148 Q124,136 160,144"
          fill="none"
          stroke="#F2C83B"
          strokeWidth="4.5"
          strokeLinecap="round"
        />
        <path
          d="M92,148 Q124,136 160,144"
          fill="none"
          stroke="#FFF199"
          strokeWidth="1.6"
          strokeDasharray="6 4"
          strokeLinecap="round"
        />
        <circle cx="144" cy="138" r="2.2" fill="#F2C83B" />
        <circle cx="152" cy="149" r="1.8" fill="#F2C83B" />
      </g>
    );
  }
  if (side === 'left') {
    return (
      <g>
        <path
          d="M68,148 Q36,136 0,144"
          fill="none"
          stroke="#F2C83B"
          strokeWidth="4.5"
          strokeLinecap="round"
        />
        <path
          d="M68,148 Q36,136 0,144"
          fill="none"
          stroke="#FFF199"
          strokeWidth="1.6"
          strokeDasharray="6 4"
          strokeLinecap="round"
        />
        <circle cx="16" cy="138" r="2.2" fill="#F2C83B" />
        <circle cx="8" cy="149" r="1.8" fill="#F2C83B" />
      </g>
    );
  }
  return null;
}

function DirectionBadge({ direction }) {
  if (direction === 'snake') {
    return (
      <g transform="translate(80, 203)">
        {/* Red right arrow */}
        <line x1="-26" y1="0" x2="22" y2="0" stroke="#9E3131" strokeWidth="3" />
        <polygon points="28,0 18,-5 18,5" fill="#9E3131" />
        <polygon points="-28,0 -20,-4 -22,0 -20,4" fill="#9E3131" />
        {/* Circle with S-snake */}
        <circle cx="0" cy="0" r="10.5" fill="#8C2828" stroke="#F2E9D8" strokeWidth="1.5" />
        <path
          d="M3,-5 C-4,-5 -4,0 0,0 C4,0 4,5 -3,5"
          fill="none"
          stroke="#F5E6D3"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </g>
    );
  }
  if (direction === 'cactus') {
    return (
      <g transform="translate(80, 203)">
        {/* Dark left arrow */}
        <line x1="-22" y1="0" x2="26" y2="0" stroke="#2F3B2F" strokeWidth="3" />
        <polygon points="-28,0 -18,-5 -18,5" fill="#2F3B2F" />
        <polygon points="28,0 20,-4 22,0 20,4" fill="#2F3B2F" />
        {/* Circle with cactus */}
        <circle cx="0" cy="0" r="10.5" fill="#2F3B2F" stroke="#F2E9D8" strokeWidth="1.5" />
        <path
          d="M0,6 L0,-6 M0,1 L-4,1 L-4,-3 M0,-1 L4,-1 L4,-4"
          fill="none"
          stroke="#E9F2E4"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    );
  }
  if (direction === 'both') {
    return (
      <g transform="translate(80, 203)">
        {/* Left cactus arrow & Right snake arrow */}
        <line x1="-24" y1="0" x2="-10" y2="0" stroke="#2F3B2F" strokeWidth="3" />
        <polygon points="-30,0 -20,-5 -20,5" fill="#2F3B2F" />
        <line x1="10" y1="0" x2="24" y2="0" stroke="#9E3131" strokeWidth="3" />
        <polygon points="30,0 20,-5 20,5" fill="#9E3131" />
        {/* Blue poop/fart swirl badge */}
        <circle cx="0" cy="0" r="10.5" fill="#2D6BA3" stroke="#F2E9D8" strokeWidth="1.5" />
        <path
          d="M-5,4 L5,4 C5,1 3,0 0,0 C-3,0 -5,1 -5,4 Z M-3,0 L3,0 C3,-3 1,-4 0,-5 C-1,-4 -3,-3 -3,0 Z"
          fill="#E8F4FF"
        />
      </g>
    );
  }
  return null;
}

function CowboyArt({ cardId }) {
  switch (cardId) {
    // 1. Poncho Gunslinger (Snake / Right)
    case 'poncho_snake':
      return (
        <g>
          <UrinalBackdrop />
          <PeeStream side="right" />
          {/* Legs & boots */}
          <path d="M68,160 L64,186 L55,186" stroke="#2B211D" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          <path d="M92,160 L96,186 L105,186" stroke="#2B211D" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          <path d="M54,186 L67,186 L67,178 L60,178 Z" fill="#6E3524" stroke="#2B211D" strokeWidth="2" />
          <path d="M93,178 L100,178 L106,186 L93,186 Z" fill="#6E3524" stroke="#2B211D" strokeWidth="2" />
          {/* Red shirt + Poncho */}
          <rect x="60" y="112" width="40" height="46" rx="8" fill="#B6422F" stroke="#2B211D" strokeWidth="2.6" />
          <path
            d="M52,114 L104,114 L96,144 L80,152 L48,144 Z"
            fill="#C79256"
            stroke="#2B211D"
            strokeWidth="2.5"
          />
          <path d="M56,125 L100,125 M53,136 L96,136" stroke="#7A4822" strokeWidth="2" strokeDasharray="5 4" />
          {/* Revolver */}
          <path d="M96,142 L106,162 L98,162 L92,148 Z" fill="#5D646E" stroke="#2B211D" strokeWidth="2" />
          {/* Head */}
          <circle cx="80" cy="84" r="27" fill="#E8B994" stroke="#2B211D" strokeWidth="2.8" />
          {/* Face (facing right, toothpick) */}
          <circle cx="94" cy="80" r="2.2" fill="#2B211D" />
          <line x1="90" y1="74" x2="100" y2="76" stroke="#2B211D" strokeWidth="2.2" />
          <line x1="96" y1="90" x2="114" y2="87" stroke="#2B211D" strokeWidth="2" />
          {/* Flat-brim cowboy hat */}
          <ellipse cx="80" cy="60" rx="44" ry="7" fill="#7C4E32" stroke="#2B211D" strokeWidth="2.6" />
          <path d="M58,59 L62,43 L98,43 L102,59 Z" fill="#663D25" stroke="#2B211D" strokeWidth="2.6" />
          <rect x="61" y="53" width="38" height="4" fill="#A63A2B" />
        </g>
      );

    // 2. Masked Bandit (Snake / Right)
    case 'bandit_snake':
      return (
        <g>
          <UrinalBackdrop />
          <PeeStream side="right" />
          {/* Legs */}
          <path d="M69,158 L67,186" stroke="#2B211D" strokeWidth="3.8" strokeLinecap="round" />
          <path d="M91,158 L95,186" stroke="#2B211D" strokeWidth="3.8" strokeLinecap="round" />
          <path d="M60,186 L72,186 L71,176 L64,176 Z" fill="#2D292A" />
          <path d="M90,176 L98,176 L103,186 L90,186 Z" fill="#2D292A" />
          {/* Dark vest */}
          <rect x="62" y="114" width="36" height="46" rx="10" fill="#5E2D2C" stroke="#2B211D" strokeWidth="2.6" />
          <rect x="62" y="148" width="36" height="10" fill="#2D292A" />
          {/* Head */}
          <circle cx="80" cy="84" r="26" fill="#E8B994" stroke="#2B211D" strokeWidth="2.8" />
          {/* Bandana mask */}
          <path d="M54,84 L106,84 L101,112 L80,104 L59,106 Z" fill="#6E352B" stroke="#2B211D" strokeWidth="2.4" />
          <path d="M54,84 L42,79 M54,88 L43,95" stroke="#6E352B" strokeWidth="3.5" strokeLinecap="round" />
          {/* Eyes */}
          <circle cx="90" cy="78" r="2.2" fill="#2B211D" />
          <line x1="84" y1="73" x2="96" y2="75" stroke="#2B211D" strokeWidth="2.4" />
          {/* Dark cowboy hat */}
          <path d="M40,62 Q80,74 120,66 Q104,46 80,44 Q56,44 40,62 Z" fill="#3B373D" stroke="#2B211D" strokeWidth="2.6" />
          <path d="M58,58 L64,42 L96,44 L102,60 Z" fill="#2D2A30" stroke="#2B211D" strokeWidth="2.4" />
        </g>
      );

    // 3. Whistling Cowboy (Safe)
    case 'whistler_safe':
      return (
        <g>
          <UrinalBackdrop />
          {/* Legs & white boots */}
          <path d="M68,154 L68,185" stroke="#2B211D" strokeWidth="3.6" />
          <path d="M92,154 L92,185" stroke="#2B211D" strokeWidth="3.6" />
          <path d="M58,187 L72,187 L71,176 L64,176 Z" fill="#EDE5CE" stroke="#2B211D" strokeWidth="2" />
          <path d="M88,176 L95,176 L102,187 L88,187 Z" fill="#EDE5CE" stroke="#2B211D" strokeWidth="2" />
          {/* Blue denim jacket */}
          <rect x="61" y="109" width="38" height="44" rx="7" fill="#3D7CC9" stroke="#2B211D" strokeWidth="2.6" />
          <path d="M61,122 L80,130 L99,122" fill="none" stroke="#2B211D" strokeWidth="2" />
          {/* Head */}
          <circle cx="80" cy="82" r="27" fill="#E8B994" stroke="#2B211D" strokeWidth="2.8" />
          {/* Whistling face */}
          <path d="M92,76 Q96,72 100,76" fill="none" stroke="#2B211D" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="105" cy="87" r="2.8" fill="none" stroke="#2B211D" strokeWidth="2.2" />
          {/* Music notes */}
          <text x="112" y="84" fontSize="14" fill="#2B211D" fontWeight="bold">♪</text>
          <text x="122" y="75" fontSize="11" fill="#2B211D" fontWeight="bold">♫</text>
          {/* Beige cowboy hat */}
          <path d="M40,68 Q75,58 112,50 Q98,42 74,45 Q50,48 40,68 Z" fill="#D9CBA8" stroke="#2B211D" strokeWidth="2.5" />
          <path d="M52,60 L60,40 L92,38 L98,53 Z" fill="#C9BA94" stroke="#2B211D" strokeWidth="2.5" />
        </g>
      );

    // 4. Drunk Cowboy (Cactus / Left)
    case 'drunk_cactus':
      return (
        <g>
          <UrinalBackdrop />
          <PeeStream side="left" />
          {/* Legs */}
          <path d="M67,156 L72,185" stroke="#2B211D" strokeWidth="3.6" />
          <path d="M93,156 L96,185" stroke="#2B211D" strokeWidth="3.6" />
          <path d="M65,187 L76,187 L74,178 L69,178 Z" fill="#6E4A2E" stroke="#2B211D" strokeWidth="2" />
          <path d="M91,178 L98,178 L104,187 L91,187 Z" fill="#6E4A2E" stroke="#2B211D" strokeWidth="2" />
          {/* Red shirt with suspenders & belly */}
          <ellipse cx="80" cy="136" rx="25" ry="24" fill="#B54132" stroke="#2B211D" strokeWidth="2.6" />
          <line x1="68" y1="114" x2="64" y2="152" stroke="#4D261D" strokeWidth="3.5" />
          <line x1="92" y1="114" x2="96" y2="152" stroke="#4D261D" strokeWidth="3.5" />
          {/* Head */}
          <circle cx="80" cy="85" r="27" fill="#E8B994" stroke="#2B211D" strokeWidth="2.8" />
          {/* Big grey mustache */}
          <path d="M56,88 Q68,80 78,89 Q68,96 56,92 Z" fill="#9E9B95" stroke="#2B211D" strokeWidth="2" />
          {/* Bottle / flask */}
          <path d="M36,75 L54,84 L51,90 L33,82 Z" fill="#D5E3E8" stroke="#2B211D" strokeWidth="2" />
          <circle cx="67" cy="78" r="2.2" fill="#2B211D" />
          {/* Tattered cowboy hat */}
          <path d="M44,58 L116,74 L106,56 L96,52 L92,58 L86,47 L78,54 L66,46 L56,56 Z" fill="#966A43" stroke="#2B211D" strokeWidth="2.5" />
        </g>
      );

    // 5. Sombrero Bandito (Snake / Right)
    case 'sombrero_snake':
      return (
        <g>
          <UrinalBackdrop />
          <PeeStream side="right" />
          {/* Legs */}
          <path d="M68,156 L62,185" stroke="#2B211D" strokeWidth="3.6" />
          <path d="M92,156 L96,185" stroke="#2B211D" strokeWidth="3.6" />
          <path d="M54,187 L67,187 L65,178 L58,178 Z" fill="#5A3321" />
          <path d="M92,178 L99,178 L104,187 L92,187 Z" fill="#5A3321" />
          {/* Torso + ammo bandolier */}
          <rect x="60" y="112" width="40" height="44" rx="8" fill="#8C6242" stroke="#2B211D" strokeWidth="2.6" />
          <line x1="62" y1="115" x2="98" y2="152" stroke="#D1C7B7" strokeWidth="8" />
          <line x1="62" y1="115" x2="98" y2="152" stroke="#4D453E" strokeWidth="5" strokeDasharray="3 3" />
          {/* Head */}
          <circle cx="80" cy="84" r="26" fill="#E3AE84" stroke="#2B211D" strokeWidth="2.8" />
          {/* Angry brow & mustache */}
          <circle cx="94" cy="80" r="2.2" fill="#2B211D" />
          <line x1="88" y1="73" x2="99" y2="77" stroke="#2B211D" strokeWidth="2.6" />
          <path d="M88,92 Q96,86 104,93" fill="none" stroke="#2B211D" strokeWidth="3.5" strokeLinecap="round" />
          {/* Giant Sombrero */}
          <ellipse cx="80" cy="60" rx="50" ry="10" fill="#4E5942" stroke="#2B211D" strokeWidth="2.6" />
          <ellipse cx="80" cy="60" rx="45" ry="6" fill="none" stroke="#E0C858" strokeWidth="2" strokeDasharray="5 5" />
          <path d="M62,56 Q80,32 98,56 Z" fill="#657554" stroke="#2B211D" strokeWidth="2.6" />
        </g>
      );

    // 6. Monocle Banker (Cactus / Left)
    case 'banker_cactus':
      return (
        <g>
          <UrinalBackdrop />
          <PeeStream side="left" />
          {/* Legs */}
          <path d="M68,158 L67,188" stroke="#2B211D" strokeWidth="3.4" />
          <path d="M92,158 L95,188" stroke="#2B211D" strokeWidth="3.4" />
          {/* Dark suit vest */}
          <rect x="61" y="114" width="38" height="44" rx="9" fill="#4A4E59" stroke="#2B211D" strokeWidth="2.6" />
          <circle cx="74" cy="126" r="1.8" fill="#D4C39A" />
          <circle cx="74" cy="136" r="1.8" fill="#D4C39A" />
          <circle cx="74" cy="146" r="1.8" fill="#D4C39A" />
          {/* Head */}
          <circle cx="80" cy="86" r="27" fill="#E8B994" stroke="#2B211D" strokeWidth="2.8" />
          {/* Dollar bill in mouth */}
          <rect x="44" y="88" width="26" height="10" rx="1" fill="#8CC084" stroke="#2B211D" strokeWidth="2" transform="rotate(-8 57 93)" />
          <text x="53" y="96" fontSize="8" fill="#2C5229" fontWeight="bold">$</text>
          {/* Monocle */}
          <circle cx="66" cy="80" r="6" fill="#DDF0F5" fillOpacity="0.55" stroke="#2B211D" strokeWidth="1.8" />
          <circle cx="66" cy="80" r="2" fill="#2B211D" />
          <path d="M60,84 Q56,100 62,115" fill="none" stroke="#B59B5E" strokeWidth="1.5" />
          {/* Bowler hat */}
          <ellipse cx="80" cy="61" rx="28" ry="6" fill="#3C3E4A" stroke="#2B211D" strokeWidth="2.5" />
          <path d="M58,60 C58,40 102,40 102,60 Z" fill="#464959" stroke="#2B211D" strokeWidth="2.5" />
        </g>
      );

    // 7. Red-Scarf Cowpoke (Cactus / Left)
    case 'red_scarf_cactus':
      return (
        <g>
          <UrinalBackdrop />
          <PeeStream side="left" />
          {/* Legs bent */}
          <path d="M70,158 L64,174 L70,186" stroke="#2B211D" strokeWidth="3.6" fill="none" strokeLinecap="round" />
          <path d="M90,158 L98,174 L94,186" stroke="#2B211D" strokeWidth="3.6" fill="none" strokeLinecap="round" />
          {/* Brown vest + blue jeans */}
          <rect x="61" y="114" width="38" height="34" rx="7" fill="#9E563B" stroke="#2B211D" strokeWidth="2.6" />
          <rect x="62" y="146" width="36" height="14" rx="4" fill="#35588A" stroke="#2B211D" strokeWidth="2.4" />
          {/* Red scarf */}
          <path d="M56,112 L104,114 L98,128 L76,122 L52,120 Z" fill="#B83B2A" stroke="#2B211D" strokeWidth="2.2" />
          {/* Head */}
          <circle cx="80" cy="85" r="27" fill="#E8B994" stroke="#2B211D" strokeWidth="2.8" />
          {/* Looking left */}
          <circle cx="64" cy="79" r="2.2" fill="#2B211D" />
          <line x1="60" y1="92" x2="70" y2="92" stroke="#2B211D" strokeWidth="2.2" strokeLinecap="round" />
          {/* Slanted brown cowboy hat */}
          <path d="M46,52 L116,74 L106,56 L66,46 Z" fill="#9E4D36" stroke="#2B211D" strokeWidth="2.5" />
          <path d="M56,54 L70,40 L102,52 L106,66 Z" fill="#B55C43" stroke="#2B211D" strokeWidth="2.5" />
        </g>
      );

    // 8. White Ten-Gallon Hat Sheriff (Snake / Right)
    case 'ten_gallon_snake':
      return (
        <g>
          <UrinalBackdrop />
          <PeeStream side="right" />
          {/* Legs */}
          <path d="M68,158 L68,186" stroke="#2B211D" strokeWidth="3.6" />
          <path d="M92,158 L92,186" stroke="#2B211D" strokeWidth="3.6" />
          <path d="M60,187 L73,187 L71,179 L64,179 Z" fill="#403835" />
          <path d="M88,179 L95,179 L101,187 L88,187 Z" fill="#403835" />
          {/* Tan vest + blue belt & neckerchief */}
          <rect x="61" y="122" width="38" height="36" rx="8" fill="#B8A98C" stroke="#2B211D" strokeWidth="2.6" />
          <rect x="61" y="148" width="38" height="9" fill="#3B5C85" stroke="#2B211D" strokeWidth="2" />
          <circle cx="96" cy="153" r="5" fill="#C4C9CE" stroke="#2B211D" strokeWidth="1.8" />
          <path d="M54,126 L78,120 L102,126 L92,135 L66,133 Z" fill="#3B6EA5" stroke="#2B211D" strokeWidth="2.2" />
          {/* Head */}
          <circle cx="80" cy="96" r="26" fill="#E8B994" stroke="#2B211D" strokeWidth="2.8" />
          {/* White mustache & smile */}
          <circle cx="95" cy="90" r="2.1" fill="#2B211D" />
          <path d="M90,98 Q98,93 106,99" fill="none" stroke="#D9D7D2" strokeWidth="4" strokeLinecap="round" />
          {/* Giant white ten-gallon hat */}
          <path d="M46,78 Q80,86 112,72 Q96,60 80,62 Q60,64 46,78 Z" fill="#ECEAE4" stroke="#2B211D" strokeWidth="2.5" />
          <path d="M52,72 C46,42 58,28 76,34 C94,30 104,48 98,70 Z" fill="#F5F3EE" stroke="#2B211D" strokeWidth="2.6" />
        </g>
      );

    // 9. Top-Hat Undertaker / Gentleman (Safe)
    case 'undertaker_safe':
      return (
        <g>
          <UrinalBackdrop />
          {/* Legs */}
          <path d="M70,158 L67,188" stroke="#2B211D" strokeWidth="3.5" />
          <path d="M90,158 L93,188" stroke="#2B211D" strokeWidth="3.5" />
          <path d="M60,189 L71,189 L70,182 L64,182 Z" fill="#2B211D" />
          <path d="M89,182 L95,182 L100,189 L89,189 Z" fill="#2B211D" />
          {/* Long black coat */}
          <rect x="61" y="112" width="38" height="48" rx="8" fill="#2E3036" stroke="#2B211D" strokeWidth="2.6" />
          {/* Head */}
          <circle cx="80" cy="86" r="26" fill="#E8B994" stroke="#2B211D" strokeWidth="2.8" />
          {/* Neat grey mustache */}
          <circle cx="65" cy="80" r="2.2" fill="#2B211D" />
          <path d="M52,89 Q62,83 72,91 Q62,96 52,92 Z" fill="#9A9CA3" stroke="#2B211D" strokeWidth="2" />
          {/* Tall black top hat */}
          <path d="M68,54 L112,72 L106,76 L62,58 Z" fill="#2E3036" stroke="#2B211D" strokeWidth="2.4" />
          <path d="M76,56 L92,26 L118,38 L104,68 Z" fill="#383B42" stroke="#2B211D" strokeWidth="2.5" />
        </g>
      );

    // 10. Victorian Cowgirl / Lady (Safe)
    case 'lady_safe':
      return (
        <g>
          <UrinalBackdrop />
          {/* White heels */}
          <path d="M66,158 L65,180 L58,180" stroke="#2B211D" strokeWidth="3" fill="none" strokeLinecap="round" />
          <path d="M94,158 L95,180 L102,180" stroke="#2B211D" strokeWidth="3" fill="none" strokeLinecap="round" />
          <rect x="57" y="175" width="9" height="8" rx="2" fill="#F2EEF7" stroke="#2B211D" strokeWidth="1.8" />
          <rect x="94" y="175" width="9" height="8" rx="2" fill="#F2EEF7" stroke="#2B211D" strokeWidth="1.8" />
          {/* Lavender Victorian dress */}
          <path
            d="M66,112 L94,112 L106,154 Q80,168 54,154 Z"
            fill="#A699C9"
            stroke="#2B211D"
            strokeWidth="2.6"
          />
          <line x1="63" y1="130" x2="97" y2="130" stroke="#4D3D70" strokeWidth="3" />
          <circle cx="80" cy="130" r="3.5" fill="#E3C46D" stroke="#2B211D" strokeWidth="1.5" />
          {/* Hair bun */}
          <circle cx="105" cy="96" r="11" fill="#2E2930" stroke="#2B211D" strokeWidth="2.4" />
          {/* Head */}
          <circle cx="80" cy="86" r="26" fill="#E8B994" stroke="#2B211D" strokeWidth="2.8" />
          {/* Hair bangs */}
          <path d="M54,82 Q70,64 104,76 Q96,60 76,60 Q56,60 54,82 Z" fill="#2E2930" />
          {/* Peaceful closed eyes & rosy smile */}
          <path d="M65,86 Q70,90 75,86" fill="none" stroke="#2B211D" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M84,86 Q89,90 94,86" fill="none" stroke="#2B211D" strokeWidth="2.2" strokeLinecap="round" />
          <ellipse cx="79" cy="97" rx="5" ry="2.5" fill="#C9737F" />
          {/* Wide white hat with purple flower */}
          <ellipse cx="80" cy="60" rx="38" ry="11" fill="#E6E4F0" stroke="#2B211D" strokeWidth="2.5" />
          <path d="M58,58 C60,44 100,44 102,58 Z" fill="#D5D2E3" stroke="#2B211D" strokeWidth="2.4" />
          <circle cx="98" cy="57" r="7" fill="#957BB8" stroke="#2B211D" strokeWidth="1.8" />
          <circle cx="98" cy="57" r="2.5" fill="#E3C46D" />
        </g>
      );

    // 11. Double-Farting Cowboy (Both Directions!)
    case 'fart_both':
      return (
        <g>
          <UrinalBackdrop />
          {/* Massive GREEN FART CLOUDS shooting BOTH LEFT & RIGHT! */}
          <g fill="#7A9E62" stroke="#4D693A" strokeWidth="2" opacity="0.92">
            {/* Left cloud */}
            <path d="M56,144 Q28,136 6,124 C-4,132 -4,158 10,162 C18,172 38,166 56,154 Z" />
            <circle cx="14" cy="144" r="14" fill="#8BB072" stroke="none" />
            {/* Right cloud */}
            <path d="M104,144 Q132,136 154,124 C164,132 164,158 150,162 C142,172 122,166 104,154 Z" />
            <circle cx="146" cy="144" r="14" fill="#8BB072" stroke="none" />
          </g>
          {/* Legs & dropped pants around ankles */}
          <path d="M64,154 L60,180" stroke="#2B211D" strokeWidth="3.6" />
          <path d="M96,154 L100,180" stroke="#2B211D" strokeWidth="3.6" />
          <rect x="52" y="162" width="56" height="14" rx="5" fill="#A68256" stroke="#2B211D" strokeWidth="2.4" />
          {/* Yellow vest + bare belly */}
          <rect x="60" y="114" width="40" height="40" rx="10" fill="#E8B994" stroke="#2B211D" strokeWidth="2.6" />
          <path d="M60,114 L74,114 L70,144 L60,144 Z" fill="#D9A726" stroke="#2B211D" strokeWidth="2.2" />
          <path d="M86,114 L100,114 L100,144 L90,144 Z" fill="#D9A726" stroke="#2B211D" strokeWidth="2.2" />
          {/* Head straining */}
          <circle cx="80" cy="85" r="27" fill="#E8B994" stroke="#2B211D" strokeWidth="2.8" />
          {/* Squinting straining face */}
          <path d="M68,80 L74,83 L68,86" fill="none" stroke="#2B211D" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="91" cy="82" r="2.2" fill="#2B211D" />
          <line x1="72" y1="94" x2="90" y2="94" stroke="#2B211D" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M77,90 L83,98 M83,90 L77,98" stroke="#2B211D" strokeWidth="1.5" />
          {/* White/purple cowboy hat */}
          <path d="M44,58 Q80,74 116,56 Q102,48 80,50 Q58,50 44,58 Z" fill="#9E8BB8" stroke="#2B211D" strokeWidth="2.4" />
          <path d="M58,58 L66,40 L94,40 L102,58 Z" fill="#E8E4F0" stroke="#2B211D" strokeWidth="2.5" />
        </g>
      );

    // 12. Cigar Outlaw (Cactus / Left)
    case 'cigar_cactus':
      return (
        <g>
          <UrinalBackdrop />
          <PeeStream side="left" />
          {/* One leg lifted up! */}
          <path d="M68,154 L52,162 L58,178" stroke="#2B211D" strokeWidth="3.6" fill="none" strokeLinecap="round" />
          <path d="M90,154 L94,186" stroke="#2B211D" strokeWidth="3.6" strokeLinecap="round" />
          <path d="M88,187 L98,187 L97,178 L91,178 Z" fill="#593524" />
          {/* Green/tan jacket */}
          <rect x="61" y="114" width="38" height="42" rx="9" fill="#6F8C58" stroke="#2B211D" strokeWidth="2.6" />
          <path d="M62,136 Q80,144 98,136 L98,150 Q80,156 62,150 Z" fill="#D1A677" stroke="#2B211D" strokeWidth="2" />
          {/* Head */}
          <circle cx="80" cy="86" r="26" fill="#E8B994" stroke="#2B211D" strokeWidth="2.8" />
          {/* Big grin & Cigar + smoke */}
          <path d="M56,88 Q68,100 80,90 Z" fill="#592E28" stroke="#2B211D" strokeWidth="2" />
          <rect x="38" y="92" width="22" height="6" rx="2" fill="#7D4927" stroke="#2B211D" strokeWidth="1.8" />
          <circle cx="38" cy="95" r="3" fill="#E85B2A" />
          <path d="M36,88 Q30,78 36,68 Q42,60 34,54" fill="none" stroke="#9EA6B0" strokeWidth="3" strokeLinecap="round" opacity="0.75" />
          {/* Wild tilted cowboy hat */}
          <path d="M66,46 Q94,30 112,68 Q106,86 116,96 L94,76 Z" fill="#8C593B" stroke="#2B211D" strokeWidth="2.6" />
        </g>
      );

    // 13. Spitting-Tea Gentleman (Safe — Attachment 2!)
    case 'monocle_tea_safe':
      return (
        <g>
          <UrinalBackdrop />
          {/* Legs */}
          <path d="M66,156 L66,188" stroke="#2B211D" strokeWidth="3.4" />
          <path d="M94,156 L94,188" stroke="#2B211D" strokeWidth="3.4" />
          {/* Black tailcoat with two gold buttons */}
          <path d="M58,112 L102,112 L100,158 L80,174 L60,158 Z" fill="#292433" stroke="#2B211D" strokeWidth="2.6" />
          <circle cx="74" cy="144" r="2.2" fill="#D9B452" />
          <circle cx="86" cy="144" r="2.2" fill="#D9B452" />
          {/* Arm holding dainty teacup */}
          <path d="M60,118 Q54,138 46,134" fill="none" stroke="#2B211D" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M34,132 L48,132 L46,140 L36,140 Z" fill="#E8DFC5" stroke="#2B211D" strokeWidth="1.6" />
          <line x1="32" y1="141" x2="50" y2="141" stroke="#2B211D" strokeWidth="1.6" />
          {/* Head */}
          <circle cx="80" cy="84" r="27" fill="#E8B994" stroke="#2B211D" strokeWidth="2.8" />
          {/* Shocked spitting-tea mouth & popped monocle */}
          <path d="M53,82 L58,86 L53,90" fill="none" stroke="#2B211D" strokeWidth="2.2" />
          <line x1="48" y1="84" x2="38" y2="80" stroke="#2B211D" strokeWidth="2" strokeLinecap="round" />
          <line x1="47" y1="88" x2="36" y2="88" stroke="#2B211D" strokeWidth="2" strokeLinecap="round" />
          <line x1="48" y1="92" x2="39" y2="96" stroke="#2B211D" strokeWidth="2" strokeLinecap="round" />
          {/* Popped monocle */}
          <ellipse cx="47" cy="76" rx="3" ry="7" fill="#DDF0F5" fillOpacity="0.6" stroke="#B89B4D" strokeWidth="1.8" />
          <path d="M47,83 Q44,106 50,124" fill="none" stroke="#B89B4D" strokeWidth="1.3" strokeDasharray="2 2" />
          {/* Tilted black top hat */}
          <path d="M76,56 L112,68 L108,73 L72,61 Z" fill="#292433" stroke="#2B211D" strokeWidth="2.3" />
          <path d="M84,56 L92,36 L118,45 L109,65 Z" fill="#292433" stroke="#2B211D" strokeWidth="2.4" />
          <line x1="81" y1="54" x2="108" y2="63" stroke="#D9B452" strokeWidth="2.5" />
        </g>
      );

    default:
      return <UrinalBackdrop />;
  }
}

export function CowboyCardSVG({ card, faceUp = false, className = '' }) {
  if (!faceUp || !card) {
    return (
      <svg viewBox="0 0 160 220" className={className} aria-label="未翻開的牛仔牌">
        <defs>
          <linearGradient id="cardBackBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#6D3D23" />
            <stop offset="100%" stopColor="#4A2614" />
          </linearGradient>
        </defs>
        <rect x="2" y="2" width="156" height="216" rx="12" fill="url(#cardBackBg)" stroke="#D9B472" strokeWidth="3" />
        <rect x="11" y="11" width="138" height="198" rx="8" fill="none" stroke="#C99C54" strokeWidth="2" strokeDasharray="6 4" />
        {/* Western Sheriff Star & Hat emblem */}
        <circle cx="80" cy="110" r="38" fill="#592F1A" stroke="#E0BA74" strokeWidth="2.5" />
        <path
          d="M44,108 Q80,118 116,108 Q102,94 80,96 Q58,96 44,108 Z"
          fill="#E0BA74"
          stroke="#2B160B"
          strokeWidth="2"
        />
        <path d="M60,104 L68,84 L92,84 L100,104 Z" fill="#C99C54" stroke="#2B160B" strokeWidth="2" />
        <text x="80" y="138" textAnchor="middle" fill="#F2D79B" fontSize="13" fontWeight="900" letterSpacing="2">
          COWBOY
        </text>
        <text x="80" y="42" textAnchor="middle" fill="#D9B472" fontSize="14" fontWeight="700">★ ★ ★</text>
        <text x="80" y="190" textAnchor="middle" fill="#D9B472" fontSize="14" fontWeight="700">★ ★ ★</text>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 160 220" className={className} aria-label={card.name}>
      <rect x="2" y="2" width="156" height="216" rx="12" fill="#F2E9D8" stroke="#8C775E" strokeWidth="2.5" />
      <RopeFrame />
      <CowboyArt cardId={card.id} />
      <DirectionBadge direction={card.direction} />
    </svg>
  );
}
