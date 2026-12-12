import React from "react"

const AboutSection: React.FC = () => {
  return (
    <div id="about" className="py-12 bg-slate-950 border-t border-slate-800">
      <div className="max-w-4xl mx-auto px-4">
        <div className="flex flex-col items-center gap-8">
          <p className="text-sm font-medium text-slate-400 tracking-wider">About Pendroxer</p>

          <h2 className="text-4xl md:text-5xl font-bold text-slate-100">
            Let the Creativity Speak.
          </h2>

          <p className="text-lg text-slate-300 max-w-2xl">
            Created by <strong>Sheikh Maheen . S</strong>, Founder of <strong>Pendroxer</strong>.
            FrictionForge is Pendroxer's first industrial-level project—built on the belief that
            every company, product, workflow, and structure deserves frictionless tools. We deliver
            practical solutions across apps, GitHub repositories, and the web, built with equal
            respect for established brands and indie developers.
          </p>

          <div className="grid grid-cols-2 gap-4 max-w-2xl">
            <div className="bg-slate-900/60 border border-slate-800 rounded-lg p-6">
              <p className="text-sm font-medium text-slate-400">Practical & Frictionless</p>
              <p className="mt-1 text-base text-slate-100">Tools that work without unnecessary complexity.</p>
            </div>
            <div className="bg-slate-900/60 border border-slate-800 rounded-lg p-6">
              <p className="text-sm font-medium text-slate-400">Respect for Brands &amp; Indie Devs</p>
              <p className="mt-1 text-base text-slate-100">Solutions honoring both established products and independent creators.</p>
            </div>
            <div className="bg-slate-900/60 border border-slate-800 rounded-lg p-6">
              <p className="text-sm font-medium text-slate-400">100% Free &amp; Open Code</p>
              <p className="mt-1 text-base text-slate-100">No paid tools. Full source available for inspection and improvement.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AboutSection


export { AboutSection };
