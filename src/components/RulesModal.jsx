import React, { useState } from 'react';
import { X } from 'lucide-react';
import { COWBOY_CARDS } from '../../shared/cards.js';
import { CowboyCardSVG } from './CowboyCardSVG.jsx';

export function RulesModal({ onClose }) {
  const [tab, setTab] = useState('rules');

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card modal-wide" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>🤠 遊戲規則與 13 張牛仔牌圖鑑</h2>
          <button className="icon-btn" onClick={onClose} aria-label="關閉">
            <X size={20} />
          </button>
        </div>

        <div className="tab-row">
          <button
            className={`tab-btn ${tab === 'rules' ? 'active' : ''}`}
            onClick={() => setTab('rules')}
          >
            📜 玩法說明
          </button>
          <button
            className={`tab-btn ${tab === 'gallery' ? 'active' : ''}`}
            onClick={() => setTab('gallery')}
          >
            🃏 13 張牛仔牌圖鑑
          </button>
        </div>

        {tab === 'rules' ? (
          <div className="rules-body">
            <div className="rule-block">
              <h3>🎯 勝利與淘汰條件</h3>
              <ul>
                <li>率先累積 <strong>3 點安全點數 🛡️</strong>，或成為場上最後生還的牛仔即獲勝！</li>
                <li>累積 <strong>3 點小便點數 💦</strong> 即淘汰出局（下一回合減少 1 個小便斗）。</li>
                <li><strong>👻 幽靈規則</strong>：被淘汰的玩家仍可在輪到自己時「偷看」並對其他人撒謊搗亂！</li>
                <li><strong>⚔️ 平手決鬥</strong>：若多人同時達 3 點安全點數，進入決鬥加賽直到分出勝負。</li>
              </ul>
            </div>

            <div className="rule-block">
              <h3>🌵 方向辨識（仙人掌 vs 毒蛇）</h3>
              <p>
                最左邊固定為 <strong>🌵 仙人掌</strong>，最右邊固定為 <strong>🐍 毒蛇</strong>。
                偷看後請用「朝仙人掌」或「朝毒蛇」描述（當然也可以故意撒謊！）。
              </p>
            </div>

            <div className="rule-block">
              <h3>🕹️ 每回合四選一行動</h3>
              <ul>
                <li><strong>👀 偷看</strong>：私密查看任意一張牛仔牌，接著可選擇說實話、撒謊或保持沉默。</li>
                <li><strong>🔄 換位</strong>：交換任意兩張<strong>未被鎖定</strong>的牛仔牌位置。</li>
                <li><strong>🚽 上廁所</strong>：霸佔一個空的小便斗（本回合最後行動），同時<strong>鎖定左右兩側牛仔牌</strong>。</li>
                <li><strong>😖 憋住</strong>：大喊「憋住！」退出搶位，並觸發回合收尾——其餘玩家只能選「上廁所」或「憋住」！</li>
              </ul>
            </div>

            <div className="rule-block">
              <h3>📊 翻牌計分</h3>
              <ul>
                <li>安全上廁所（左右皆沒波及）→ <strong>+1 安全點數 🛡️</strong></li>
                <li>被隔壁噴尿或放屁波及 1 次 → <strong>+1 小便點數 💦</strong></li>
                <li>慘遭左右夾擊 → <strong>+2 小便點數 💦💦</strong></li>
                <li>選擇「憋住」，但場上仍有安全空小便斗 → <strong>+1 小便點數 💦</strong>（憋不住尿濕自己！）</li>
                <li>選擇「憋住」，且場上已無安全空小便斗 → <strong>0 點</strong>（全身而退）</li>
              </ul>
            </div>
          </div>
        ) : (
          <div className="gallery-grid">
            {COWBOY_CARDS.map((card) => (
              <div key={card.id} className="gallery-item">
                <CowboyCardSVG card={card} faceUp={true} className="gallery-svg" />
                <div className="gallery-name">{card.name}</div>
                <div className={`gallery-tag tag-${card.direction}`}>{card.description}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
