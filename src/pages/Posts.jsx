import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Layout from "../components/Layout";
import { getAllPosts } from "../utils/loadPosts";
import { useConfig } from "../utils/ConfigContext";

const Posts = () => {
  const [posts, setPosts] = useState([]);
  const [activeTab, setActiveTab] = useState('all');
  const [filter, setFilter] = useState(null);

  const { currentLang, lang } = useConfig();
  const isNepali = currentLang === "ne";

  useEffect(() => {
    getAllPosts().then(setPosts);
  }, []);

  const filteredByLang = posts.filter(post => post.lang === currentLang);

  const categories = [...new Set(filteredByLang.flatMap(p => p.categories || p.category || []))].sort();
  const tags = [...new Set(filteredByLang.flatMap(p => p.tags || []))].sort();
  const years = [...new Set(filteredByLang.map(p => new Date(p.date).getFullYear()))].sort((a, b) => b - a);

  let displayPosts = filteredByLang;
  if (filter) {
    if (filter.type === 'category') {
      displayPosts = displayPosts.filter(p => (p.categories || p.category || []).includes(filter.value));
    } else if (filter.type === 'tag') {
      displayPosts = displayPosts.filter(p => (p.tags || []).includes(filter.value));
    } else if (filter.type === 'year') {
      displayPosts = displayPosts.filter(p => new Date(p.date).getFullYear() === filter.value);
    }
  }
  displayPosts.sort((a, b) => new Date(b.date) - new Date(a.date));

  const clearFilter = () => {
    setFilter(null);
    setActiveTab('all');
  };

  const TabButton = ({ id, label, icon }) => (
    <button
      onClick={() => setActiveTab(id)}
      className={`
        px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all duration-200 flex items-center gap-2
        ${activeTab === id
          ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md shadow-indigo-500/20'
          : 'glass-card text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'}
      `}
    >
      <i className={`fa ${icon} text-xs`}></i>
      <span>{label}</span>
    </button>
  );

  const getPostImage = (post) => {
    let src = post.img || post.image;
    if (!src && post.content) {
      const mdMatch = post.content.match(/!\[.*?\]\((.*?)\)/);
      if (mdMatch) src = mdMatch[1];
      else {
        const htmlMatch = post.content.match(/<img.*?src=["'](.*?)["']/);
        if (htmlMatch) src = htmlMatch[1];
      }
    }
    if (!src) return '/assets/img/home/home-heading.jpg';
    if (src.startsWith(":")) {
      return `/assets/img/posts/${src.substring(1)}`;
    }
    if (src.startsWith('../assets/')) {
      return src.replace(/^\.\.\/assets\//, '/assets/');
    }
    return src;
  };

  return (
    <Layout>
      <div className="space-y-8 animate-fade-in-up">

        {/* Blog Header & Filter Bar */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-4 border-b border-slate-200/60 dark:border-slate-800/60">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-indigo-500"></span>
              <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                {lang["post-list"]?.title || (isNepali ? "लेख तथा आलेख" : "Articles & Blog")}
              </h1>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-mono">
              {displayPosts.length} {isNepali ? "लेखहरू उपलब्ध छन्" : "published articles"}
            </p>
          </div>

          {/* Filter Tabs */}
          <div className="flex flex-wrap items-center gap-2">
            <TabButton id="all" label={lang["post-list"]?.upside_down_tabs?.tab?.all || "All"} icon="fa-list" />
            <TabButton id="categories" label={lang["post-list"]?.upside_down_tabs?.tab?.categories || "Categories"} icon="fa-folder-open" />
            <TabButton id="tags" label={lang["post-list"]?.upside_down_tabs?.tab?.tags || "Tags"} icon="fa-tags" />
            <TabButton id="years" label={lang["post-list"]?.upside_down_tabs?.tab?.years || "Years"} icon="fa-calendar" />

            {filter && (
              <button
                onClick={clearFilter}
                className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 hover:bg-rose-100 transition-colors flex items-center gap-1.5 border border-rose-200/50 dark:border-rose-900/50"
              >
                <i className="fa fa-times text-xs"></i>
                <span>{lang["post-list"]?.upside_down_tabs?.tab?.clear || "Clear Filter"}</span>
              </button>
            )}
          </div>
        </div>

        {/* Tab Dropdown / Pill Panel */}
        {activeTab !== 'all' && (
          <div className="glass-card p-5 rounded-2xl animate-fade-in-up">
            {activeTab === 'categories' && (
              <div className="flex flex-wrap gap-2">
                {categories.map(cat => (
                  <button
                    key={cat}
                    onClick={() => setFilter({ type: 'category', value: cat })}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                      filter?.value === cat
                        ? 'bg-indigo-600 text-white shadow-sm'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    📁 {cat}
                  </button>
                ))}
              </div>
            )}
            {activeTab === 'tags' && (
              <div className="flex flex-wrap gap-2">
                {tags.map(tag => (
                  <button
                    key={tag}
                    onClick={() => setFilter({ type: 'tag', value: tag })}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                      filter?.value === tag
                        ? 'bg-indigo-600 text-white shadow-sm'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    #{tag}
                  </button>
                ))}
              </div>
            )}
            {activeTab === 'years' && (
              <div className="flex flex-wrap gap-2">
                {years.map(year => (
                  <button
                    key={year}
                    onClick={() => setFilter({ type: 'year', value: year })}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                      filter?.value === year
                        ? 'bg-indigo-600 text-white shadow-sm'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    🗓️ {year}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Post Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayPosts.map(post => {
            const thumb = getPostImage(post);
            return (
              <article
                key={post.slug}
                className="group flex flex-col glass-card rounded-3xl overflow-hidden hover:border-indigo-500/50"
              >
                {/* Thumbnail */}
                <div className="relative h-48 overflow-hidden bg-slate-100 dark:bg-slate-800/80">
                  <img
                    src={thumb}
                    alt={post.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  {/* Date Badge */}
                  <div
                    className="absolute top-3 left-3 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md px-2.5 py-1 rounded-full text-[11px] font-mono font-bold shadow-xs border border-white/20 dark:border-white/10"
                    suppressHydrationWarning
                  >
                    {new Date(post.date).toLocaleDateString(isNepali ? 'ne-NP' : 'en-US')}
                  </div>
                </div>

                {/* Content */}
                <div className="flex-1 p-5 sm:p-6 flex flex-col justify-between">
                  <div>
                    {post.categories && post.categories.length > 0 && (
                      <span className="inline-block text-[10px] font-mono font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mb-2">
                        {post.categories[0]}
                      </span>
                    )}

                    <h2 className="text-lg font-bold text-slate-900 dark:text-white leading-snug line-clamp-2 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors mb-2">
                      <Link to={`/posts/${currentLang}/${post.slug}`}>
                        {post.title}
                      </Link>
                    </h2>

                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 line-clamp-3 mb-4 leading-relaxed">
                      {post.excerpt || (post.content ? post.content.replace(/!\[.*?\]\(.*?\)/g, '').split('\n').filter(l => l.trim().length > 0 && !l.startsWith('#')).join(' ').substring(0, 140) + "..." : "No description")}
                    </p>
                  </div>

                  <Link
                    to={`/posts/${currentLang}/${post.slug}`}
                    className="inline-flex items-center text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 transition-colors mt-auto group/link"
                  >
                    <span>{isNepali ? "पूरा लेख पढ्नुहोस्" : "Read Article"}</span>
                    <i className="fa fa-arrow-right ml-1.5 text-[10px] transform group-hover/link:translate-x-1 transition-transform"></i>
                  </Link>
                </div>
              </article>
            );
          })}
        </div>

        {displayPosts.length === 0 && (
          <div className="text-center py-20 glass-card rounded-3xl border border-dashed border-slate-300 dark:border-slate-800">
            <i className="fa fa-search text-4xl text-slate-400 mb-3"></i>
            <p className="text-slate-600 dark:text-slate-400 font-medium text-sm">
              {isNepali ? "मापदण्ड अनुसार कुनै लेख भेटिएन।" : "No posts found matching the criteria."}
            </p>
            <button onClick={clearFilter} className="mt-4 px-4 py-2 rounded-xl text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-500 transition-colors">
              {isNepali ? "फिल्टर हटाउनुहोस्" : "Clear Filter"}
            </button>
          </div>
        )}

      </div>
    </Layout>
  );
};

export default Posts;
