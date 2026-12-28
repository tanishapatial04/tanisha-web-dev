import React from 'react';
import { X, Shirt } from 'lucide-react';
import { OUTFITS, type OutfitId } from '../../data/outfits';

interface DressPickerProps {
  selected: OutfitId;
  onSelect: (id: OutfitId) => void;
  onClose: () => void;
}

/**
 * Compact floating wardrobe popover letting visitors change Mini's outfit.
 * Selecting any outfit immediately swaps her cached textures and triggers a half-spin showcase!
 */
export default function DressPicker({ selected, onSelect, onClose }: DressPickerProps) {
  return (
    <div className="voxel-card dress-popover" role="dialog" aria-label="Choose Mini's outfit">
      <div className="dress-popover-head">
        <span>
          <Shirt size={14} style={{ verticalAlign: 'middle', marginRight: 6 }} aria-hidden="true" />
          Mini's Wardrobe
        </span>
        <button
          type="button"
          className="dress-close-btn"
          onClick={onClose}
          aria-label="Close wardrobe"
        >
          <X size={14} aria-hidden="true" />
        </button>
      </div>

      <div className="dress-grid">
        {OUTFITS.map((item) => {
          const active = item.id === selected;
          return (
            <button
              key={item.id}
              type="button"
              className={`dress-option ${active ? 'is-active' : ''}`}
              aria-pressed={active}
              onClick={() => onSelect(item.id)}
            >
              <span className="dress-swatch" aria-hidden="true">
                <span style={{ background: item.swatchMain }} />
                <span style={{ background: item.swatchAccent }} />
              </span>
              <span className="dress-name">{item.name}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
