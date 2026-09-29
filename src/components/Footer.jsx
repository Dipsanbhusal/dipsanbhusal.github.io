import React from "react";
import { Link } from "react-router-dom";
import { useConfig } from "../utils/ConfigContext";

const Footer = () => {
  const { owner, currentLang } = useConfig();
  return (
    <footer className="text-center text-xs text-slate-500 dark:text-slate-400 py-3 transition-colors">
      <div className="flex flex-wrap items-center justify-center gap-1.5 font-medium">
        <a href="/" suppressHydrationWarning className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
          © {new Date().getFullYear()} {owner.brand}
        </a>
        <span className="opacity-40">•</span>
        <Link to="/privacy-policy" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
          {currentLang === 'ne' ? 'गोपनीयता नीति' : 'Privacy Policy'}
        </Link>
        <span className="opacity-40">•</span>
        <Link to="/sitemap" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
          {currentLang === 'ne' ? 'साइटम्याप' : 'Sitemap'}
        </Link>
      </div>
    </footer>
  );
};

export default Footer;
