import React from "react";
import Layout from "../components/Layout";
import { linksData } from "../data/links";
import { useConfig } from "../utils/ConfigContext";

const Links = () => {
  const { currentLang } = useConfig();
  const data = linksData[currentLang] || linksData['en'];
  const { main, category, list } = data;
  const isNepali = currentLang === "ne";

  return (
    <Layout>
      <div className="max-w-4xl mx-auto space-y-10 animate-fade-in-up">

        {/* Links Hero Banner */}
        <div className="relative rounded-3xl p-8 sm:p-12 text-center overflow-hidden border border-slate-200/80 dark:border-white/10 shadow-xl backdrop-blur-2xl bg-white/70 dark:bg-slate-900/65">
          <div className="absolute -top-20 -right-20 w-64 h-64 bg-cyan-500/20 rounded-full blur-3xl pointer-events-none -z-10 animate-pulse-glow"></div>
          <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none -z-10 animate-float"></div>

          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 mb-4 shadow-sm border border-indigo-200/50 dark:border-indigo-800/50">
            <i className="fa fa-link text-2xl"></i>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-3">
            <span className="bg-gradient-to-r from-indigo-600 via-purple-600 to-cyan-500 dark:from-indigo-400 dark:via-purple-400 dark:to-cyan-400 bg-clip-text text-transparent">
              {main.header}
            </span>
          </h1>

          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-lg mx-auto leading-relaxed">
            {main.info}
          </p>
        </div>

        {/* Links Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {list && list.length > 0 ? (
            list.map((link, idx) => {
              const cat = category ? category.find(c => c.type === link.type) : null;
              return (
                <a
                  key={idx}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="glass-card p-6 rounded-2xl flex flex-col justify-between group hover:border-indigo-500/50"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3 mb-3">
                      {cat ? (
                        <span
                          className="px-2.5 py-1 text-[10px] uppercase font-mono font-bold tracking-wider text-white rounded-lg shadow-xs"
                          style={{ backgroundColor: cat.color }}
                        >
                          {cat.title}
                        </span>
                      ) : <span></span>}
                      <i className="fa fa-external-link text-xs text-slate-400 group-hover:text-indigo-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"></i>
                    </div>

                    <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1.5 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                      {link.title}
                    </h3>

                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      {link.info}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-[11px] font-mono text-slate-400">
                    <span className="truncate max-w-[200px]">{link.url.replace(/^https?:\/\//, '')}</span>
                    <span className="text-indigo-500 font-semibold group-hover:underline">Visit &rarr;</span>
                  </div>
                </a>
              );
            })
          ) : (
            <div className="col-span-full text-center py-12 text-slate-500 font-medium">
              {isNepali ? "कुनै लिङ्क उपलब्ध छैन।" : "No links available."}
            </div>
          )}
        </div>

      </div>
    </Layout>
  );
};

export default Links;
