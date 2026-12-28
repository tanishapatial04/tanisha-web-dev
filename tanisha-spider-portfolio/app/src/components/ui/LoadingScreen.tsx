import React from 'react';

interface LoadingScreenProps {
  progress: number;
  done: boolean;
  onSkip: () => void;
}

export default function LoadingScreen({ progress, done, onSkip }: LoadingScreenProps) {
  return (
    <div className={`loading-screen ${done ? 'is-done' : ''}`} aria-hidden={done}>
      <div className="loading-box voxel-card">
        <svg className="loading-heart" viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden="true">
          <rect x="3" y="3" width="4" height="3" fill="#F3B8CA" />
          <rect x="9" y="3" width="4" height="3" fill="#F3B8CA" />
          <rect x="2" y="5" width="12" height="4" fill="#DF91AB" />
          <rect x="3" y="4" width="2" height="2" fill="#FCE7E6" />
          <rect x="4" y="9" width="8" height="2" fill="#DF91AB" />
          <rect x="6" y="11" width="4" height="2" fill="#C4718E" />
          <rect x="7" y="13" width="2" height="1" fill="#C4718E" />
        </svg>
        <p className="loading-brand">TANISHA.EXE</p>
        <p className="loading-sub">Loading my little world...</p>
        <div className="loading-bar-track" role="progressbar" aria-valuenow={Math.round(progress)} aria-valuemin={0} aria-valuemax={100}>
          <div className="loading-bar-fill" style={{ width: `${Math.min(100, Math.round(progress))}%` }} />
        </div>
        <div className="loading-meta">
          <span>SPAWNING VOXELS</span>
          <span>{Math.min(100, Math.round(progress))}%</span>
        </div>
        {!done && (
          <button type="button" className="pixel-btn pixel-btn-ghost loading-skip" onClick={onSkip}>
            Skip
          </button>
        )}
      </div>
    </div>
  );
}
