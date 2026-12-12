import { ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';
import { FRICTION_SOLUTIONS } from '../data/frictionsAndSamples';

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function FrictionGrid() {
  return (
    <section id="frictions" className="border-b border-slate-800/80 bg-[#0b101b]">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-16">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-indigo-400 mb-2">
            Architecture Mapping
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-50 [text-wrap:balance]">
            5 Common AI Business Frictions Solved Before Deployment
          </h2>
          <p className="mt-2.5 text-sm sm:text-base text-slate-300">
            Every exported widget hardwires five operational safeguards so small teams avoid cost overruns, inaccurate pricing claims, and compliance gaps.
          </p>
        </div>

        <div className="mt-8 overflow-hidden rounded-xl border border-slate-800 bg-[#0f1626] divide-y divide-slate-800">
          <div className="hidden md:grid md:grid-cols-12 gap-6 bg-slate-900/70 px-6 py-3 text-xs font-semibold text-slate-400">
            <div className="md:col-span-1">No.</div>
            <div className="md:col-span-5">Business Friction</div>
            <div className="md:col-span-6">Built-In FrictionForge Solution</div>
          </div>

          {FRICTION_SOLUTIONS.map((item, idx) => (
            <motion.div
              key={item.number}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.3, delay: idx * 0.04, ease: EASE_OUT_EXPO }}
              className="group grid grid-cols-1 gap-4 px-5 py-5 sm:px-6 md:grid-cols-12 md:items-start md:gap-6 hover:bg-slate-900/40 transition-colors"
            >
              <div className="md:col-span-1 font-mono text-sm font-semibold text-indigo-400 tabular-nums">
                {item.number}.
              </div>

              <div className="md:col-span-5">
                <h3 className="font-display text-base font-semibold text-slate-100">
                  {item.frictionTitle}
                </h3>
                <p className="mt-1 text-sm text-slate-400 leading-relaxed">
                  {item.frictionDetail}
                </p>
              </div>

              <div className="md:col-span-6">
                <div className="flex items-start gap-2.5">
                  <ArrowRight
                    className="h-4 w-4 text-emerald-400 shrink-0 mt-1 hidden sm:block transition-transform duration-200 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                  <div>
                    <h4 className="font-display text-base font-semibold text-emerald-300">
                      {item.solutionTitle}
                    </h4>
                    <p className="mt-1 text-sm text-slate-300 leading-relaxed">
                      {item.solutionDetail}
                    </p>
                    <p className="mt-2 font-mono text-xs text-slate-400">
                      {item.builtInControl}
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
