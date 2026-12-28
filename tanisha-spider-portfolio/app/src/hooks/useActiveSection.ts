import { useState, useEffect } from 'react';

const ORDERED_SECTIONS = [
  'home',
  'about',
  'skills',
  'experience',
  'projects',
  'services',
  'contact'
];

export function useActiveSection(): string {
  const [active, setActive] = useState('home');

  useEffect(() => {
    const onScroll = () => {
      const marker = window.scrollY + window.innerHeight * 0.38;
      let current = 'home';
      for (let i = 0; i < ORDERED_SECTIONS.length; i += 1) {
        const id = ORDERED_SECTIONS[i];
        const el = document.getElementById(id);
        if (el) {
          const top = el.getBoundingClientRect().top + window.scrollY;
          if (top <= marker) {
            current = id;
          }
        }
      }
      setActive(current);
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return active;
}
