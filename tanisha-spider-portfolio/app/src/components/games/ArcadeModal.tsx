import React, { useState } from 'react';
import { X, Gamepad2, Heart, Pickaxe } from 'lucide-react';
import HeartCatchGame from './HeartCatchGame';
import MineBonkGame from './MineBonkGame';
import type { WorldTheme } from '../../three/textures/worldTextures';

interface ArcadeModalProps {
  soundOn: boolean;
  theme: WorldTheme;
  onClose: () => void;
}

export default function ArcadeModal({ soundOn, theme, onClose }: ArcadeModalProps) {
  const [game, setGame] = useState<'catch' | 'mine'>('catch');

  return (
    <div
      className="inventory-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="TANISHA.EXE Mini-Game Arcade"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="voxel-card inventory-modal arcade-modal">
        <div className="inventory-modal-head">
          <h3>
            <Gamepad2 size={20} style={{ verticalAlign: 'middle', marginRight: 8 }} aria-hidden="true" />
            Mini-Game Arcade
          </h3>
          <button
            type="button"
            className="nav-icon-btn"
            onClick={onClose}
            aria-label="Close arcade"
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>

        <div className="filter-tabs" style={{ marginBottom: 16 }}>
          <button
            type="button"
            className={`filter-tab ${game === 'catch' ? 'is-active' : ''}`}
            onClick={() => setGame('catch')}
          >
            <Heart size={13} style={{ verticalAlign: 'middle', marginRight: 6 }} aria-hidden="true" />
            Heart Catch
          </button>
          <button
            type="button"
            className={`filter-tab ${game === 'mine' ? 'is-active' : ''}`}
            onClick={() => setGame('mine')}
          >
            <Pickaxe size={13} style={{ verticalAlign: 'middle', marginRight: 6 }} aria-hidden="true" />
            Mine & Bonk
          </button>
        </div>

        {game === 'catch' ? (
          <HeartCatchGame soundOn={soundOn} theme={theme} />
        ) : (
          <MineBonkGame soundOn={soundOn} />
        )}
      </div>
    </div>
  );
}
