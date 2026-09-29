import React, { useEffect, useState } from "react";
import { Link, useParams, Navigate } from "react-router-dom";
import Layout from "../components/Layout";
import { useConfig } from "../utils/ConfigContext";
import { getAllPosts } from "../utils/loadPosts";

const Home = () => {
  const [posts, setPosts] = useState([]);
  const { currentLang, lang, owner, conf } = useConfig();
  const { lang: urlLang } = useParams();

  // All hooks must be called unconditionally before any returns
  useEffect(() => {
    getAllPosts().then(setPosts);
  }, []);

  // Use URL lang for filtering to ensure content matches URL
  const effectiveLang = urlLang || "en";
  const filteredPosts = posts.filter(post => post.lang === effectiveLang);
  const recentPosts = filteredPosts.slice(0, 5); // Show top 5

  // After all hooks, conditional returns
  if (!urlLang) {
    const savedLang = typeof window !== 'undefined' ? localStorage.getItem("lang") : null;
    const validLangs = conf.main.language_switch_lang_list || ["en", "ne"];
    const targetLang = savedLang && validLangs.includes(savedLang) ? savedLang : "en";
    return <Navigate to={`/${targetLang}`} replace />;
  }

  const validLangs = conf.main.language_switch_lang_list || ["en", "ne"];
  if (urlLang && !validLangs.includes(urlLang)) {
    return <Navigate to="/404" replace />;
  }

  const isNepali = effectiveLang === "ne";

  return (
    <Layout>
      <div className="space-y-12 animate-fade-in-up">

        {/* HERO SECTION: Sleek Aurora Glassmorphism */}
        <section className="relative rounded-3xl p-8 sm:p-12 md:p-16 text-center overflow-hidden border border-slate-200/80 dark:border-white/10 shadow-2xl backdrop-blur-2xl bg-white/70 dark:bg-slate-900/65 group">
          {/* Subtle Ambient Mesh Inside Hero */}
          <div className="absolute -top-24 -right-24 w-80 h-80 bg-indigo-500/20 dark:bg-indigo-500/25 rounded-full blur-3xl pointer-events-none -z-10 animate-pulse-glow"></div>
          <div className="absolute -bottom-24 -left-24 w-80 h-80 bg-cyan-500/15 dark:bg-cyan-500/20 rounded-full blur-3xl pointer-events-none -z-10 animate-float"></div>

          {/* Optional Background Texture / Image Overlay */}
          <div className="absolute inset-0 -z-10 opacity-5 dark:opacity-10 pointer-events-none">
            <img
              src="/assets/img/home/home-heading.jpg"
              alt="Texture"
              className="w-full h-full object-cover"
            />
          </div>

          {/* Hero Content */}
          <div className="relative z-10 max-w-3xl mx-auto flex flex-col items-center">

            {/* Live Status Badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-indigo-50/80 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200/60 dark:border-indigo-800/60 shadow-xs mb-6 backdrop-blur-md">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span>{isNepali ? "प्रविधि, विचार र नवप्रवर्तन" : "Innovating with Code & Creativity"}</span>
            </div>

            {/* Main Headline */}
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-[1.15] mb-5">
              <span className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-800 dark:from-white dark:via-indigo-100 dark:to-slate-300 bg-clip-text text-transparent">
                {owner.home?.top_header_line1 || (isNepali ? "डिजिटल प्रयोगशाला र विचारहरू" : "Thoughts, Notes & Engineering")}
              </span>
            </h1>

            {/* Subtitle */}
            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed font-normal mb-8">
              {owner.home?.top_header_line2 || (isNepali
                ? "मेरो व्यक्तिगत डिजिटल डायरी — वेब प्रविधि, खुला स्रोत र सफ्टवेयर इन्जिनियरिङका नयाँ अभ्यासहरू।"
                : "A personal digital workshop exploring modern software engineering, web architectures, and experiments.")}
            </p>

            {/* Tech Tags / Badges */}
            <div className="flex flex-wrap justify-center gap-2 mb-8">
              <span className="px-3 py-1 text-xs font-mono font-medium rounded-lg bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 border border-slate-200/60 dark:border-slate-700/60">
                ⚡ React 19
              </span>
              <span className="px-3 py-1 text-xs font-mono font-medium rounded-lg bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 border border-slate-200/60 dark:border-slate-700/60">
                🚀 Vite & SSG
              </span>
              <span className="px-3 py-1 text-xs font-mono font-medium rounded-lg bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 border border-slate-200/60 dark:border-slate-700/60">
                🎨 Tailwind CSS
              </span>
              <span className="px-3 py-1 text-xs font-mono font-medium rounded-lg bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 border border-slate-200/60 dark:border-slate-700/60">
                🌐 Open Source
              </span>
            </div>

            {/* Call To Actions */}
            <div className="flex flex-wrap justify-center gap-4">
              <Link
                to="/post-list"
                className="px-7 py-3 rounded-2xl bg-gradient-to-r from-indigo-600 via-indigo-500 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold transition-all shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40 transform hover:-translate-y-0.5 flex items-center gap-2"
              >
                <span>{isNepali ? "ब्लग पढ्नुहोस्" : "Explore Blog"}</span>
                <i className="fa fa-arrow-right text-xs"></i>
              </Link>
              <Link
                to="/projects"
                className="px-7 py-3 rounded-2xl bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 font-bold border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/80 transition-all shadow-sm hover:shadow-md transform hover:-translate-y-0.5 flex items-center gap-2"
              >
                <i className="fa fa-code-fork text-xs text-indigo-500"></i>
                <span>{isNepali ? "परियोजनाहरू" : "View Projects"}</span>
              </Link>
              <Link
                to="/about"
                className="px-5 py-3 rounded-2xl text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-white font-semibold transition-colors flex items-center gap-1.5"
              >
                <i className="fa fa-user-o text-xs"></i>
                <span>{isNepali ? "मेरो बारेमा" : "About Me"}</span>
              </Link>
            </div>

          </div>
        </section>

        {/* HIGHLIGHTS / STATS FEATURE GRID */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="glass-card p-5 rounded-2xl flex flex-col justify-between">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center text-lg mb-3 shadow-xs">
              <i className="fa fa-bolt"></i>
            </div>
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white text-base">
                {isNepali ? "उच्च गति र प्रदर्शन" : "Lightning Fast"}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {isNepali ? "SSG र Vite द्वारा द्रुत लोड समय।" : "Pre-rendered static HTML with SPA agility."}
              </p>
            </div>
          </div>

          <div className="glass-card p-5 rounded-2xl flex flex-col justify-between">
            <div className="w-10 h-10 rounded-xl bg-cyan-50 dark:bg-cyan-950/60 text-cyan-600 dark:text-cyan-400 flex items-center justify-center text-lg mb-3 shadow-xs">
              <i className="fa fa-code"></i>
            </div>
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white text-base">
                {isNepali ? "खुला स्रोत कोड" : "Open Source"}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {isNepali ? "GitHub मा सार्वजनिक परियोजनाहरू।" : "Public repositories and transparent code."}
              </p>
            </div>
          </div>

          <div className="glass-card p-5 rounded-2xl flex flex-col justify-between">
            <div className="w-10 h-10 rounded-xl bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 flex items-center justify-center text-lg mb-3 shadow-xs">
              <i className="fa fa-book"></i>
            </div>
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white text-base">
                {isNepali ? "ज्ञान र अनुभव" : "Technical Articles"}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {isNepali ? "प्रविधि सम्बन्धी लेख र गाइडहरू।" : "Tutorials, notes, and software deep dives."}
              </p>
            </div>
          </div>

          <div className="glass-card p-5 rounded-2xl flex flex-col justify-between">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center text-lg mb-3 shadow-xs">
              <i className="fa fa-language"></i>
            </div>
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white text-base">
                {isNepali ? "द्विभाषी समर्थन" : "Bilingual Ready"}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {isNepali ? "नेपाली र अङ्ग्रेजीमा सहजै परिवर्तन।" : "Seamless switch between English & Nepali."}
              </p>
            </div>
          </div>
        </section>

        {/* RECENT POSTS SECTION */}
        <section className="space-y-6">
          <div className="flex justify-between items-center pb-2 border-b border-slate-200/60 dark:border-slate-800/60">
            <div className="flex items-center gap-2.5">
              <span className="w-2.5 h-2.5 rounded-full bg-indigo-500"></span>
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                {lang.home?.new_posts_title || (isNepali ? "नयाँ लेखहरू" : "Recent Articles")}
              </h2>
              <span className="px-2 py-0.5 text-xs font-mono font-semibold rounded-full bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 border border-indigo-200/50 dark:border-indigo-800/50">
                {recentPosts.length}
              </span>
            </div>

            <Link
              to="/post-list"
              className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 flex items-center gap-1.5 transition-colors group"
            >
              <span>{isNepali ? "सबै हेर्नुहोस्" : "View All"}</span>
              <i className="fa fa-arrow-right text-[10px] transform group-hover:translate-x-0.5 transition-transform"></i>
            </Link>
          </div>

          <div className="grid gap-4">
            {recentPosts.map((post) => (
              <Link
                key={post.slug}
                to={`/posts/${effectiveLang}/${post.slug}`}
                className="block group"
              >
                <div className="glass-card p-4 sm:p-5 rounded-2xl flex flex-col md:flex-row gap-5 items-start md:items-center">
                  {post.image && (
                    <div className="w-full md:w-36 h-36 md:h-24 rounded-xl overflow-hidden shrink-0 bg-slate-100 dark:bg-slate-800 border border-slate-200/60 dark:border-slate-700/60">
                      <img
                        src={post.image}
                        alt={post.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                  )}

                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-1.5">
                      <span className="flex items-center gap-1 font-mono" suppressHydrationWarning>
                        <i className="fa fa-calendar text-[10px] text-indigo-500"></i>
                        {new Date(post.date).toLocaleDateString(isNepali ? 'ne-NP' : 'en-US')}
                      </span>
                      {post.categories && post.categories.length > 0 && (
                        <span className="px-2 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-300 text-[10px] font-semibold uppercase tracking-wider">
                          {post.categories[0]}
                        </span>
                      )}
                    </div>

                    <h3 className="text-lg font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors line-clamp-1">
                      {post.title}
                    </h3>

                    <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-2 mt-1 font-normal leading-relaxed">
                      {post.excerpt || post.plainExcerpt || "Read more about this article..."}
                    </p>
                  </div>

                  <div className="shrink-0 self-end md:self-center">
                    <span className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 group-hover:bg-indigo-600 group-hover:text-white flex items-center justify-center transition-colors shadow-xs">
                      <i className="fa fa-arrow-right text-xs transform group-hover:translate-x-0.5 transition-transform"></i>
                    </span>
                  </div>
                </div>
              </Link>
            ))}

            {recentPosts.length === 0 && (
              <div className="text-center py-16 glass-card rounded-2xl border border-dashed border-slate-300 dark:border-slate-700">
                <i className="fa fa-file-text-o text-3xl text-slate-400 mb-3"></i>
                <p className="text-slate-500 dark:text-slate-400 font-medium">
                  {isNepali ? "कुनै लेख भेटिएन।" : "No articles found."}
                </p>
              </div>
            )}
          </div>
        </section>

      </div>
    </Layout>
  );
};

export default Home;
