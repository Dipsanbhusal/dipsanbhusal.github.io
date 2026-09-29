import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useSearch } from '../utils/SearchContext';
import { getAllPosts } from '../utils/loadPosts';
import { useConfig } from '../utils/ConfigContext';

const SearchModal = () => {
  const { isSearchOpen, closeSearch } = useSearch();
  const { currentLang } = useConfig();
  const [query, setQuery] = useState('');
  const [posts, setPosts] = useState([]);
  const [results, setResults] = useState([]);
  const inputRef = useRef(null);

  useEffect(() => {
    if (isSearchOpen) {
      document.body.style.overflow = 'hidden';
      getAllPosts().then(setPosts);
      setTimeout(() => inputRef.current?.focus(), 100);
    } else {
      document.body.style.overflow = 'unset';
    }
  }, [isSearchOpen]);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }

    const lowerQuery = query.toLowerCase();
    const filtered = posts.filter(post => {
      if (post.lang !== currentLang) return false;
      const titleMatch = post.title?.toLowerCase().includes(lowerQuery);
      const tagMatch = post.tags?.some(tag => tag.toLowerCase().includes(lowerQuery));
      const contentMatch = post.content?.toLowerCase().includes(lowerQuery);
      return titleMatch || tagMatch || contentMatch;
    }).slice(0, 10);

    setResults(filtered);
  }, [query, posts, currentLang]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') closeSearch();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [closeSearch]);

  if (!isSearchOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center pt-20 px-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-950/70 backdrop-blur-md transition-opacity"
        onClick={closeSearch}
      ></div>

      {/* Modal Content */}
      <div className="relative w-full max-w-2xl bg-white/95 dark:bg-[#0c1220]/95 backdrop-blur-2xl rounded-3xl shadow-2xl overflow-hidden border border-slate-200/80 dark:border-white/10 animate-fade-in-up">

        {/* Input Bar */}
        <div className="flex items-center p-4 sm:p-5 border-b border-slate-200/60 dark:border-slate-800/60">
          <i className="fa fa-search text-indigo-500 text-lg ml-2"></i>
          <input
            ref={inputRef}
            type="text"
            className="flex-1 ml-4 bg-transparent text-lg text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none"
            placeholder="Search posts, articles, topics..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button
            onClick={closeSearch}
            className="p-2 text-slate-400 hover:text-slate-700 dark:hover:text-white transition-colors"
          >
            <i className="fa fa-times text-base"></i>
          </button>
        </div>

        {/* Results */}
        <div className="max-h-[60vh] overflow-y-auto">
          {query.trim() === '' ? (
            <div className="p-10 text-center text-slate-400 dark:text-slate-500">
              <i className="fa fa-search text-3xl mb-3 opacity-40"></i>
              <p className="text-xs">Type a keyword or topic to search...</p>
            </div>
          ) : results.length > 0 ? (
            <ul className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {results.map(post => (
                <li key={post.slug}>
                  <Link
                    to={`/posts/${currentLang}/${post.slug}`}
                    onClick={closeSearch}
                    className="block p-4 hover:bg-indigo-50/50 dark:hover:bg-slate-800/50 transition-colors"
                  >
                    <h3 className="font-bold text-slate-900 dark:text-white mb-1 text-sm">
                      {post.title}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
                      {new Date(post.date).toLocaleDateString()} • {post.excerpt || "Read this article"}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <div className="p-10 text-center text-slate-400 dark:text-slate-500">
              <p className="text-xs">No results found for "{query}".</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="bg-slate-50 dark:bg-slate-900/60 p-3 text-[11px] text-right text-slate-400 border-t border-slate-200/60 dark:border-slate-800/60">
          Press <kbd className="font-mono px-1.5 py-0.5 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300">Esc</kbd> to close
        </div>
      </div>
    </div>
  );
};

export default SearchModal;
