import React from 'react';
import { NavLink } from 'react-router-dom';
import { useConfig } from '../utils/ConfigContext';

const MobileNav = () => {
  const { conf, lang } = useConfig();
  const [showMore, setShowMore] = React.useState(false);
  const moreMenuRef = React.useRef(null);

  React.useEffect(() => {
    const handleClickOutside = (event) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(event.target)) {
        setShowMore(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const allMenuItems = conf.main.side_and_top_nav_buttons.map(btn => ({
    ...btn,
    label: lang[btn.key]?.button_name || btn.key,
    path: btn.key === "home" ? "/" : `/${btn.key}`
  }));

  const maxVisible = 4;
  let visibleItems = allMenuItems;
  let hiddenItems = [];

  if (allMenuItems.length > 5) {
    visibleItems = allMenuItems.slice(0, maxVisible);
    hiddenItems = allMenuItems.slice(maxVisible);
  }

  return (
    <nav className="notranslate fixed bottom-0 left-0 right-0 z-50 bg-white/85 dark:bg-[#0c1220]/90 backdrop-blur-xl border-t border-slate-200/80 dark:border-slate-800/80 shadow-2xl transition-colors duration-300">
      <div className="flex justify-around items-center h-16 relative px-2">

        {/* Visible Items */}
        {visibleItems.map(item => (
          item.href ? (
            <a
              key={item.key}
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setShowMore(false)}
              suppressHydrationWarning
              className="flex flex-col items-center justify-center w-full h-full py-1 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
            >
              <i className={`${item.icon} text-lg mb-0.5`}></i>
              <span className="text-[10px] font-semibold tracking-tight">{item.label}</span>
            </a>
          ) : (
            <NavLink
              key={item.key}
              to={item.path}
              onClick={() => setShowMore(false)}
              suppressHydrationWarning
              data-discover="true"
              className={({ isActive }) => `
                flex flex-col items-center justify-center w-full h-full py-1 transition-all
                ${isActive
                  ? 'text-indigo-600 dark:text-indigo-400 font-bold scale-105'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }
              `}
            >
              <i className={`${item.icon} text-lg mb-0.5`}></i>
              <span className="text-[10px] tracking-tight">{item.label}</span>
            </NavLink>
          )
        ))}

        {/* More Button */}
        {hiddenItems.length > 0 && (
          <div className="w-full h-full relative flex flex-col items-center justify-center" ref={moreMenuRef}>
            <button
              onClick={() => setShowMore(!showMore)}
              className={`flex flex-col items-center justify-center w-full h-full py-1 transition-colors
                ${showMore ? 'text-indigo-600 dark:text-indigo-400 font-bold' : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'}
              `}
            >
              <i className="fa fa-ellipsis-h text-lg mb-0.5"></i>
              <span className="text-[10px] font-semibold tracking-tight">{lang.navigation.more}</span>
            </button>

            {/* Popup Menu */}
            {showMore && (
              <div className="absolute bottom-18 right-2 w-48 bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden animate-fade-in-up origin-bottom-right p-1.5">
                <div className="space-y-1">
                  {hiddenItems.map(item => (
                    item.href ? (
                      <a
                        key={item.key}
                        href={item.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => setShowMore(false)}
                        suppressHydrationWarning
                        className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                      >
                        <i className={`${item.icon} text-sm text-slate-400 w-5 text-center`}></i>
                        <span>{item.label}</span>
                      </a>
                    ) : (
                      <NavLink
                        key={item.key}
                        to={item.path}
                        onClick={() => setShowMore(false)}
                        suppressHydrationWarning
                        data-discover="true"
                        className={({ isActive }) => `
                          flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-medium transition-colors
                          ${isActive
                            ? 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 font-bold'
                            : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                          }
                        `}
                      >
                        <i className={`${item.icon} text-sm w-5 text-center`}></i>
                        <span>{item.label}</span>
                      </NavLink>
                    )
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

      </div>
    </nav>
  );
};

export default MobileNav;
