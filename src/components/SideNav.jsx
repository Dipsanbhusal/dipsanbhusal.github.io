import React from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useConfig } from "../utils/ConfigContext";
import { useSearch } from "../utils/SearchContext";
import { getTodayBS } from "../utils/nepaliDateHelper";
import Footer from "./Footer";

const SideNav = () => {
  const { conf, owner, lang, toggleTheme, setLanguage, currentLang, toggleCookieModal, theme, alternateLinks } = useConfig();
  const { openSearch } = useSearch();
  const location = useLocation();
  const navigate = useNavigate();
  const todayBs = React.useMemo(() => getTodayBS(), []);

  const menuItems = conf.main.side_and_top_nav_buttons.map(btn => ({
    ...btn,
    label: lang[btn.key]?.button_name || btn.key,
    path: btn.key === "home" ? "/" : `/${btn.key}`
  }));

  const avatarUrl = conf.main.side_nav_profile_img_path || "https://avatars.githubusercontent.com/u/139309612?v=4";

  return (
    <aside className="notranslate hidden md:flex flex-col fixed inset-y-0 left-0 w-64 bg-white/70 dark:bg-[#0c1220]/75 backdrop-blur-2xl border-r border-slate-200/80 dark:border-slate-800/80 z-50 overflow-y-auto transition-colors duration-300 shadow-xl shadow-slate-200/20 dark:shadow-black/40">

      {/* Brand & Profile Section */}
      <div className="flex flex-col items-center justify-center pt-8 px-5 text-center">
        {/* Glowing Profile Avatar */}
        <Link to="/" className="relative group mb-3">
          <div className="w-18 h-18 rounded-2xl p-[2.5px] bg-gradient-to-tr from-indigo-500 via-purple-500 to-cyan-400 shadow-md group-hover:shadow-indigo-500/30 transition-all duration-300 group-hover:scale-105">
            <img
              src={avatarUrl}
              alt={owner.brand}
              className="w-full h-full object-cover rounded-[14px] bg-slate-900"
            />
          </div>
          {/* Active status dot */}
          <span className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-emerald-500 border-2 border-white dark:border-slate-900 rounded-full shadow-sm">
            <span className="absolute inset-0 rounded-full bg-emerald-400 animate-ping opacity-75"></span>
          </span>
        </Link>

        {/* Brand Name */}
        <Link
          to="/"
          suppressHydrationWarning
          className="text-xl font-extrabold bg-gradient-to-r from-indigo-600 via-purple-600 to-cyan-500 dark:from-indigo-400 dark:via-purple-400 dark:to-cyan-400 bg-clip-text text-transparent tracking-tight hover:opacity-90 transition-opacity"
        >
          {owner.brand}
        </Link>

        {/* Brand Subtitle / Badge */}
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-medium tracking-wide">
          {owner.brand_sub_text || (currentLang === 'ne' ? "प्रविधि र विचार" : "Technology & Software")}
        </p>
      </div>

      {/* Control Bar: Language, Privacy, Theme */}
      <div className="px-5 mt-5 mb-3">
        <div className="flex items-center justify-between bg-slate-100/90 dark:bg-slate-800/80 backdrop-blur-md rounded-xl p-1 border border-slate-200/60 dark:border-slate-700/60 shadow-xs">
          {/* Language Switcher */}
          <div className="flex items-center">
            {conf.main.language_switch_lang_list.map((lng, index) => (
              <React.Fragment key={lng}>
                <button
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
                  className={`px-2.5 py-1 text-[11px] font-bold rounded-lg transition-all ${
                    currentLang === lng
                      ? "bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-xs font-black"
                      : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
                  }`}
                  title={`Switch to ${lng.toUpperCase()}`}
                >
                  {lng.toUpperCase()}
                </button>
                {index < conf.main.language_switch_lang_list.length - 1 && (
                  <span className="text-slate-300 dark:text-slate-600 text-xs">/</span>
                )}
              </React.Fragment>
            ))}
          </div>

          <div className="w-px h-4 bg-slate-300 dark:bg-slate-700"></div>

          {/* Privacy Modal Button */}
          <button
            onClick={toggleCookieModal}
            className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-white/50 dark:hover:bg-slate-700/50 transition-colors"
            title="Privacy Settings"
          >
            <i className="fa fa-shield text-xs"></i>
          </button>

          <div className="w-px h-4 bg-slate-300 dark:bg-slate-700"></div>

          {/* Theme Toggle Button */}
          <button
            onClick={toggleTheme}
            className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-amber-500 dark:hover:text-amber-400 hover:bg-white/50 dark:hover:bg-slate-700/50 transition-colors"
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            <i className={`fa fa-${theme === 'dark' ? 'sun-o text-amber-400' : 'moon-o text-indigo-500'} text-xs`}></i>
          </button>
        </div>
      </div>

      {/* Navigation List */}
      <nav className="flex-1 px-4 py-2 space-y-1.5">
        {/* Search Launcher */}
        <button
          onClick={openSearch}
          className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-slate-600 dark:text-slate-400 hover:bg-indigo-50/70 dark:hover:bg-slate-800/80 hover:text-indigo-600 dark:hover:text-indigo-400 border border-slate-200/40 dark:border-slate-800/80 transition-all duration-200 group text-left shadow-xs"
        >
          <div className="flex items-center gap-3">
            <i className="fa fa-search text-sm text-slate-400 group-hover:text-indigo-500 group-hover:scale-110 transition-transform"></i>
            <span className="font-medium text-xs">Search...</span>
          </div>
          <span className="text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded bg-slate-200/70 dark:bg-slate-800 text-slate-500">⌘K</span>
        </button>

        <div className="pt-2 space-y-1">
          {menuItems.map(item => (
            item.href ? (
              <a
                key={item.key}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                suppressHydrationWarning
                className="flex items-center px-3.5 py-2.5 rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-100/70 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-white transition-all duration-200 group"
              >
                <i className={`${item.icon} w-5 text-center mr-3 text-sm text-slate-400 group-hover:text-indigo-500 transition-colors`}></i>
                <span className="font-medium text-xs">{item.label}</span>
              </a>
            ) : (
              <NavLink
                key={item.key}
                to={item.path}
                suppressHydrationWarning
                data-discover="true"
                className={({ isActive }) => `
                  flex items-center px-3.5 py-2.5 rounded-xl transition-all duration-200 group
                  ${isActive
                    ? 'bg-gradient-to-r from-indigo-500/15 via-indigo-500/10 to-transparent text-indigo-600 dark:text-indigo-400 font-semibold border-l-[3px] border-indigo-600 dark:border-indigo-400 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100/70 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-white'
                  }
                `}
              >
                <i className={`${item.icon} w-5 text-center mr-3 text-sm group-hover:scale-110 transition-transform`}></i>
                <span className="font-medium text-xs">{item.label}</span>
              </NavLink>
            )
          ))}
        </div>
      </nav>

      {/* Bikram Sambat Date Mini Widget */}
      <div className="px-4 py-2">
        <Link
          to="/nepdate"
          className="block p-3 rounded-2xl bg-gradient-to-tr from-rose-500/10 via-purple-500/5 to-indigo-500/10 border border-rose-200/60 dark:border-rose-900/40 hover:border-rose-500/50 dark:hover:border-rose-500/50 transition-all duration-300 group shadow-xs hover:shadow-md"
        >
          <div className="flex items-center justify-between mb-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400 flex items-center gap-1 font-mono">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse"></span>
              {currentLang === 'ne' ? 'आजको नेपाली मिति' : 'TODAY BS'}
            </span>
            <i className="fa fa-chevron-right text-[9px] text-slate-400 group-hover:text-rose-500 group-hover:translate-x-0.5 transition-all"></i>
          </div>
          <div className="text-xs font-black text-slate-800 dark:text-slate-100 group-hover:text-rose-600 dark:group-hover:text-rose-400 transition-colors">
            {todayBs ? (currentLang === 'ne' ? todayBs.shortFormattedNp : todayBs.shortFormattedEn) : 'नेपाली पात्रो'}
          </div>
          <div className="text-[10px] text-slate-500 dark:text-slate-400 font-medium mt-0.5 flex items-center justify-between">
            <span>{todayBs ? (currentLang === 'ne' ? todayBs.dayNameNp : todayBs.dayNameEn) : ''}</span>
            <span className="font-mono text-[9px] opacity-75">{todayBs ? todayBs.formattedAd : ''}</span>
          </div>
        </Link>
      </div>

      {/* Footer Section */}
      <div className="px-5 pb-6 pt-3 border-t border-slate-200/50 dark:border-slate-800/50 mt-auto">
        {/* Social Links */}
        <div className="flex justify-center items-center gap-3 mb-4">
          {owner.contacts && owner.contacts.map((contact, idx) => {
            const key = Object.keys(contact)[0];
            const val = contact[key];
            let href = "#";
            if (key === 'github') href = `https://github.com/${val}`;
            if (key === 'email') href = `mailto:${val}`;
            if (key === 'telegram') href = `https://t.me/${val}`;
            if (key === 'twitter') href = `https://twitter.com/${val}`;
            return (
              <a
                key={idx}
                href={href}
                target="_blank"
                rel="noreferrer"
                title={key}
                className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800/90 flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-white hover:bg-indigo-600 dark:hover:bg-indigo-500 shadow-xs hover:shadow-indigo-500/30 transition-all duration-200 transform hover:-translate-y-0.5"
              >
                <i className={`fa fa-${key} text-sm`}></i>
              </a>
            );
          })}
        </div>

        {/* Small Copyright */}
        <Footer />
      </div>

    </aside>
  );
};

export default SideNav;
