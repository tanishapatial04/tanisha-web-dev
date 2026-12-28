import React from 'react';

interface LoadingScreenProps {
  progress: number;
  done: boolean;
  onSkip: () => void;
}

/**
 * Pure pitch-black fullscreen boot loader featuring animated pixel-art Mini
 * lying on her stomach, kicking her feet playfully while coding on her glowing laptop.
 * Zero external assets -> renders instantaneously on the very first paint.
 */
export default function LoadingScreen({ progress, done, onSkip }: LoadingScreenProps) {
  const pct = Math.min(100, Math.round(progress));

  return (
    <div
      className={`loading-screen ${done ? 'is-done' : ''}`}
      role="status"
      aria-live="polite"
      aria-label={done ? 'Portfolio loaded' : `Loading TANISHA.EXE ${pct} percent`}
      aria-hidden={done}
    >
      <div className="loading-stage">
        <div className="loading-art-wrap">
          <div className="loading-glow-pool" aria-hidden="true" />
          <div className="loading-screen-halo" aria-hidden="true" />

          <svg
            className="loading-mini-svg"
            viewBox="0 0 120 70"
            shapeRendering="crispEdges"
            aria-hidden="true"
          >
            {/* Subtle pixel ground shadow line right under her body & laptop */}
            <rect x="18" y="58" width="84" height="2" fill="#161114" />

            {/* Floating pixel sparkles / heart / code bits rising from laptop */}
            <g className="loader-float-a">
              <rect x="86" y="20" width="2" height="2" fill="#F3B8CA" />
              <rect x="90" y="20" width="2" height="2" fill="#F3B8CA" />
              <rect x="85" y="22" width="8" height="2" fill="#DF91AB" />
              <rect x="87" y="24" width="4" height="2" fill="#DF91AB" />
              <rect x="88" y="26" width="2" height="1" fill="#C4718E" />
            </g>
            <g className="loader-float-b">
              <rect x="75" y="13" width="2" height="2" fill="#FFE2A3" />
              <rect x="73" y="15" width="6" height="2" fill="#FFE2A3" />
              <rect x="75" y="17" width="2" height="2" fill="#FFE2A3" />
            </g>
            <g className="loader-float-c">
              <rect x="98" y="15" width="2" height="2" fill="#FCE7E6" />
              <rect x="103" y="11" width="2" height="2" fill="#F3B8CA" />
              <rect x="68" y="22" width="2" height="2" fill="#FCE7E6" opacity="0.8" />
            </g>

            {/* Back bent leg (kicking gently in the air behind her!) */}
            <g className="loader-leg-back">
              <rect x="23" y="39" width="7" height="11" fill="#E6B9B6" />
              <rect x="21" y="29" width="8" height="12" fill="#EAD7D8" />
              <rect x="21" y="37" width="8" height="3" fill="#DF91AB" />
              {/* Pink/white sneaker */}
              <rect x="18" y="24" width="11" height="6" fill="#E59BB0" />
              <rect x="17" y="24" width="3" height="6" fill="#FAF0EF" />
              <rect x="19" y="27" width="8" height="2" fill="#FAF0EF" />
            </g>

            {/* Front bent leg (alternating kick!) */}
            <g className="loader-leg-front">
              <rect x="31" y="42" width="8" height="11" fill="#F4D5D1" />
              <rect x="29" y="31" width="9" height="12" fill="#FAF0EF" />
              <rect x="29" y="39" width="9" height="3" fill="#F3B8CA" />
              {/* Tiny pink bow on stocking */}
              <rect x="35" y="39" width="4" height="2" fill="#DF91AB" />
              {/* Pink/white sneaker */}
              <rect x="26" y="26" width="12" height="6" fill="#F3B8CA" />
              <rect x="25" y="26" width="3" height="6" fill="#FAF0EF" />
              <rect x="28" y="29" width="8" height="2" fill="#FAF0EF" />
            </g>

            {/* Dark charcoal shorts resting on floor */}
            <rect x="26" y="46" width="18" height="12" fill="#4E484A" />
            <rect x="26" y="46" width="18" height="3" fill="#62565A" />
            <rect x="26" y="55" width="18" height="3" fill="#3A3235" />

            {/* Oversized dusty-pink hoodie torso lying flat on stomach */}
            <rect x="42" y="43" width="22" height="15" fill="#F1B2BD" />
            <rect x="42" y="43" width="22" height="4" fill="#F8D4DD" />
            <rect x="42" y="54" width="22" height="4" fill="#E59BB0" />
            {/* Iconic pink bow on back of hoodie */}
            <rect x="44" y="41" width="6" height="4" fill="#F3B8CA" />
            <rect x="46" y="42" width="2" height="2" fill="#DF91AB" />
            <rect x="41" y="44" width="3" height="3" fill="#DF91AB" />

            {/* Back resting arm cradling cheek */}
            <rect x="61" y="49" width="14" height="6" fill="#E59BB0" />
            <rect x="72" y="50" width="4" height="5" fill="#F4D5D1" />

            {/* Front typing arm tapping keys on laptop! */}
            <g className="loader-typing-arm">
              <rect x="57" y="47" width="15" height="7" fill="#F1B2BD" />
              <rect x="57" y="47" width="15" height="2" fill="#F8D4DD" />
              <rect x="70" y="49" width="4" height="5" fill="#FAF0EF" />
              <rect x="73" y="50" width="5" height="4" fill="#F4D5D1" />
            </g>

            {/* Cute Minecraft-style voxel head propped up looking at screen */}
            <g className="loader-head">
              {/* Hair back & long tumbling locks over hoodie */}
              <rect x="50" y="25" width="20" height="20" fill="#382B2F" />
              <rect x="47" y="34" width="7" height="13" fill="#382B2F" />
              <rect x="49" y="36" width="3" height="10" fill="#4B393E" />

              {/* Face base (peach skin illuminated lightly by laptop glow) */}
              <rect x="58" y="31" width="13" height="13" fill="#F4D5D1" />
              <rect x="68" y="32" width="3" height="11" fill="#FFE7E3" />

              {/* Layered dark-brown bangs & sheen */}
              <rect x="52" y="25" width="19" height="8" fill="#4B393E" />
              <rect x="54" y="25" width="14" height="3" fill="#5E4950" />
              <rect x="62" y="27" width="5" height="2" fill="#7B636A" />
              <rect x="66" y="31" width="5" height="3" fill="#382B2F" />
              <rect x="57" y="31" width="4" height="9" fill="#382B2F" />

              {/* Signature pink hair bow clips! */}
              <rect x="53" y="24" width="5" height="4" fill="#F3B8CA" />
              <rect x="54" y="25" width="3" height="2" fill="#FCE7E6" />
              <rect x="64" y="23" width="5" height="3" fill="#F3B8CA" />

              {/* Blinking pixel eye + rosy blush cheek */}
              <g className="loader-eye">
                <rect x="65" y="36" width="4" height="5" fill="#3E1F2A" />
                <rect x="65" y="39" width="4" height="2" fill="#C86D8C" />
                <rect x="66" y="36" width="2" height="2" fill="#FFF9F8" />
              </g>
              <rect x="62" y="40" width="3" height="2" fill="#F2A9BC" />
            </g>

            {/* Open glowing laptop sitting right in front of her */}
            <g className="loader-laptop">
              {/* Keyboard base */}
              <rect x="77" y="54" width="23" height="4" fill="#4E464B" />
              <rect x="77" y="54" width="23" height="1" fill="#766A71" />
              <rect x="80" y="53" width="12" height="1" fill="#F3B8CA" opacity="0.65" />

              {/* Laptop angled lid & glowing screen edge */}
              <polygon points="94,54 100,54 105,34 99,34" fill="#3A3237" />
              <polygon points="95,54 99,54 104,35 100,35" fill="#F3B8CA" />
              {/* Tiny glowing cream heart sticker on lid back */}
              <rect x="100" y="43" width="2" height="2" fill="#FCE7E6" />
              {/* Glowing bright display face */}
              <polygon className="loader-screen-strip" points="94,54 96,54 100,35 98,35" fill="#FFF4F6" />
            </g>
          </svg>
        </div>

        <p className="loading-brand">
          TANISHA<span className="accent">.EXE</span>
        </p>
        <p className="loading-sub">Coding my little world...</p>

        <div
          className="loading-bar-track"
          role="progressbar"
          aria-valuenow={pct}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div className="loading-bar-fill" style={{ width: `${pct}%` }} />
        </div>

        <div className="loading-meta">
          <span>SPAWNING WORLD</span>
          <span>{pct}%</span>
        </div>

        {!done && (
          <button type="button" className="loading-skip-link" onClick={onSkip}>
            Skip loader →
          </button>
        )}
      </div>
    </div>
  );
}
