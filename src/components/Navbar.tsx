import { useEffect, useState } from 'react';

interface NavbarProps {
  onStartBuilder: () => void;
}

const LOGO_COLORS = [
  '#6366f1', // Indigo
  '#10b981', // Emerald
  '#0ea5e9', // Sky Blue
  '#f59e0b', // Amber
];

const THREE_MINUTES_MS = 3 * 60 * 1000;

export function Navbar({ onStartBuilder }: NavbarProps) {
  const [colorIndex, setColorIndex] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setColorIndex((prev) => (prev + 1) % LOGO_COLORS.length);
    }, THREE_MINUTES_MS);

    return () => window.clearInterval(timer);
  }, []);

  const activeLogoColor = LOGO_COLORS[colorIndex];

  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#090d16]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
        <a
          href="#top"
          className="group inline-flex items-center gap-2.5 font-display text-lg font-bold tracking-tight text-slate-50 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-indigo-500"
        >
          <svg
            width="28"
            height="28"
            viewBox="0 0 28 28"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            className="shrink-0 transition-transform duration-200 group-hover:scale-105"
          >
            <rect
              x="1.5"
              y="1.5"
              width="25"
              height="25"
              rx="6.5"
              fill="#0f172a"
              stroke={activeLogoColor}
              strokeWidth="1.75"
              style={{ transition: 'stroke 600ms ease' }}
            />
            <path
              d="M8.5 9.5H19.5M8.5 14H16M8.5 18.5V9.5"
              stroke={activeLogoColor}
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ transition: 'stroke 600ms ease' }}
            />
            <path
              d="M17.5 16.5L20 19L17.5 21.5"
              stroke="#f8fafc"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span>FrictionForge</span>
        </a>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-300" aria-label="Primary">
          <a
            href="#frictions"
            className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Frictions
          </a>
          <a
            href="#builder"
            className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Blueprint
          </a>
          <a
            href="#preview"
            className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Preview
          </a>
          <a
            href="#scanner"
            className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Scanner
          </a>
          <a
            href="#about"
            className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            About
          </a>
          <a
            href="#complaint"
            className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Report Issue
          </a>
        </nav>

        <div className="shrink-0">
          <button
            type="button"
            onClick={onStartBuilder}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-indigo-500 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400 cursor-pointer"
          >
            Build Your AI Tool
          </button>
        </div>
      </div>
    </header>
  );
}
