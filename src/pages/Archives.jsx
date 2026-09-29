import React, { useEffect, useState } from "react";
import Layout from "../components/Layout";
import { getAllPosts } from "../utils/loadPosts";
import { useConfig } from "../utils/ConfigContext";
import { Link } from "react-router-dom";

const Archives = () => {
  const [posts, setPosts] = useState([]);
  const { currentLang, lang } = useConfig();
  const isNepali = currentLang === "ne";

  useEffect(() => {
    getAllPosts().then(setPosts);
  }, []);

  const filteredPosts = posts;

  const postsByYear = filteredPosts.reduce((acc, post) => {
    const year = new Date(post.date).getFullYear();
    if (!acc[year]) acc[year] = [];
    acc[year].push(post);
    return acc;
  }, {});

  const years = Object.keys(postsByYear).sort((a, b) => b - a);

  return (
    <Layout>
      <div className="max-w-3xl mx-auto space-y-10 animate-fade-in-up">

        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-200/60 dark:border-slate-800/60">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-indigo-500"></span>
              <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                {lang.archives?.title || (isNepali ? "लेख अभिलेख" : "Archives")}
              </h1>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-mono">
              {filteredPosts.length} {isNepali ? "कुल प्रकाशित सामग्री" : "total articles in archive"}
            </p>
          </div>
        </div>

        {/* Timeline */}
        <div className="relative border-l-2 border-slate-200 dark:border-slate-800 ml-4 space-y-12">
          {years.map(year => (
            <div key={year} className="relative pl-8">
              {/* Year Marker */}
              <span className="absolute -left-[9px] top-1.5 flex items-center justify-center w-4 h-4 rounded-full ring-4 ring-slate-50 dark:ring-[#080c14] bg-indigo-600 shadow-md"></span>

              <h2 className="text-3xl font-black text-slate-300 dark:text-slate-800 tracking-wider -mt-3 mb-6 select-none font-mono">
                {year}
              </h2>

              <ul className="space-y-3">
                {postsByYear[year].map(post => (
                  <li key={post.slug} className="group">
                    <Link
                      to={`/posts/${currentLang}/${post.slug}`}
                      className="glass-card p-4 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 group-hover:border-indigo-500/50"
                    >
                      <div className="flex items-center gap-3">
                        <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-md ${
                          post.lang === 'ne'
                            ? 'bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400 border border-rose-200/50 dark:border-rose-900/50'
                            : 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400 border border-indigo-200/50 dark:border-indigo-900/50'
                        }`}>
                          {post.lang === 'ne' ? 'नेपाली' : 'EN'}
                        </span>

                        <span className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                          {post.title}
                        </span>
                      </div>

                      <span className="text-xs font-mono text-slate-400 dark:text-slate-500 shrink-0" suppressHydrationWarning>
                        {new Date(post.date).toLocaleDateString(isNepali ? 'ne-NP' : 'en-US', { month: 'short', day: 'numeric' })}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {years.length === 0 && (
          <p className="text-center text-slate-500 py-10 font-medium">No archives found.</p>
        )}
      </div>
    </Layout>
  );
};

export default Archives;
