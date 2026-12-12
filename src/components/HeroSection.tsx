import { ArrowDown, ArrowRight, Check, FileArchive, ShieldCheck } from 'lucide-react';
import { motion } from 'motion/react';

interface HeroSectionProps {
  onBuildClick: () => void;
  onLoadSampleAndScroll: () => void;
}

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function HeroSection({ onBuildClick, onLoadSampleAndScroll }: HeroSectionProps) {
  return (
    <section id="top" className="border-b border-slate-800/80 bg-[#090d16]">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-20">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.42, ease: EASE_OUT_EXPO }}
            className="lg:col-span-7 flex flex-col justify-center"
          >
            <p className="text-xs font-medium tracking-wide text-indigo-400 mb-3">
              5-Friction AI Product Factory · Client-Side Builder &amp; Exporter
            </p>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.85rem] font-bold tracking-tight text-slate-50 leading-[1.12] [text-wrap:balance]">
              Turn Your Business Blueprint Into a Ready-to-Deploy AI Enquiry Tool in 60 Seconds
            </h1>
            <p className="mt-5 max-w-2xl text-base sm:text-lg text-slate-300 leading-relaxed">
              Configure your pricing facts, lead routing, and DPDP privacy guardrails in a 5-step blueprint. Run an automated 5-point bug and friction scan, test the live widget, and download a clean <span className="font-mono text-sm text-indigo-300">.zip</span> package ready for Vercel or Netlify.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <motion.button
                type="button"
                onClick={onBuildClick}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                transition={{ duration: 0.16, ease: EASE_OUT_EXPO }}
                className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-500 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400 cursor-pointer"
              >
                <span>Build Your AI Tool</span>
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </motion.button>

              <motion.button
                type="button"
                onClick={onLoadSampleAndScroll}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                transition={{ duration: 0.16, ease: EASE_OUT_EXPO }}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900/70 px-5 py-3 text-sm font-semibold text-slate-200 hover:border-slate-500 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Load Sample &amp; Preview</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </motion.button>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-400">
              <span>Zero backend lock-in</span>
              <span aria-hidden="true">·</span>
              <span>Strict grounded answers</span>
              <span aria-hidden="true">·</span>
              <span>DPDP consent gate included</span>
              <span aria-hidden="true">·</span>
              <span>6-file GitHub &amp; Vercel bundle</span>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.48, delay: 0.08, ease: EASE_OUT_EXPO }}
            className="lg:col-span-5 flex flex-col justify-between rounded-xl border border-slate-800 bg-[#0f1626] p-6"
          >
            <div>
              <div className="flex items-center justify-between border-b border-slate-800 pb-3.5">
                <span className="font-display text-sm font-semibold text-slate-100">
                  Factory Output Manifest
                </span>
                <span className="font-mono text-xs text-slate-400 tabular-nums">
                  6 files · ~20 KB
                </span>
              </div>

              <ul className="mt-4 divide-y divide-slate-800/80 text-sm">
                <li className="flex items-start justify-between gap-3 py-3 transition-transform duration-150 hover:translate-x-0.5">
                  <div>
                    <p className="font-mono text-xs font-medium text-indigo-300">index.html</p>
                    <p className="mt-0.5 text-xs text-slate-400">
                      Standalone responsive enquiry chat, lead form, plugins &amp; DPDP gate
                    </p>
                  </div>
                  <Check className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
                </li>
                <li className="flex items-start justify-between gap-3 py-3 transition-transform duration-150 hover:translate-x-0.5">
                  <div>
                    <p className="font-mono text-xs font-medium text-indigo-300">config.json</p>
                    <p className="mt-0.5 text-xs text-slate-400">
                      Structured FAQ pack, plugin flags, spend cap &amp; routing settings
                    </p>
                  </div>
                  <Check className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
                </li>
                <li className="flex items-start justify-between gap-3 py-3 transition-transform duration-150 hover:translate-x-0.5">
                  <div>
                    <p className="font-mono text-xs font-medium text-indigo-300">api/chat.js &amp; vercel.json</p>
                    <p className="mt-0.5 text-xs text-slate-400">
                      Serverless Gemini handler, Sheets formatter &amp; zero-config Vercel routing
                    </p>
                  </div>
                  <Check className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
                </li>
                <li className="flex items-start justify-between gap-3 py-3 transition-transform duration-150 hover:translate-x-0.5">
                  <div>
                    <p className="font-mono text-xs font-medium text-indigo-300">.env.example &amp; README.md</p>
                    <p className="mt-0.5 text-xs text-slate-400">
                      GitHub + Vercel deploy guide &amp; server-side API key template
                    </p>
                  </div>
                  <Check className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
                </li>
              </ul>
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-slate-800 pt-4 text-xs text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                <span>Keys stay in server .env</span>
              </span>
              <span className="inline-flex items-center gap-1.5 font-mono text-slate-400">
                <FileArchive className="h-3.5 w-3.5" aria-hidden="true" />
                <span>.zip export</span>
              </span>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
