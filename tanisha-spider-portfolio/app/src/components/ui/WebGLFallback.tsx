import React from 'react';

export default function WebGLFallback() {
  return (
    <div className="webgl-fallback" role="img" aria-label="Tanisha Rajput, web developer and automation specialist illustration">
      <svg width="112" height="148" viewBox="0 0 16 22" shapeRendering="crispEdges" aria-hidden="true">
        {/* Hair & bow clips */}
        <rect x="4" y="1" width="8" height="6" fill="#4B393E" />
        <rect x="3" y="2" width="10" height="5" fill="#382B2F" />
        <rect x="3" y="1" width="2" height="2" fill="#F3B8CA" />
        <rect x="11" y="1" width="2" height="2" fill="#F3B8CA" />
        {/* Face */}
        <rect x="5" y="4" width="6" height="4" fill="#F4D5D1" />
        <rect x="5" y="5" width="2" height="2" fill="#3E1F2A" />
        <rect x="9" y="5" width="2" height="2" fill="#3E1F2A" />
        <rect x="5" y="5" width="1" height="1" fill="#FFF9F8" />
        <rect x="9" y="5" width="1" height="1" fill="#FFF9F8" />
        <rect x="5" y="7" width="1" height="1" fill="#F2A9BC" />
        <rect x="10" y="7" width="1" height="1" fill="#F2A9BC" />
        {/* Hoodie & bow */}
        <rect x="3" y="8" width="10" height="6" fill="#F1B2BD" />
        <rect x="6" y="8" width="4" height="5" fill="#FAF0EF" />
        <rect x="7" y="9" width="2" height="2" fill="#DF91AB" />
        <rect x="2" y="9" width="2" height="5" fill="#F3B8CA" />
        <rect x="12" y="9" width="2" height="5" fill="#F3B8CA" />
        {/* Shorts */}
        <rect x="4" y="14" width="8" height="2" fill="#4E484A" />
        {/* Legs, white stockings & pink shoes */}
        <rect x="4" y="16" width="3" height="2" fill="#F4D5D1" />
        <rect x="9" y="16" width="3" height="2" fill="#F4D5D1" />
        <rect x="4" y="18" width="3" height="3" fill="#FAF0EF" />
        <rect x="9" y="18" width="3" height="3" fill="#FAF0EF" />
        <rect x="4" y="20" width="3" height="2" fill="#DF91AB" />
        <rect x="9" y="20" width="3" height="2" fill="#DF91AB" />
      </svg>
      <p className="pixel-font" style={{ margin: 0, color: 'var(--pastel-pink)' }}>
        TANISHA.EXE
      </p>
      <p className="webgl-fallback-note">
        Showing cozy 2D voxel fallback because 3D WebGL is unavailable on this browser or device.
      </p>
    </div>
  );
}
