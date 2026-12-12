import { useEffect, useRef, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { BlueprintForm } from './components/BlueprintForm';
import { FrictionGrid } from './components/FrictionGrid';
import { FrictionScanner } from './components/FrictionScanner';
import { HeroSection } from './components/HeroSection';
import { AboutSection } from './components/AboutSection';
import { ComplaintSection } from './components/ComplaintSection';
import { LivePreviewWidget } from './components/LivePreviewWidget';
import { Navbar } from './components/Navbar';
import { INITIAL_BLUEPRINT, SAMPLE_BLUEPRINTS } from './data/frictionsAndSamples';
import type { BlueprintConfig } from './types/blueprint';
import { sanitizeBlueprintConfig } from './utils/scanner';

const STORAGE_KEY = 'frictionforge_blueprint_v1';

function loadStoredBlueprint(): BlueprintConfig {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (!saved) return INITIAL_BLUEPRINT;
    return sanitizeBlueprintConfig(JSON.parse(saved));
  } catch {
    return INITIAL_BLUEPRINT;
  }
}

export default function App() {
  const [config, setConfig] = useState<BlueprintConfig>(() => loadStoredBlueprint());
  const [activeStep, setActiveStep] = useState<number>(1);
  const [resetVersion, setResetVersion] = useState<number>(0);
  const builderRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    } catch {
      // Ignore storage quota or private browsing errors
    }
  }, [config]);

  const scrollToBuilder = () => {
    builderRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleLoadSampleData = () => {
    setConfig((prev) => {
      const sample = SAMPLE_BLUEPRINTS[prev.industry];
      return {
        ...prev,
        businessName: prev.businessName.trim() ? prev.businessName : sample.businessName,
        knowledgePack: sample.knowledgePack,
        leadEmail: prev.leadEmail.trim() ? prev.leadEmail : sample.leadEmail,
        whatsappNumber: prev.whatsappNumber.trim()
          ? prev.whatsappNumber
          : sample.whatsappNumber,
      };
    });
  };

  const handleLoadSampleAndScroll = () => {
    handleLoadSampleData();
    scrollToBuilder();
  };

  const handleReset = () => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    setConfig(INITIAL_BLUEPRINT);
    setActiveStep(1);
    setResetVersion((v) => v + 1);
  };

  const handleJumpToScan = () => {
    const el = document.getElementById('scanner');
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#090d16] text-slate-50">
        <Navbar onStartBuilder={scrollToBuilder} />

        <main>
          <HeroSection
            onBuildClick={scrollToBuilder}
            onLoadSampleAndScroll={handleLoadSampleAndScroll}
          />

          <FrictionGrid />

          {/* Section 3: 5-Step Blueprint Builder & Live Factory */}
          <section
            id="builder"
            ref={builderRef}
            className="bg-[#090d16] py-14 lg:py-16"
          >
            <div className="mx-auto max-w-6xl px-4 sm:px-6">
              <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-xs font-medium text-indigo-400 mb-2">
                    Live Factory Workspace
                  </p>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-50 [text-wrap:balance]">
                    Configure, Scan &amp; Export Your AI Enquiry Widget
                  </h2>
                </div>
                <p className="text-xs sm:text-sm text-slate-400">
                  Auto-saved locally in your browser · No account or database required
                </p>
              </div>

              <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
                <div className="lg:col-span-6 xl:col-span-7">
                  <BlueprintForm
                    config={config}
                    activeStep={activeStep}
                    onStepChange={setActiveStep}
                    onChange={setConfig}
                    onLoadSampleData={handleLoadSampleData}
                    onReset={handleReset}
                    onJumpToScan={handleJumpToScan}
                  />
                </div>

                <div className="lg:col-span-6 xl:col-span-5 space-y-6">
                  <LivePreviewWidget key={resetVersion} config={config} />
                  <FrictionScanner
                    config={config}
                    onChange={setConfig}
                    onJumpToStep={setActiveStep}
                  />
                </div>
              </div>
          </section>
        </main>

        <div>
          <AboutSection />
          <ComplaintSection />
        </div>

        <footer className="border-t border-slate-800/80 bg-[#070a12]">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-6 text-xs text-slate-400 sm:px-6">
            <span>100% Free AI Tool by Pendroxer (Sheikh Maheen . S) — "Let the Creativity speak."</span>
            <div className="flex flex-wrap items-center gap-4">
              <a href="#frictions" className="hover:text-slate-200 transition-colors">
                5 Frictions Solved
              </a>
              <a href="#builder" className="hover:text-slate-200 transition-colors">
                Blueprint Builder
              </a>
              <a href="#scanner" className="hover:text-slate-200 transition-colors">
                Bug Scanner
              </a>
            </div>
            <span>Client-side .zip builder · Zero key storage</span>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
}
