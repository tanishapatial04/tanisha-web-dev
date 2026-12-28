import React, { useEffect, useRef, useState } from 'react';
import { Play, RotateCcw } from 'lucide-react';
import { playSoftPop, playAchievementChime, playZombieGrowl } from '../../utils/sound';
import type { WorldTheme } from '../../three/textures/worldTextures';

interface HeartCatchGameProps {
  soundOn: boolean;
  theme: WorldTheme;
}

interface DropItem {
  x: number;
  y: number;
  vy: number;
  kind: 'heart' | 'diamond' | 'chai' | 'zombie';
  size: number;
}

interface FloatPopup {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
}

const CW = 480;
const CH = 320;
const PLAYER_W = 46;
const PLAYER_H = 54;
const HIGH_KEY = 'tanisha_exe_heart_catch_best';

export default function HeartCatchGame({ soundOn, theme }: HeartCatchGameProps) {
  const isSnow = theme === 'newyear';
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [phase, setPhase] = useState<'idle' | 'playing' | 'over'>('idle');
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [best, setBest] = useState(() => {
    try {
      return Number(localStorage.getItem(HIGH_KEY) || '0');
    } catch {
      return 0;
    }
  });

  const gameRef = useRef({
    px: CW / 2,
    targetX: CW / 2,
    keys: { left: false, right: false },
    items: [] as DropItem[],
    popups: [] as FloatPopup[],
    spawnTimer: 0,
    elapsed: 0,
    score: 0,
    lives: 3,
    combo: 0,
    hurtFlash: 0
  });

  const startGame = () => {
    const g = gameRef.current;
    g.px = CW / 2;
    g.targetX = CW / 2;
    g.items = [];
    g.popups = [];
    g.spawnTimer = 0.25;
    g.elapsed = 0;
    g.score = 0;
    g.lives = 3;
    g.combo = 0;
    g.hurtFlash = 0;
    setScore(0);
    setLives(3);
    setPhase('playing');
    playSoftPop(soundOn, 620);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') gameRef.current.keys.left = true;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') gameRef.current.keys.right = true;
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') gameRef.current.keys.left = false;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') gameRef.current.keys.right = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let rafId = 0;
    let last = performance.now();

    const drawPixelPlayer = (x: number, y: number, hurt: boolean) => {
      const lx = Math.round(x - PLAYER_W / 2);
      const ly = Math.round(y);
      // Shoes & stockings
      ctx.fillStyle = '#F3B8CA';
      ctx.fillRect(lx + 11, ly + 46, 9, 8);
      ctx.fillRect(lx + 26, ly + 46, 9, 8);
      ctx.fillStyle = '#FAF0EF';
      ctx.fillRect(lx + 11, ly + 39, 9, 7);
      ctx.fillRect(lx + 26, ly + 39, 9, 7);
      // Shorts
      ctx.fillStyle = '#4E484A';
      ctx.fillRect(lx + 11, ly + 32, 24, 7);
      // Pink hoodie
      ctx.fillStyle = hurt ? '#8DC477' : '#F3B8CA';
      ctx.fillRect(lx + 5, ly + 17, 36, 16);
      ctx.fillStyle = '#DF91AB';
      ctx.fillRect(lx + 19, ly + 20, 8, 5); // little bow
      // Head
      ctx.fillStyle = hurt ? '#8DC477' : '#F4D5D1';
      ctx.fillRect(lx + 11, ly + 2, 24, 17);
      // Hair & bangs
      ctx.fillStyle = '#382B2F';
      ctx.fillRect(lx + 9, ly, 28, 7);
      ctx.fillRect(lx + 9, ly + 4, 4, 18);
      ctx.fillRect(lx + 33, ly + 4, 4, 18);
      // Pink hair clips
      ctx.fillStyle = '#F3B8CA';
      ctx.fillRect(lx + 10, ly - 1, 6, 4);
      ctx.fillRect(lx + 30, ly - 1, 6, 4);
      // Eyes
      ctx.fillStyle = hurt ? '#1E3319' : '#3E1F2A';
      ctx.fillRect(lx + 15, ly + 10, 4, 5);
      ctx.fillRect(lx + 27, ly + 10, 4, 5);
      ctx.fillStyle = '#FFF9F8';
      ctx.fillRect(lx + 15, ly + 10, 2, 2);
      ctx.fillRect(lx + 27, ly + 10, 2, 2);
    };

    const drawItem = (it: DropItem) => {
      const ix = Math.round(it.x);
      const iy = Math.round(it.y);
      if (it.kind === 'heart') {
        ctx.fillStyle = '#F3B8CA';
        ctx.fillRect(ix - 9, iy - 6, 8, 6);
        ctx.fillRect(ix + 1, iy - 6, 8, 6);
        ctx.fillRect(ix - 10, iy - 2, 20, 6);
        ctx.fillStyle = '#DF91AB';
        ctx.fillRect(ix - 7, iy + 4, 14, 4);
        ctx.fillRect(ix - 3, iy + 8, 6, 4);
        ctx.fillStyle = '#FCE7E6';
        ctx.fillRect(ix - 6, iy - 4, 3, 3);
      } else if (it.kind === 'diamond') {
        ctx.fillStyle = '#7CE5F7';
        ctx.fillRect(ix - 8, iy - 4, 16, 8);
        ctx.fillRect(ix - 4, iy - 8, 8, 16);
        ctx.fillStyle = '#D9FAFF';
        ctx.fillRect(ix - 4, iy - 4, 5, 5);
      } else if (it.kind === 'chai') {
        ctx.fillStyle = '#FAF0EF';
        ctx.fillRect(ix - 7, iy - 4, 14, 13);
        ctx.fillStyle = '#FFE09E';
        ctx.fillRect(ix - 5, iy - 2, 10, 4);
        ctx.fillStyle = '#DF91AB';
        ctx.fillRect(ix + 7, iy - 1, 4, 7);
      } else {
        // Mini angry zombie block
        ctx.fillStyle = '#6FA35A';
        ctx.fillRect(ix - 11, iy - 11, 22, 22);
        ctx.fillStyle = '#8DC477';
        ctx.fillRect(ix - 9, iy - 9, 18, 18);
        ctx.fillStyle = '#1E3319';
        ctx.fillRect(ix - 7, iy - 3, 5, 4);
        ctx.fillRect(ix + 2, iy - 3, 5, 4);
        ctx.fillRect(ix - 5, iy + 4, 10, 3);
      }
    };

    const drawBackdrop = (t: number) => {
      const grad = ctx.createLinearGradient(0, 0, 0, CH);
      if (isSnow) {
        grad.addColorStop(0, '#14152B');
        grad.addColorStop(0.68, '#2D2545');
        grad.addColorStop(1, '#4C3B5C');
      } else {
        grad.addColorStop(0, '#4E3647');
        grad.addColorStop(0.68, '#8E5E74');
        grad.addColorStop(1, '#D7A4B5');
      }
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, CW, CH);

      // Subtle twinkling pixel stars
      ctx.fillStyle = isSnow ? '#FFF5D6' : '#FCE7E6';
      for (let i = 0; i < 18; i += 1) {
        const sx = (i * 67 + 23) % CW;
        const sy = (i * 39 + 14) % 150;
        const s = 2 + (Math.sin(t * 2 + i) > 0.4 ? 1 : 0);
        ctx.fillRect(sx, sy, s, s);
      }

      // Minecraft ground blocks row
      for (let x = 0; x < CW; x += 32) {
        ctx.fillStyle = isSnow ? '#564148' : '#6E4E43';
        ctx.fillRect(x, CH - 34, 32, 34);
        ctx.fillStyle = isSnow ? '#EBF2FA' : '#8EB374';
        ctx.fillRect(x, CH - 34, 32, 9);
        ctx.fillStyle = isSnow ? '#CBD8EA' : '#6A8F56';
        ctx.fillRect(x + 6, CH - 25, 10, 4);
        ctx.fillRect(x + 22, CH - 25, 7, 3);
      }
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const g = gameRef.current;

      drawBackdrop(now / 1000);

      if (phase === 'playing') {
        g.elapsed += dt;
        const speed = 290;
        if (g.keys.left) g.targetX -= speed * dt;
        if (g.keys.right) g.targetX += speed * dt;
        g.targetX = Math.max(PLAYER_W / 2 + 8, Math.min(CW - PLAYER_W / 2 - 8, g.targetX));
        g.px += (g.targetX - g.px) * Math.min(1, dt * 15);

        if (g.hurtFlash > 0) g.hurtFlash = Math.max(0, g.hurtFlash - dt * 2.2);

        g.spawnTimer -= dt;
        if (g.spawnTimer <= 0) {
          const difficulty = Math.min(1, g.elapsed / 45);
          const roll = Math.random();
          const kind: DropItem['kind'] =
            roll < 0.22 + difficulty * 0.14
              ? 'zombie'
              : roll < 0.42
                ? 'diamond'
                : roll < 0.62
                  ? 'chai'
                  : 'heart';
          g.items.push({
            x: 24 + Math.random() * (CW - 48),
            y: -16,
            vy: 98 + difficulty * 95 + Math.random() * 48,
            kind,
            size: 20
          });
          g.spawnTimer = Math.max(0.38, 0.92 - difficulty * 0.42);
        }

        const pTop = CH - 34 - PLAYER_H;
        const pLeft = g.px - PLAYER_W / 2 + 2;
        const pRight = g.px + PLAYER_W / 2 - 2;

        for (let i = g.items.length - 1; i >= 0; i -= 1) {
          const it = g.items[i];
          it.y += it.vy * dt;

          // Collision check with Mini
          if (it.y + 10 >= pTop + 4 && it.y - 10 <= CH - 34 && it.x + 10 >= pLeft && it.x - 10 <= pRight) {
            g.items.splice(i, 1);
            if (it.kind === 'zombie') {
              g.lives -= 1;
              g.combo = 0;
              g.hurtFlash = 1;
              g.popups.push({ x: g.px, y: pTop - 4, text: '-1 ♥', color: '#FF8BA7', life: 0.75 });
              setLives(g.lives);
              playZombieGrowl(soundOn);
              if (g.lives <= 0) {
                if (g.score > best) {
                  setBest(g.score);
                  try {
                    localStorage.setItem(HIGH_KEY, String(g.score));
                  } catch {
                    // ignore
                  }
                }
                setPhase('over');
              }
            } else {
              const pts = it.kind === 'diamond' ? 25 : it.kind === 'chai' ? 15 : 10;
              g.combo += 1;
              const gain = g.combo >= 5 ? pts * 2 : pts;
              g.score += gain;
              setScore(g.score);
              g.popups.push({
                x: it.x,
                y: it.y,
                text: g.combo >= 5 ? `+${gain} x2` : `+${gain}`,
                color: it.kind === 'diamond' ? '#7CE5F7' : '#FFE09E',
                life: 0.7
              });
              if (g.score % 100 === 0) playAchievementChime(soundOn);
              else playSoftPop(soundOn, it.kind === 'diamond' ? 760 : 580);
            }
            continue;
          }

          if (it.y > CH - 24) {
            g.items.splice(i, 1);
          }
        }
      }

      // Draw falling items
      for (const it of g.items) drawItem(it);
      // Draw Mini
      drawPixelPlayer(g.px, CH - 34 - PLAYER_H, g.hurtFlash > 0.1);

      // Floating pixel score popups
      ctx.font = 'bold 13px monospace';
      ctx.textAlign = 'center';
      for (let i = g.popups.length - 1; i >= 0; i -= 1) {
        const pop = g.popups[i];
        pop.life -= dt;
        pop.y -= 32 * dt;
        if (pop.life <= 0) {
          g.popups.splice(i, 1);
          continue;
        }
        ctx.fillStyle = '#1C141A';
        ctx.fillText(pop.text, pop.x + 1, pop.y + 1);
        ctx.fillStyle = pop.color;
        ctx.fillText(pop.text, pop.x, pop.y);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [phase, isSnow, soundOn, best]);

  const movePointer = (clientX: number) => {
    const canvas = canvasRef.current;
    if (!canvas || phase !== 'playing') return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = CW / Math.max(1, rect.width);
    gameRef.current.targetX = (clientX - rect.left) * scaleX;
  };

  return (
    <div className="game-shell">
      <div className="game-hud">
        <span className="game-stat">SCORE: <strong>{score}</strong></span>
        <span className="game-stat">BEST: <strong>{best}</strong></span>
        <span className="game-stat game-lives" aria-label={`${lives} lives left`}>
          {'♥'.repeat(Math.max(0, lives))}{'♡'.repeat(Math.max(0, 3 - lives))}
        </span>
      </div>

      <div className="game-canvas-wrap">
        <canvas
          ref={canvasRef}
          width={CW}
          height={CH}
          className="game-canvas"
          onPointerMove={(e) => movePointer(e.clientX)}
          onPointerDown={(e) => movePointer(e.clientX)}
        />

        {phase !== 'playing' && (
          <div className="game-overlay">
            <h4>{phase === 'over' ? `Game Over! Score: ${score}` : 'Heart Catch'}</h4>
            <p>
              {phase === 'over'
                ? 'Watch out for those grumpy green zombie blocks!'
                : 'Move Mini (Mouse / Touch / Arrows) to catch hearts, chai & diamonds. Dodge zombie blocks!'}
            </p>
            <button type="button" className="pixel-btn pixel-btn-primary" onClick={startGame}>
              {phase === 'over' ? <><RotateCcw size={15} aria-hidden="true" /> Play Again</> : <><Play size={15} aria-hidden="true" /> Start Game</>}
            </button>
          </div>
        )}
      </div>

      <div className="game-touch-row">
        <button
          type="button"
          className="stage-mini-btn"
          onPointerDown={() => { gameRef.current.keys.left = true; }}
          onPointerUp={() => { gameRef.current.keys.left = false; }}
          onPointerLeave={() => { gameRef.current.keys.left = false; }}
        >
          ← Left
        </button>
        <span className="game-tip">Keys: ← / → or A / D · Touch / Mouse</span>
        <button
          type="button"
          className="stage-mini-btn"
          onPointerDown={() => { gameRef.current.keys.right = true; }}
          onPointerUp={() => { gameRef.current.keys.right = false; }}
          onPointerLeave={() => { gameRef.current.keys.right = false; }}
        >
          Right →
        </button>
      </div>
    </div>
  );
}
