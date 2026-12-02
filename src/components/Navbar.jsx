import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { CHAPTERS } from '../data/storyData';

export function Navbar({ activeChapter, onNavigate }) {
  const current = CHAPTERS[activeChapter] || CHAPTERS[0];

  return (
    <>
      <header className="top-nav">
        <button
          type="button"
          className="brand-lockup"
          onClick={() => onNavigate('chapter-01')}
          aria-label="Otto Labs Home"
        >
          <span className="brand-seal" aria-hidden="true" />
          <span>OTTO LABS®</span>
        </button>

        <div className="nav-telemetry">
          <span className="telemetry-pill polarity-badge" aria-hidden="true">
            <span className="polarity-dot" />
            <span>{current.polarity}</span>
          </span>

          <span className="telemetry-pill" aria-live="polite">
            {current.num} / 06 — {current.short}
          </span>

          <button
            type="button"
            className="nav-cta-pill"
            onClick={() => onNavigate(activeChapter === 5 ? 'chapter-01' : 'chapter-06')}
          >
            <span>{activeChapter === 5 ? 'Replay' : 'Commission'}</span>
            <ArrowUpRight size={14} strokeWidth={2} />
          </button>
        </div>
      </header>

      <nav className="chapter-rail" aria-label="Story Chapters">
        {CHAPTERS.map((ch, idx) => (
          <button
            key={ch.id}
            type="button"
            className={`rail-item ${activeChapter === idx ? 'is-active' : ''}`}
            onClick={() => onNavigate(ch.id)}
            aria-label={`Jump to Chapter ${ch.num}: ${ch.label}`}
          >
            <span className="rail-label">
              {ch.num} · {ch.label}
            </span>
            <span className="rail-pip" />
          </button>
        ))}
      </nav>

      {activeChapter === 0 && (
        <div className="drag-hint" aria-hidden="true">
          <span className="drag-hint-ring" />
          <span>Drag background to orbit sculpture</span>
        </div>
      )}
    </>
  );
}
