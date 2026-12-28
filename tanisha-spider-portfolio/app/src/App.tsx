import React, { useEffect, useRef, useState, useCallback } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { Heart, RefreshCw } from 'lucide-react';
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
import { useActiveSection } from './hooks/useActiveSection';
import { useReducedMotion } from './hooks/useReducedMotion';
import { usePointerNormalized } from './hooks/usePointerNormalized';
import {
  HERO_DIALOGUES,
  IDLE_DIALOGUES,
  SECTION_DIALOGUES,
  SECRET_CLICK_MESSAGE
} from './data/dialogues';
import { playSoftPop, playAchievementChime } from './utils/sound';

const LazyWorldSceneCanvas = React.lazy(() => import('./three/WorldSceneCanvas'));

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const activeSection = useActiveSection();
  const [lowMotion, setLowMotion] = useReducedMotion();
  const pointerRef = usePointerNormalized();

  const [soundOn, setSoundOn] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [inventoryModalOpen, setInventoryModalOpen] = useState(false);
  const [waveTrigger, setWaveTrigger] = useState(0);
  const [spinTrigger, setSpinTrigger] = useState(0);
  const clickCountRef = useRef(0);
  const secretPauseRef = useRef(0);
  const [bubbleText, setBubbleText] = useState(HERO_DIALOGUES[0]);

  const [loadProgress, setLoadProgress] = useState(28);
  const [loaded, setLoaded] = useState(false);
  const xpFillRef = useRef<HTMLDivElement>(null);

  const handleSceneReady = useCallback(() => {
    setLoadProgress(100);
    setTimeout(() => setLoaded(true), 120);
  }, []);

  useEffect(() => {
    const t1 = setTimeout(() => setLoadProgress((p) => Math.max(p, 68)), 140);
    const t2 = setTimeout(() => setLoadProgress((p) => Math.max(p, 92)), 420);
    const safety = setTimeout(() => {
      setLoadProgress(100);
      setLoaded(true);
    }, 1250);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(safety);
    };
  }, []);

  useEffect(() => {
    console.log(
      '%c TANISHA.EXE %c Hey dev friend! Scroll to walk through my cherry-blossom world, press "E" for inventory, or click Pinkie 5 times ♡ ',
      'background:#F3B8CA;color:#30282D;font-weight:bold;padding:4px 8px;border-radius:3px;',
      'background:#30282D;color:#FCE7E6;padding:4px 8px;'
    );
  }, []);

  useEffect(() => {
    document.body.classList.toggle('low-motion', lowMotion);
  }, [lowMotion]);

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
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [soundOn]);

  const handleCharacterClick = useCallback(() => {
    const next = clickCountRef.current + 1;
    secretPauseRef.current = Date.now() + 6500;
    if (next >= 5) {
      clickCountRef.current = 0;
      setBubbleText(SECRET_CLICK_MESSAGE);
      playAchievementChime(soundOn);
    } else {
      clickCountRef.current = next;
      const line = HERO_DIALOGUES[next % HERO_DIALOGUES.length];
      setBubbleText(line);
      playSoftPop(soundOn, 500 + next * 55);
    }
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

      {/* Fixed full-viewport 3D Minecraft cherry-blossom world behind content */}
      <React.Suspense fallback={<div className="world-canvas-static-fallback" aria-hidden="true" />}>
        <LazyWorldSceneCanvas
          pointerRef={pointerRef}
          activeSection={activeSection}
          lowMotion={lowMotion}
          waveTrigger={waveTrigger}
          spinTrigger={spinTrigger}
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
        mobileOpen={mobileOpen}
        onToggleMobile={() => setMobileOpen((o) => !o)}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <main className="world-foreground">
        <HeroSection
          bubbleText={bubbleText}
          onReplayWave={handleReplayWave}
          onReplaySpin={handleReplaySpin}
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

      {/* Subtle corner dialogue + spin dock following Pinkie's side (never overlaps cards!) */}
      {activeSection !== 'home' && (
        <div
          className={`mascot-mini-dock ${
            ['about', 'experience', 'services'].includes(activeSection) ? 'is-left' : 'is-right'
          }`}
          aria-label="Mascot status"
        >
          <div className="mascot-mini-bubble" role="status">
            {bubbleText}
          </div>
          <button
            type="button"
            className="mascot-mini-btn mascot-spin-btn"
            onClick={handleReplaySpin}
            aria-label="Make Pinkie spin 360 degrees"
            title="Spin Pinkie!"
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
