import React, { useEffect, useRef, useState } from 'react';
import { Play, RotateCcw } from 'lucide-react';
import { playSoftPop, playAchievementChime, playZombieGrowl } from '../../utils/sound';

interface MineBonkGameProps {
  soundOn: boolean;
}

type TileKind = 'empty' | 'diamond' | 'heart' | 'gold' | 'zombie' | 'tnt';

interface TileState {
  kind: TileKind;
  pts: number;
  label: string;
}

const ROUND_SECONDS = 30;
const HIGH_KEY = 'tanisha_exe_mine_bonk_best';

const EMPTY_TILE: TileState = { kind: 'empty', pts: 0, label: '' };

function randomTile(): TileState {
  const r = Math.random();
  if (r < 0.16) return { kind: 'tnt', pts: -20, label: 'TNT!' };
  if (r < 0.36) return { kind: 'zombie', pts: 20, label: 'BONK!' };
  if (r < 0.56) return { kind: 'diamond', pts: 25, label: 'DIAMOND' };
  if (r < 0.72) return { kind: 'gold', pts: 35, label: 'STAR!' };
  return { kind: 'heart', pts: 15, label: 'HEART' };
}

export default function MineBonkGame({ soundOn }: MineBonkGameProps) {
  const [phase, setPhase] = useState<'idle' | 'playing' | 'over'>('idle');
  const [tiles, setTiles] = useState<TileState[]>(() => Array(9).fill(EMPTY_TILE));
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(ROUND_SECONDS);
  const [flash, setFlash] = useState<{ idx: number; text: string; bad?: boolean } | null>(null);
  const [best, setBest] = useState(() => {
    try {
      return Number(localStorage.getItem(HIGH_KEY) || '0');
    } catch {
      return 0;
    }
  });
  const scoreRef = useRef(0);

  const startRound = () => {
    scoreRef.current = 0;
    setScore(0);
    setTimeLeft(ROUND_SECONDS);
    setFlash(null);
    setTiles(Array(9).fill(EMPTY_TILE));
    setPhase('playing');
    playSoftPop(soundOn, 620);
  };

  useEffect(() => {
    if (phase !== 'playing') return undefined;

    const timer = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          setPhase('over');
          setTiles(Array(9).fill(EMPTY_TILE));
          if (scoreRef.current > best) {
            setBest(scoreRef.current);
            try {
              localStorage.setItem(HIGH_KEY, String(scoreRef.current));
            } catch {
              // ignore
            }
          }
          playAchievementChime(soundOn);
          return 0;
        }
        return t - 1;
      });
    }, 1000);

    const spawner = setInterval(() => {
      setTiles((prev) => {
        const next = [...prev];
        // Pop up 1 or 2 fresh blocks, gently clear older ones
        for (let i = 0; i < 9; i += 1) {
          if (next[i].kind !== 'empty' && Math.random() < 0.38) next[i] = EMPTY_TILE;
        }
        const pick = Math.floor(Math.random() * 9);
        next[pick] = randomTile();
        if (Math.random() < 0.4) {
          const pick2 = Math.floor(Math.random() * 9);
          if (pick2 !== pick) next[pick2] = randomTile();
        }
        return next;
      });
    }, 680);

    return () => {
      clearInterval(timer);
      clearInterval(spawner);
    };
  }, [phase, best, soundOn]);

  const hitTile = (idx: number) => {
    if (phase !== 'playing') return;
    const tile = tiles[idx];
    if (tile.kind === 'empty') return;

    const nextScore = Math.max(0, scoreRef.current + tile.pts);
    scoreRef.current = nextScore;
    setScore(nextScore);
    setFlash({
      idx,
      text: tile.pts > 0 ? `+${tile.pts}` : `${tile.pts}`,
      bad: tile.kind === 'tnt'
    });
    setTimeout(() => setFlash((f) => (f?.idx === idx ? null : f)), 360);

    if (tile.kind === 'tnt') playZombieGrowl(soundOn);
    else playSoftPop(soundOn, tile.kind === 'gold' ? 820 : tile.kind === 'diamond' ? 720 : 560);

    setTiles((prev) => {
      const next = [...prev];
      next[idx] = EMPTY_TILE;
      return next;
    });
  };

  return (
    <div className="game-shell">
      <div className="game-hud">
        <span className="game-stat">SCORE: <strong>{score}</strong></span>
        <span className="game-stat">BEST: <strong>{best}</strong></span>
        <span className="game-stat">TIME: <strong>{timeLeft}s</strong></span>
      </div>

      <div className="mine-grid-wrap">
        <div className="mine-grid" role="group" aria-label="Minecraft 3 by 3 mining grid">
          {tiles.map((tile, idx) => (
            <button
              key={idx}
              type="button"
              className={`mine-tile is-${tile.kind}`}
              onClick={() => hitTile(idx)}
              aria-label={tile.kind === 'empty' ? 'Empty block' : `${tile.label} ${tile.pts} points`}
            >
              {tile.kind === 'diamond' && <span className="mine-icon">◆</span>}
              {tile.kind === 'heart' && <span className="mine-icon">♥</span>}
              {tile.kind === 'gold' && <span className="mine-icon">★</span>}
              {tile.kind === 'zombie' && (
                <span className="mine-zombie-face" aria-hidden="true">
                  <span className="mz-eye" />
                  <span className="mz-eye" />
                  <span className="mz-mouth" />
                </span>
              )}
              {tile.kind === 'tnt' && <span className="mine-tnt-tag">TNT</span>}
              {tile.kind !== 'empty' && <span className="mine-label">{tile.label}</span>}
              {flash?.idx === idx && (
                <span className={`mine-pop ${flash.bad ? 'is-bad' : ''}`}>{flash.text}</span>
              )}
            </button>
          ))}
        </div>

        {phase !== 'playing' && (
          <div className="game-overlay">
            <h4>{phase === 'over' ? `Time's Up! Score: ${score}` : 'Mine & Bonk'}</h4>
            <p>
              {phase === 'over'
                ? 'Tap fast to beat your high score!'
                : 'Tap Diamonds (+25), Stars (+35), Hearts (+15), and bonk Zombie blocks (+20). Avoid TNT (-20)!'}
            </p>
            <button type="button" className="pixel-btn pixel-btn-primary" onClick={startRound}>
              {phase === 'over' ? <><RotateCcw size={15} aria-hidden="true" /> Play Again</> : <><Play size={15} aria-hidden="true" /> Start 30s Round</>}
            </button>
          </div>
        )}
      </div>

      <div className="game-touch-row">
        <span className="game-tip">Avoid red TNT blocks (-20)! High scores save in your browser.</span>
      </div>
    </div>
  );
}
