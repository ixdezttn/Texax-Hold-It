import React from 'react';
import { PLAYER_AVATARS } from '../../shared/cards.js';

export function CactusAnchorSVG({ className = '' }) {
  return (
    <svg viewBox="0 0 110 170" className={className} aria-label="仙人掌方向牌">
      <rect x="3" y="3" width="104" height="164" rx="12" fill="#E8DEC8" stroke="#3B5237" strokeWidth="3" />
      <rect x="10" y="10" width="90" height="150" rx="8" fill="none" stroke="#6E8568" strokeWidth="2" strokeDasharray="5 3" />
      {/* Saguaro Cactus */}
      <g transform="translate(55, 96)">
        <rect x="-12" y="-44" width="24" height="80" rx="12" fill="#4E8249" stroke="#243B22" strokeWidth="2.8" />
        <path d="M-12,-4 L-28,-4 Q-34,-4 -34,-12 L-34,-26 Q-34,-34 -26,-34 Q-18,-34 -18,-26 L-18,-18 L-12,-18" fill="#4E8249" stroke="#243B22" strokeWidth="2.6" />
        <path d="M12,-16 L26,-16 Q32,-16 32,-24 L32,-34 Q32,-42 24,-42 Q16,-42 16,-34 L16,-28 L12,-28" fill="#4E8249" stroke="#243B22" strokeWidth="2.6" />
        {/* Spines */}
        <line x1="-6" y1="-34" x2="-6" y2="26" stroke="#2E542A" strokeWidth="1.5" strokeDasharray="4 5" />
        <line x1="6" y1="-34" x2="6" y2="26" stroke="#2E542A" strokeWidth="1.5" strokeDasharray="4 5" />
        {/* Little pink flower on top */}
        <circle cx="0" cy="-46" r="5" fill="#E06D7E" stroke="#243B22" strokeWidth="1.6" />
      </g>
      <text x="55" y="152" textAnchor="middle" fill="#243B22" fontSize="15" fontWeight="900">
        🌵 仙人掌
      </text>
    </svg>
  );
}

export function SnakeAnchorSVG({ className = '' }) {
  return (
    <svg viewBox="0 0 110 170" className={className} aria-label="毒蛇方向牌">
      <rect x="3" y="3" width="104" height="164" rx="12" fill="#E8DEC8" stroke="#8C2828" strokeWidth="3" />
      <rect x="10" y="10" width="90" height="150" rx="8" fill="none" stroke="#B55B5B" strokeWidth="2" strokeDasharray="5 3" />
      {/* Rattlesnake */}
      <g transform="translate(55, 88)">
        <path
          d="M-24,32 C-32,12 28,24 24,4 C20,-14 -24,-6 -18,-26 C-14,-38 6,-40 16,-32"
          fill="none"
          stroke="#9E3131"
          strokeWidth="12"
          strokeLinecap="round"
        />
        <path
          d="M-24,32 C-32,12 28,24 24,4 C20,-14 -24,-6 -18,-26 C-14,-38 6,-40 16,-32"
          fill="none"
          stroke="#D67C5C"
          strokeWidth="4"
          strokeDasharray="5 6"
          strokeLinecap="round"
        />
        {/* Snake head */}
        <ellipse cx="18" cy="-32" rx="11" ry="8" fill="#8C2828" stroke="#2B1414" strokeWidth="2" />
        <circle cx="21" cy="-34" r="2.2" fill="#F5E462" />
        {/* Forked tongue */}
        <path d="M29,-32 L38,-32 L42,-36 M38,-32 L42,-28" stroke="#D93838" strokeWidth="2" fill="none" strokeLinecap="round" />
        {/* Rattle tail */}
        <circle cx="-27" cy="36" r="4" fill="#D4B46A" stroke="#2B1414" strokeWidth="1.5" />
        <circle cx="-32" cy="40" r="3" fill="#D4B46A" stroke="#2B1414" strokeWidth="1.5" />
      </g>
      <text x="55" y="152" textAnchor="middle" fill="#8C2828" fontSize="15" fontWeight="900">
        🐍 毒蛇
      </text>
    </svg>
  );
}

