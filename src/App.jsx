import React, { useCallback, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import { KineticSculptureScene } from './scene/KineticSculptureScene';
import { Navbar } from './components/Navbar';
import {
  AboutUsChapter,
  ContactChapter,
  HeroChapter,
  HowWeDoItChapter,
  WhyUsChapter,
  WhyWebsiteChapter,
} from './components/Chapters';
import { CHAPTERS } from './data/storyData';

export default function App() {
  const canvasHostRef = useRef(null);
  const sceneRef = useRef(null);
  const lenisRef = useRef(null);

  const [activeChapter, setActiveChapter] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeProcessStep, setActiveProcessStep] = useState(0);

  // Sync body polarity class: Daylight Alabaster (Ch 01-02) -> Obsidian Gold (Ch 03-06)
  useEffect(() => {
    const isObsidian = activeChapter >= 2;
    document.body.classList.toggle('theme-obsidian', isObsidian);
    return () => {
      document.body.classList.remove('theme-obsidian');
    };
  }, [activeChapter]);

  // Initialize Three.js Kinetic Aperture WebGL Stage
  useEffect(() => {
    if (!canvasHostRef.current) return;
    const scene = new KineticSculptureScene(canvasHostRef.current);
    sceneRef.current = scene;

    return () => {
      scene.dispose();
      sceneRef.current = null;
    };
  }, []);

  // Initialize Lenis Smooth Scroll & sync scroll progress
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const lenis = new Lenis({
      duration: prefersReduced ? 0.01 : 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: !prefersReduced,
    });
    lenisRef.current = lenis;

    const updateScroll = () => {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const progress = Math.max(0, Math.min(1, window.scrollY / maxScroll));
      setScrollProgress(progress);
      if (sceneRef.current) {
        sceneRef.current.setScrollProgress(progress);
      }

      const viewportMid = window.scrollY + window.innerHeight * 0.45;
      let currentIdx = 0;
      CHAPTERS.forEach((ch, idx) => {
        const el = document.getElementById(ch.id);
        if (el && el.offsetTop <= viewportMid) {
          currentIdx = idx;
        }
      });
      setActiveChapter(currentIdx);
    };

    lenis.on('scroll', updateScroll);
    window.addEventListener('scroll', updateScroll, { passive: true });
    updateScroll();

    let rafId;
    const raf = (time) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', updateScroll);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Sync Ch 05 active blueprint step to 3D instanced blade formation
  useEffect(() => {
    if (sceneRef.current) {
      sceneRef.current.setActiveProcessStep(activeProcessStep);
    }
  }, [activeProcessStep]);

  const scrollToChapter = useCallback((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(el, { offset: 0 });
    } else {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  return (
    <>
      <div ref={canvasHostRef} className="webgl-stage" aria-hidden="true" />
      <div className="atelier-grid-overlay" aria-hidden="true" />

      <Navbar activeChapter={activeChapter} onNavigate={scrollToChapter} />

      <main className="story-main">
        <HeroChapter
          onDiscover={() => scrollToChapter('chapter-02')}
          onSkipToContact={() => scrollToChapter('chapter-06')}
        />
        <WhyWebsiteChapter />
        <WhyUsChapter />
        <AboutUsChapter />
        <HowWeDoItChapter
          activeStep={activeProcessStep}
          onSelectStep={setActiveProcessStep}
        />
        <ContactChapter />
      </main>

      <footer className="story-footer">
        <span>OTTO LABS® — OPTICAL KINETIC ATELIER</span>
        <span>REACT · DICHROIC WEBGL · ANIME.JS V4</span>
      </footer>

      <div
        className="global-progress-bar"
        style={{ transform: `scaleX(${scrollProgress})`, width: '100%' }}
        aria-hidden="true"
      />
    </>
  );
}
