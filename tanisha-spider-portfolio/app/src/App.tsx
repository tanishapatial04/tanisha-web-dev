import React, { useEffect, useRef, useState, useCallback } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { Heart, RefreshCw, Shirt } from 'lucide-react';
import Navbar from './components/navigation/Navbar';
import HeroSection from './components/hero/HeroSection';
import AboutSection from './components/about/AboutSection';
import SkillsInventory from './components/skills/SkillsInventory';
import ExperienceSection from './components/experience/ExperienceSection';
import ProjectsSection from './components/projects/ProjectsSection';
import ServicesSection from './components/services/ServicesSection';
import ContactSection from './components/contact/ContactSection';
import Footer from './components/layout/Footer';
import LoadingScreen from './components/ui/LoadingScreen';
import DressPicker from './components/ui/DressPicker';
import { getOutfit, type OutfitId } from './data/outfits';
import { useActiveSection } from './hooks/useActiveSection';
import { useReducedMotion } from './hooks/useReducedMotion';
import { usePointerNormalized } from './hooks/usePointerNormalized';
import {
  HERO_DIALOGUES,
  IDLE_DIALOGUES,
  SECTION_DIALOGUES,
  ANGRY_CLICK_MESSAGES,
  ZOMBIE_DIALOGUES,
  CURED_MESSAGE
} from './data/dialogues';
import {
  playSoftPop,
  playAchievementChime,
  playZombieGrowl,
  startAmbientMusic,
  stopAmbientMusic
} from './utils/sound';
import type { WorldTheme } from './three/textures/worldTextures';

