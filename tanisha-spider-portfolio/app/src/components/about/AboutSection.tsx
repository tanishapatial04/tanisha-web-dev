import React from 'react';
import { PROFILE } from '../../data/profile';

export default function AboutSection() {
  return (
    <section id="about" className="section">
      <div className="container">
        <div className="section-header reveal-up">
          <span className="section-tag">◇ About · My Story</span>
          <h2 className="section-title">{PROFILE.aboutHeading}</h2>
        </div>

        <div className="about-grid">
          <div className="about-copy voxel-card reveal-up">
            {PROFILE.aboutParagraphs.map((para, idx) => (
              <p key={idx}>{para}</p>
            ))}

            <div className="stats-row">
              {PROFILE.stats.map((stat) => (
                <div className="stat-slot" key={stat.label}>
                  <span className="stat-value">{stat.value}</span>
                  <span className="stat-label">{stat.note}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="workspace-card voxel-card reveal-up">
            {/* Cozy pixel-art developer workspace SVG matching cocoa & pastel pink palette */}
            <svg
              viewBox="0 0 320 220"
              width="100%"
              role="img"
              aria-label="Pixel-art illustration of a cozy developer desk with a cherry blossom window, laptop, chai mug, books and plant"
              shapeRendering="crispEdges"
            >
              {/* Room wall */}
              <rect x="0" y="0" width="320" height="220" fill="#3B2E35" />
              {/* Cherry blossom window */}
              <rect x="86" y="18" width="148" height="96" fill="#211B1E" />
              <rect x="92" y="24" width="136" height="84" fill="#593F4A" />
              <rect x="92" y="76" width="136" height="32" fill="#76545F" />
              {/* Cherry tree branches & pink blossoms */}
              <rect x="92" y="42" width="54" height="6" fill="#493237" />
              <rect x="134" y="46" width="22" height="5" fill="#493237" />
              <rect x="100" y="28" width="22" height="14" fill="#F3B8CA" />
              <rect x="116" y="34" width="18" height="16" fill="#DF91AB" />
              <rect x="134" y="26" width="24" height="18" fill="#FCE7E6" />
              <rect x="150" y="36" width="18" height="14" fill="#F3B8CA" />
              <rect x="192" y="40" width="14" height="14" fill="#FCE7E6" />
              {/* Window divider cross */}
              <rect x="157" y="24" width="6" height="84" fill="#30282D" />
              <rect x="92" y="64" width="136" height="6" fill="#30282D" />
              {/* Falling petals in window */}
              <rect x="178" y="54" width="5" height="4" fill="#F3B8CA" />
              <rect x="120" y="80" width="5" height="4" fill="#FCE7E6" />
              <rect x="200" y="86" width="4" height="4" fill="#F3B8CA" />

              {/* Desk surface */}
              <rect x="0" y="138" width="320" height="82" fill="#30282D" />
              <rect x="12" y="138" width="296" height="14" fill="#6D4F46" />
              <rect x="12" y="152" width="296" height="6" fill="#4E3832" />

              {/* Small stacked books on left */}
              <rect x="30" y="124" width="52" height="14" fill="#DF91AB" />
              <rect x="34" y="128" width="44" height="6" fill="#FCE7E6" />
              <rect x="36" y="112" width="44" height="12" fill="#76545F" />
              <rect x="40" y="115" width="36" height="5" fill="#F3B8CA" />

              {/* Pixel laptop in center */}
              <rect x="108" y="88" width="104" height="50" fill="#211B1E" />
              <rect x="114" y="94" width="92" height="38" fill="#3A2F35" />
              {/* Code lines on screen */}
              <rect x="122" y="102" width="28" height="4" fill="#F3B8CA" />
              <rect x="154" y="102" width="20" height="4" fill="#FCE7E6" />
              <rect x="128" y="111" width="42" height="4" fill="#DF91AB" />
              <rect x="128" y="120" width="30" height="4" fill="#A9E0A4" />
              <rect x="162" y="120" width="18" height="4" fill="#F3B8CA" />
              {/* Laptop base */}
              <rect x="96" y="136" width="128" height="8" fill="#49393F" />
              <rect x="140" y="138" width="40" height="3" fill="#76545F" />

              {/* Warm chai mug with pixel steam */}
              <rect x="234" y="116" width="22" height="22" fill="#FCE7E6" />
              <rect x="256" y="121" width="6" height="11" fill="#FCE7E6" />
              <rect x="256" y="124" width="3" height="5" fill="#3B2E35" />
              <rect x="236" y="118" width="18" height="5" fill="#9D6557" />
              <rect x="240" y="106" width="3" height="6" fill="#F3B8CA" opacity="0.7" />
              <rect x="248" y="100" width="3" height="8" fill="#FCE7E6" opacity="0.6" />

              {/* Cozy pixel plant on right */}
              <rect x="272" y="122" width="22" height="16" fill="#DF91AB" />
              <rect x="269" y="118" width="28" height="5" fill="#F3B8CA" />
              <rect x="280" y="104" width="6" height="14" fill="#7FA067" />
              <rect x="272" y="98" width="10" height="10" fill="#97B87E" />
              <rect x="284" y="96" width="10" height="12" fill="#97B87E" />

              {/* Floating code symbol & tiny heart */}
              <rect x="44" y="54" width="6" height="4" fill="#F3B8CA" />
              <rect x="52" y="54" width="6" height="4" fill="#F3B8CA" />
              <rect x="42" y="58" width="18" height="5" fill="#DF91AB" />
              <rect x="45" y="63" width="12" height="4" fill="#DF91AB" />
              <rect x="49" y="67" width="4" height="3" fill="#C4718E" />
            </svg>

            <div className="workspace-caption">
              <span>STATUS: BUILDING &amp; SIPPING CHAI</span>
              <span>♡ LOC: MOHALI</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
