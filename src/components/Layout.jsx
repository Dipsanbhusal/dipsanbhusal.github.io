import React from "react";
import SideNav from "./SideNav";
import MobileNav from "./MobileNav";
import MobileHeader from "./MobileHeader";
import Footer from "./Footer";

import { SearchProvider } from "../utils/SearchContext";
import SearchModal from "./SearchModal";

import CookieConsent from "./CookieConsent";
import TrackingScripts from "./TrackingScripts";

const Layout = ({ children }) => {
  return (
    <SearchProvider>
      <div className="min-h-screen bg-slate-50 dark:bg-[#080c14] text-slate-900 dark:text-slate-100 flex flex-col md:flex-row font-sans relative overflow-x-hidden transition-colors duration-300">

        {/* Ambient Glowing Background Elements */}
        <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden">
          {/* Subtle Dot Grid */}
          <div className="absolute inset-0 bg-grid-pattern opacity-40 dark:opacity-30"></div>

          {/* Glowing Ambient Mesh Orbs */}
          <div className="absolute -top-32 -left-32 w-[32rem] h-[32rem] bg-indigo-500/15 dark:bg-indigo-600/20 rounded-full blur-[120px] animate-pulse-glow"></div>
          <div className="absolute top-1/4 -right-32 w-[28rem] h-[28rem] bg-cyan-500/10 dark:bg-cyan-500/15 rounded-full blur-[110px] animate-float"></div>
          <div className="absolute -bottom-20 left-1/3 w-[30rem] h-[30rem] bg-purple-500/10 dark:bg-purple-600/15 rounded-full blur-[120px]"></div>
        </div>

        <SearchModal />
        <CookieConsent />
        <TrackingScripts />

        {/* Mobile Header */}
        <div className="md:hidden">
          <MobileHeader />
        </div>

        {/* Desktop Side Navigation */}
        <SideNav />

        {/* Main Content Area */}
        <main className="flex-1 w-full md:pl-64 flex flex-col min-h-screen pt-14 md:pt-0 relative z-10">
          <div className="flex-1 max-w-5xl mx-auto w-full p-4 sm:p-6 md:p-10 pb-28 md:pb-12" suppressHydrationWarning>
            {children}
          </div>

          <div className="hidden md:block">
            <Footer />
          </div>
        </main>

        {/* Mobile Bottom Dock Navigation */}
        <div className="md:hidden">
          <MobileNav />
        </div>
      </div>
    </SearchProvider>
  );
};

export default Layout;