const LazyWorldSceneCanvas = React.lazy(() => import('./three/WorldSceneCanvas'));
const LazyArcadeModal = React.lazy(() => import('./components/games/ArcadeModal'));

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const activeSection = useActiveSection();
  const [lowMotion, setLowMotion] = useReducedMotion();
  const pointerRef = usePointerNormalized();

  const [soundOn, setSoundOn] = useState(false);
  const [worldTheme, setWorldTheme] = useState<WorldTheme>('newyear');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [inventoryModalOpen, setInventoryModalOpen] = useState(false);
  const [arcadeOpen, setArcadeOpen] = useState(false);
  const [wardrobeOpen, setWardrobeOpen] = useState(false);
  const [outfit, setOutfit] = useState<OutfitId>(() => {
    try {
      const saved = localStorage.getItem('tanisha_exe_outfit') as OutfitId | null;
      return saved || 'blush';
    } catch {
      return 'blush';
    }
  });
  const [waveTrigger, setWaveTrigger] = useState(0);
  const [spinTrigger, setSpinTrigger] = useState(0);
  const clickCountRef = useRef(0);
  const zombieClickRef = useRef(0);
  const zombieTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const secretPauseRef = useRef(0);
  const [isAngry, setIsAngry] = useState(false);
  const [isZombie, setIsZombie] = useState(false);
  const [bubbleText, setBubbleText] = useState('Happy New Year 2027! Say hi to Snowy ♡');

  const [loadProgress, setLoadProgress] = useState(14);
  const [loaded, setLoaded] = useState(false);
  const sceneReadyRef = useRef(false);
  const minTimePassedRef = useRef(false);
  const xpFillRef = useRef<HTMLDivElement>(null);

  const tryFinishLoading = useCallback(() => {
    if (sceneReadyRef.current && minTimePassedRef.current) {
      setLoadProgress(100);
      setTimeout(() => setLoaded(true), 160);
    }
  }, []);

  const handleSceneReady = useCallback(() => {
    sceneReadyRef.current = true;
    setLoadProgress((p) => Math.max(p, 84));
    tryFinishLoading();
  }, [tryFinishLoading]);

  useEffect(() => {
    const t1 = setTimeout(() => setLoadProgress((p) => Math.max(p, 38)), 280);
    const t2 = setTimeout(() => setLoadProgress((p) => Math.max(p, 66)), 780);
    const t3 = setTimeout(() => setLoadProgress((p) => Math.max(p, 92)), 1400);
    // Keep pure-black Mini-on-laptop loader visible briefly so visitors actually see it
    const minTimer = setTimeout(() => {
      minTimePassedRef.current = true;
      tryFinishLoading();
    }, lowMotion ? 650 : 2050);
    const safety = setTimeout(() => {
      sceneReadyRef.current = true;
      minTimePassedRef.current = true;
      setLoadProgress(100);
      setLoaded(true);
    }, 3200);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(minTimer);
      clearTimeout(safety);
    };
  }, [lowMotion, tryFinishLoading]);

  useEffect(() => {
    console.log(
      '%c TANISHA.EXE %c Hey dev friend! Scroll to walk through my world, press "E" for inventory, or click Mini 4 times for a surprise ♡ ',
      'background:#F3B8CA;color:#30282D;font-weight:bold;padding:4px 8px;border-radius:3px;',
      'background:#30282D;color:#FCE7E6;padding:4px 8px;'
    );
  }, []);

  useEffect(() => {
    if (!loaded) {
      document.documentElement.style.overflow = 'hidden';
      document.body.style.overflow = 'hidden';
    } else {
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
    }
    return () => {
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
    };
  }, [loaded]);

  useEffect(() => {
    if (soundOn) {
      startAmbientMusic();
    } else {
      stopAmbientMusic();
    }
    return () => stopAmbientMusic();
  }, [soundOn]);

  useEffect(() => {
    document.body.classList.toggle('low-motion', lowMotion);
  }, [lowMotion]);

  useEffect(() => {
    document.body.dataset.theme = worldTheme;
    if (activeSection === 'home' && Date.now() >= secretPauseRef.current) {
      setBubbleText(
        worldTheme === 'newyear'
          ? 'Happy New Year 2027! Say hi to Snowy ♡'
          : HERO_DIALOGUES[0]
      );
    }
  }, [worldTheme, activeSection]);

  // Lenis smooth scroll + GSAP ScrollTrigger sync
  useEffect(() => {
    if (lowMotion) return undefined;

    const lenis = new Lenis({
      duration: 1.05,
      smoothWheel: true,
      wheelMultiplier: 0.95
    });

    lenis.on('scroll', ScrollTrigger.update);

    const rafFn = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(rafFn);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(rafFn);
      lenis.destroy();
    };
  }, [lowMotion]);

  // Subtle scroll reveals + top XP progress bar
  useEffect(() => {
    const ctx = gsap.context(() => {
      if (xpFillRef.current) {
        gsap.to(xpFillRef.current, {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: document.body,
            start: 'top top',
            end: 'bottom bottom',
            scrub: true
          }
        });
      }

      if (!lowMotion) {
        gsap.utils.toArray<HTMLElement>('.reveal-up').forEach((el) => {
          gsap.fromTo(
            el,
            { y: 24, opacity: 0.01 },
            {
              y: 0,
              opacity: 1,
              duration: 0.65,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: el,
                start: 'top 90%',
                once: true
              }
            }
          );
        });
      }
    });

    return () => ctx.revert();
  }, [lowMotion]);

  // Sync character dialogue per active biome/section
  useEffect(() => {
    const line = SECTION_DIALOGUES[activeSection];
    if (line && Date.now() >= secretPauseRef.current) setBubbleText(line);
  }, [activeSection]);

  // Controlled Hero dialogue rotation
  useEffect(() => {
    if (activeSection !== 'home' || lowMotion) return undefined;
    let idx = 0;
    const interval = setInterval(() => {
      if (Date.now() < secretPauseRef.current) return;
      idx = (idx + 1) % HERO_DIALOGUES.length;
      setBubbleText(HERO_DIALOGUES[idx]);
    }, 5200);
    return () => clearInterval(interval);
  }, [activeSection, lowMotion]);

  // Inactivity dialogue
  useEffect(() => {
    if (lowMotion) return undefined;
    let idleTimer: ReturnType<typeof setTimeout>;
    const reset = () => {
      clearTimeout(idleTimer);
      idleTimer = setTimeout(() => {
        const line = IDLE_DIALOGUES[Math.floor(Math.random() * IDLE_DIALOGUES.length)];
        setBubbleText(line);
      }, 22000);
    };
    reset();
    window.addEventListener('pointermove', reset, { passive: true });
    window.addEventListener('keydown', reset);
    return () => {
      clearTimeout(idleTimer);
      window.removeEventListener('pointermove', reset);
      window.removeEventListener('keydown', reset);
    };
  }, [lowMotion]);

  // "Press E" quick inventory shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);
      if (isInput) return;

      if (e.key === 'e' || e.key === 'E') {
        setInventoryModalOpen((open) => !open);
        playSoftPop(soundOn, 580);
      } else if (e.key === 'Escape') {
        setInventoryModalOpen(false);
        setArcadeOpen(false);
        setWardrobeOpen(false);
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [soundOn]);

  const handleCureZombie = useCallback(() => {
    if (zombieTimerRef.current) {
      clearTimeout(zombieTimerRef.current);
      zombieTimerRef.current = null;
    }
    setIsZombie(false);
    setIsAngry(false);
    clickCountRef.current = 0;
    secretPauseRef.current = Date.now() + 4500;
    setBubbleText(CURED_MESSAGE);
    playSoftPop(soundOn, 740);
  }, [soundOn]);

  useEffect(() => {
    return () => {
      if (zombieTimerRef.current) clearTimeout(zombieTimerRef.current);
    };
  }, []);

  const handleCharacterClick = useCallback(() => {
    secretPauseRef.current = Date.now() + 10500;

    // Clicking while Zombie plays funny zombie dialogue & spawns green sparkles
    if (isZombie) {
      const idx = zombieClickRef.current % ZOMBIE_DIALOGUES.length;
      zombieClickRef.current += 1;
      setBubbleText(ZOMBIE_DIALOGUES[idx]);
      playZombieGrowl(soundOn);
      return;
    }

    const next = clickCountRef.current + 1;
    clickCountRef.current = next;

    if (next > 3) {
      // More than 3 clicks -> ANGRY ZOMBIE MODE for 10 seconds!
      clickCountRef.current = 0;
      zombieClickRef.current = 1;
      setIsAngry(true);
      setIsZombie(true);
      setBubbleText(ZOMBIE_DIALOGUES[0]);
      playZombieGrowl(soundOn);
      if (zombieTimerRef.current) clearTimeout(zombieTimerRef.current);
      zombieTimerRef.current = setTimeout(() => {
        setIsZombie(false);
        setIsAngry(false);
        setBubbleText(CURED_MESSAGE);
        zombieTimerRef.current = null;
      }, 10000);
    } else if (next === 3) {
      // Click 3 warning: furrowed angry eyebrows & grumpy shake!
      setIsAngry(true);
      setBubbleText(ANGRY_CLICK_MESSAGES[2]);
      playSoftPop(soundOn, 360);
    } else {
      setIsAngry(false);
      setBubbleText(ANGRY_CLICK_MESSAGES[next - 1]);
      playSoftPop(soundOn, 500 + next * 55);
    }
  }, [isZombie, soundOn]);

  const handleSelectOutfit = useCallback((id: OutfitId) => {
    setOutfit(id);
    try {
      localStorage.setItem('tanisha_exe_outfit', id);
    } catch {
      // ignore
    }
    secretPauseRef.current = Date.now() + 4500;
    setBubbleText(getOutfit(id).bubble);
    playSoftPop(soundOn, 680);
  }, [soundOn]);

  const handleReplayWave = useCallback(() => {
    setWaveTrigger((w) => w + 1);
    setBubbleText('Hey! You found me ♡');
    playSoftPop(soundOn, 620);
  }, [soundOn]);

  const handleReplaySpin = useCallback(() => {
    setSpinTrigger((s) => s + 1);
    setBubbleText('Ta-da! Check out my hoodie bow ♡');
    playSoftPop(soundOn, 700);
  }, [soundOn]);

  return (
    <>
      <LoadingScreen progress={loadProgress} done={loaded} onSkip={() => setLoaded(true)} />
      <div className="xp-progress-bar" aria-hidden="true">
        <div ref={xpFillRef} className="xp-progress-fill" />
      </div>

      {/* Fixed full-viewport 3D Minecraft world behind content */}
      <React.Suspense fallback={<div className="world-canvas-static-fallback" aria-hidden="true" />}>
        <LazyWorldSceneCanvas
          pointerRef={pointerRef}
          activeSection={activeSection}
          lowMotion={lowMotion}
          waveTrigger={waveTrigger}
          spinTrigger={spinTrigger}
          theme={worldTheme}
          isAngry={isAngry}
          isZombie={isZombie}
          outfit={outfit}
          onCharacterClick={handleCharacterClick}
          onReady={handleSceneReady}
        />
      </React.Suspense>

      <Navbar
        activeSection={activeSection}
        soundOn={soundOn}
        onToggleSound={() => setSoundOn((s) => !s)}
        lowMotion={lowMotion}
        onToggleMotion={() => setLowMotion(!lowMotion)}
        worldTheme={worldTheme}
        onToggleTheme={() => {
          setWorldTheme((t) => (t === 'newyear' ? 'cherry' : 'newyear'));
          playSoftPop(soundOn, 660);
        }}
        onOpenArcade={() => {
          setArcadeOpen(true);
          playSoftPop(soundOn, 600);
        }}
        mobileOpen={mobileOpen}
        onToggleMobile={() => setMobileOpen((o) => !o)}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <main className="world-foreground">
        <HeroSection
          bubbleText={bubbleText}
          worldTheme={worldTheme}
          isZombie={isZombie}
          onReplayWave={handleReplayWave}
          onReplaySpin={handleReplaySpin}
          onCureZombie={handleCureZombie}
          onOpenArcade={() => {
            setArcadeOpen(true);
            playSoftPop(soundOn, 600);
          }}
          onToggleWardrobe={() => {
            setWardrobeOpen((open) => !open);
            playSoftPop(soundOn, 640);
          }}
        />
        <div className="world-lane world-lane-right">
          <AboutSection />
        </div>
        <div className="world-lane world-lane-left">
          <SkillsInventory
            modalOpen={inventoryModalOpen}
            onCloseModal={() => setInventoryModalOpen(false)}
            onSelectSound={() => playSoftPop(soundOn, 480)}
          />
        </div>
        <div className="world-lane world-lane-right">
          <ExperienceSection />
        </div>
        <div className="world-lane world-lane-left">
          <ProjectsSection />
        </div>
        <div className="world-lane world-lane-right">
          <ServicesSection />
        </div>
        <div className="world-lane world-lane-left">
          <ContactSection />
        </div>
      </main>

      <Footer onSecretFound={() => playAchievementChime(soundOn)} />

      {arcadeOpen && (
        <React.Suspense fallback={null}>
          <LazyArcadeModal
            soundOn={soundOn}
            theme={worldTheme}
            onClose={() => setArcadeOpen(false)}
          />
        </React.Suspense>
      )}

      {wardrobeOpen && (
        <DressPicker
          selected={outfit}
          onSelect={handleSelectOutfit}
          onClose={() => setWardrobeOpen(false)}
        />
      )}

      {/* Subtle corner dialogue + spin/dress dock following Mini's side (never overlaps cards!) */}
      {activeSection !== 'home' && (
        <div
          className={`mascot-mini-dock ${
            ['about', 'experience', 'services'].includes(activeSection) ? 'is-left' : 'is-right'
          }`}
          aria-label="Mascot status"
        >
          <div className={`mascot-mini-bubble ${isZombie ? 'is-zombie' : ''}`} role="status">
            {bubbleText}
          </div>
          <button
            type="button"
            className="mascot-mini-btn"
            onClick={() => {
              setWardrobeOpen((open) => !open);
              playSoftPop(soundOn, 640);
            }}
            aria-label="Change Mini's dress"
            title="Change Mini's dress!"
          >
            <Shirt size={17} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="mascot-mini-btn mascot-spin-btn"
            onClick={handleReplaySpin}
            aria-label="Make Mini spin 360 degrees"
            title="Spin Mini!"
          >
            <RefreshCw size={18} aria-hidden="true" />
          </button>
          <a
            href="#home"
            className="mascot-mini-btn"
            aria-label="Scroll back up to Hero"
            title="Back to top"
          >
            <Heart size={18} fill="#F3B8CA" color="#F3B8CA" aria-hidden="true" />
          </a>
        </div>
      )}
    </>
  );
}
