import React from "react";
import Layout from "../components/Layout";
import { useConfig } from "../utils/ConfigContext";

const PrivacyPolicy = () => {
  const { toggleCookieModal, owner, currentLang } = useConfig();
  const isNepali = currentLang === "ne";

  return (
    <Layout>
      <div className="max-w-4xl mx-auto space-y-12 animate-fade-in-up pb-16">

        {/* Header */}
        <div className="relative rounded-3xl p-8 sm:p-12 text-center overflow-hidden border border-slate-200/80 dark:border-white/10 shadow-xl backdrop-blur-2xl bg-white/70 dark:bg-slate-900/65">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 mb-4 shadow-sm border border-indigo-200/50 dark:border-indigo-800/50">
            <i className="fa fa-shield text-2xl"></i>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-3">
            <span className="bg-gradient-to-r from-indigo-600 via-purple-600 to-cyan-500 dark:from-indigo-400 dark:via-purple-400 dark:to-cyan-400 bg-clip-text text-transparent">
              {isNepali ? "गोपनीयता नीति" : "Privacy Policy"}
            </span>
          </h1>

          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-xl mx-auto">
            {isNepali
              ? "तपाईंको गोपनीयता र डाटा सुरक्षा हाम्रो उच्च प्राथमिकता हो।"
              : "We value your trust and are strictly committed to protecting your personal privacy."}
          </p>
        </div>

        {/* Content Sections */}
        <div className="space-y-8 text-slate-700 dark:text-slate-300">

          {/* Intro */}
          <section className="glass-card p-6 sm:p-8 rounded-3xl">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-3 flex items-center gap-3">
              <span className="flex items-center justify-center w-7 h-7 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 text-xs font-mono font-bold">1</span>
              <span>{isNepali ? "परिचय" : "Introduction"}</span>
            </h2>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Welcome to <strong>{owner.brand}</strong>. We respect your privacy and are committed to protecting your data. This policy explains how we treat any information when you visit this website.
            </p>
          </section>

          {/* Cookies */}
          <section className="glass-card p-6 sm:p-8 rounded-3xl">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-3">
              <span className="flex items-center justify-center w-7 h-7 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 text-xs font-mono font-bold">2</span>
              <span>{isNepali ? "कुकीज र प्राथमिकताहरू" : "Cookies and Preferences"}</span>
            </h2>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300 mb-6">
              We store non-intrusive preferences (like theme and language) locally on your device. You have full control over analytics and cookies.
            </p>

            <div className="grid gap-4 md:grid-cols-3">
              <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60">
                <i className="fa fa-check-circle text-emerald-500 text-lg mb-2"></i>
                <h3 className="font-bold text-slate-900 dark:text-white text-xs mb-1">Strictly Necessary</h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Required for core functionality such as dark mode and language choices.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60">
                <i className="fa fa-bar-chart text-indigo-500 text-lg mb-2"></i>
                <h3 className="font-bold text-slate-900 dark:text-white text-xs mb-1">Analytics</h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Google Tag Manager/Analytics to understand general visitor counts.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60">
                <i className="fa fa-sliders text-cyan-500 text-lg mb-2"></i>
                <h3 className="font-bold text-slate-900 dark:text-white text-xs mb-1">Control</h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  You can change your consent anytime by clicking below.
                </p>
              </div>
            </div>

            <div className="mt-6 text-center">
              <button
                onClick={toggleCookieModal}
                className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all shadow-md shadow-indigo-500/25"
              >
                <i className="fa fa-sliders mr-2"></i>
                Manage Cookie Preferences
              </button>
            </div>
          </section>

        </div>
      </div>
    </Layout>
  );
};

export default PrivacyPolicy;
