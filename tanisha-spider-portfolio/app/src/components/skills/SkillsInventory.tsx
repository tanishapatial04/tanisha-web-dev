import React, { useState } from 'react';
import { Backpack, X } from 'lucide-react';
import { SKILLS, SKILL_CATEGORIES, type SkillCategory, type SkillItem } from '../../data/skills';

interface SkillsInventoryProps {
  modalOpen: boolean;
  onCloseModal: () => void;
  onSelectSound?: () => void;
}

export function InventoryGridContent({
  category,
  onCategoryChange,
  selected,
  onSelect,
  showHint = true
}: {
  category: SkillCategory;
  onCategoryChange: (c: SkillCategory) => void;
  selected: SkillItem;
  onSelect: (s: SkillItem) => void;
  showHint?: boolean;
}) {
  const filtered = category === 'All' ? SKILLS : SKILLS.filter((s) => s.category === category);

  return (
    <>
      <div className="inventory-topbar">
        <div className="filter-tabs" role="tablist" aria-label="Filter skills by category">
          {SKILL_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={category === cat}
              className={`filter-tab ${category === cat ? 'is-active' : ''}`}
              onClick={() => onCategoryChange(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        {showHint && (
          <span className="inventory-hint">
            <Backpack size={14} aria-hidden="true" /> Press <kbd className="kbd-key">E</kbd> for quick inventory
          </span>
        )}
      </div>

      <div className="inventory-grid" role="list">
        {filtered.map((skill) => (
          <button
            key={skill.id}
            type="button"
            role="listitem"
            className={`inventory-slot ${selected.id === skill.id ? 'is-selected' : ''}`}
            onMouseEnter={() => onSelect(skill)}
            onFocus={() => onSelect(skill)}
            onClick={() => onSelect(skill)}
            title={skill.description}
            aria-label={`${skill.name}: ${skill.description}`}
          >
            <span
              className="slot-glyph"
              style={{ '--slot-accent': skill.accent } as React.CSSProperties}
              aria-hidden="true"
            >
              {skill.glyph}
            </span>
            <span className="slot-name">{skill.name}</span>
            <span className="slot-cat">{skill.category}</span>
          </button>
        ))}
      </div>

      <div className="inventory-detail-bar" role="status" aria-live="polite">
        <div>
          <strong>{selected.name}</strong>
          <span className="pixel-tag">{selected.category}</span>
          <p>{selected.description}</p>
        </div>
      </div>
    </>
  );
}

export default function SkillsInventory({ modalOpen, onCloseModal, onSelectSound }: SkillsInventoryProps) {
  const [category, setCategory] = useState<SkillCategory>('All');
  const [selected, setSelected] = useState<SkillItem>(SKILLS[0]);

  const handleSelect = (item: SkillItem) => {
    setSelected(item);
    onSelectSound?.();
  };

  return (
    <section id="skills" className="section">
      <div className="container">
        <div className="section-header reveal-up">
          <span className="section-tag">◇ Skills · My Inventory</span>
          <h2 className="section-title">Tools inside my developer pack.</h2>
          <p className="section-lead">
            Hover, focus or tap any inventory slot to inspect how I use it in real builds. No fake percentage bars, just tools I actually ship with.
          </p>
        </div>

        <div className="inventory-shell voxel-card reveal-up">
          <InventoryGridContent
            category={category}
            onCategoryChange={setCategory}
            selected={selected}
            onSelect={handleSelect}
          />
        </div>
      </div>

      {modalOpen && (
        <div
          className="inventory-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Quick Developer Inventory"
          onClick={(e) => {
            if (e.target === e.currentTarget) onCloseModal();
          }}
        >
          <div className="inventory-modal voxel-card">
            <div className="inventory-modal-head">
              <h3>Quick Inventory [E]</h3>
              <button
                type="button"
                className="nav-icon-btn"
                onClick={onCloseModal}
                aria-label="Close inventory"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>
            <InventoryGridContent
              category={category}
              onCategoryChange={setCategory}
              selected={selected}
              onSelect={handleSelect}
              showHint={false}
            />
          </div>
        </div>
      )}
    </section>
  );
}
