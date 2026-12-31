import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useConfig } from '../utils/ConfigContext';
import { useSearch } from '../utils/SearchContext';

const MobileHeader = () => {
  const { owner, theme, toggleTheme, currentLang, setLanguage, toggleCookieModal, conf, alternateLinks } = useConfig();
  const { openSearch } = useSearch();
  const navigate = useNavigate();

  return (
    <div className="notranslate fixed top-0 left-0 right-0 z-40 bg-white/80 dark:bg-[#0c1220]/85 backdrop-blur-xl border-b border-slate-200/80 dark:border-slate-800/80 h-14 flex items-center justify-between px-4 shadow-sm transition-colors duration-300">

      {/* Brand */}
      <Link to="/" suppressHydrationWarning className="flex items-center gap-2">
        <span className="font-extrabold text-base bg-gradient-to-r from-indigo-600 to-cyan-500 dark:from-indigo-400 dark:to-cyan-400 bg-clip-text text-transparent truncate max-w-[170px]">
          {owner.brand}
        </span>
      </Link>

      {/* Actions */}
      <div className="flex items-center space-x-2">
        {/* Bikram Calendar Link */}
        <Link
          to="/nepdate"
          className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          title="Bikram Calendar / नेपाली पात्रो"
        >
          <i className="fa fa-calendar text-xs"></i>
        </Link>

        {/* Search */}
        <button
          onClick={openSearch}
          className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          title="Search"
        >
          <i className="fa fa-search text-xs"></i>
        </button>

        {/* Language Switch */}
        <div className="flex bg-slate-100 dark:bg-slate-800/90 rounded-lg p-0.5 items-center border border-slate-200/60 dark:border-slate-700/60">
          {conf.main.language_switch_lang_list.map(lng => (
            <button
              key={lng}
              onClick={() => {
                setLanguage(lng);
                if (alternateLinks && alternateLinks[lng]) {
                  navigate(alternateLinks[lng]);
                } else {
                  const currentPath = window.location.pathname;
                  if (currentPath === '/' || currentPath.match(/^\/(en|ne)$/)) {
                    navigate(`/${lng}`);
                  }
                }
              }}
              className={`px-2 py-0.5 text-[10px] font-bold rounded-md transition-all ${
                currentLang === lng
                  ? "bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-xs"
                  : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
              }`}
            >
              {lng.toUpperCase()}
            </button>
          ))}
        </div>

        {/* Privacy */}
        <button
          onClick={toggleCookieModal}
          className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          title="Privacy"
        >
          <i className="fa fa-shield text-xs"></i>
        </button>

        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          title="Toggle Theme"
        >
          <i suppressHydrationWarning className={`fa fa-${theme === 'dark' ? 'sun-o text-amber-400' : 'moon-o text-indigo-600'} text-xs`}></i>
        </button>
      </div>

    </div>
  );
};

export default MobileHeader;