export function PlayerAvatarSVG({ avatarId, size = 44, className = '' }) {
  const avatar = PLAYER_AVATARS.find((a) => a.id === avatarId) || PLAYER_AVATARS[0];
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={className} aria-label={avatar.name}>
      <circle cx="32" cy="32" r="30" fill={avatar.accent} stroke={avatar.hat} strokeWidth="3" />
      {/* Shoulders */}
      <path d="M12,56 C16,42 48,42 52,56 Z" fill={avatar.color} stroke="#2B211D" strokeWidth="2.2" />
      {/* Head */}
      <circle cx="32" cy="34" r="14" fill="#E8B994" stroke="#2B211D" strokeWidth="2.2" />
      {/* Eyes */}
      <circle cx="27" cy="33" r="1.8" fill="#2B211D" />
      <circle cx="37" cy="33" r="1.8" fill="#2B211D" />
      {/* Smile / Mustache */}
      <path d="M26,40 Q32,43 38,40" fill="none" stroke="#2B211D" strokeWidth="2" strokeLinecap="round" />
      {/* Cowboy hat */}
      <ellipse cx="32" cy="22" rx="22" ry="5" fill={avatar.hat} stroke="#2B211D" strokeWidth="2" />
      <path d="M20,21 L23,11 L41,11 L44,21 Z" fill={avatar.color} stroke="#2B211D" strokeWidth="2" />
      <rect x="22" y="17" width="20" height="3" fill={avatar.accent} />
    </svg>
  );
}

export function UrinalSlotSVG({ occupiedPlayer, hits = 0, revealed = false, leftHit = false, rightHit = false, className = '' }) {
  const borderColor = revealed
    ? hits === 0
      ? '#2E7D32'
      : '#C62828'
    : occupiedPlayer
      ? '#D99B26'
      : '#3F6B43';

  return (
    <svg viewBox="0 0 130 190" className={className} aria-label="玩家小便斗">
      {/* Green urinal card background (matching green-backed urinal cards) */}
      <rect x="3" y="3" width="124" height="184" rx="12" fill="#DCEBD7" stroke={borderColor} strokeWidth="3.5" />
      <rect x="10" y="10" width="110" height="170" rx="8" fill="none" stroke="#85AB7D" strokeWidth="2" strokeDasharray="5 3" />

      {/* Porcelain urinal */}
      <path
        d="M35,34 L95,34 L90,118 C87,138 76,147 65,149 C54,147 43,138 40,118 Z"
        fill="#F4F8F2"
        stroke="#4D6E49"
        strokeWidth="3"
      />
      <path
        d="M45,44 L85,44 L81,114 C79,128 72,134 65,136 C58,134 51,128 49,114 Z"
        fill="#CFE3CA"
        stroke="#7BA175"
        strokeWidth="1.8"
      />
      {/* Flush handle */}
      <rect x="59" y="20" width="12" height="14" rx="2" fill="#A6B0A4" stroke="#4D6E49" strokeWidth="2" />
      <line x1="71" y1="26" x2="86" y2="26" stroke="#4D6E49" strokeWidth="3" strokeLinecap="round" />

      {/* Splash / hazard effects when revealed */}
      {revealed && leftHit && (
        <g>
          <path d="M0,96 Q24,90 46,102" stroke="#F2C83B" strokeWidth="6" fill="none" strokeLinecap="round" />
          <circle cx="42" cy="96" r="5" fill="#F2C83B" />
          <circle cx="50" cy="108" r="4" fill="#F2C83B" />
        </g>
      )}
      {revealed && rightHit && (
        <g>
          <path d="M130,96 Q106,90 84,102" stroke="#F2C83B" strokeWidth="6" fill="none" strokeLinecap="round" />
          <circle cx="88" cy="96" r="5" fill="#F2C83B" />
          <circle cx="80" cy="108" r="4" fill="#F2C83B" />
        </g>
      )}

      {/* Status label */}
      {!occupiedPlayer ? (
        <text x="65" y="170" textAnchor="middle" fill="#3B5C37" fontSize="13" fontWeight="900">
          {revealed ? (hits === 0 ? '✅ 安全空位' : `💦 危險 x${hits}`) : '空小便斗'}
        </text>
      ) : (
        <g>
          <rect x="16" y="152" width="98" height="24" rx="8" fill={revealed ? (hits === 0 ? '#2E7D32' : '#C62828') : '#5A341C'} />
          <text x="65" y="168" textAnchor="middle" fill="#FFF8EC" fontSize="12" fontWeight="900">
            {occupiedPlayer.name.slice(0, 7)}
          </text>
        </g>
      )}
    </svg>
  );
}
