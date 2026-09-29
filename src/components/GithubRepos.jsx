import React, { useEffect, useState } from 'react';

const LANGUAGE_COLORS = {
  JavaScript: '#f1e05a',
  TypeScript: '#3178c6',
  HTML: '#e34c26',
  CSS: '#563d7c',
  Python: '#3572A5',
  Rust: '#dea584',
  Go: '#00ADD8',
  'C++': '#f34b7d',
  C: '#555555',
  Java: '#b07219',
  Shell: '#89e051',
  Vue: '#41b883',
  Dart: '#00B4AB',
};

const GithubRepos = ({ username = "Dipsanbhusal" }) => {
  const [repos, setRepos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch(`https://api.github.com/users/${username}/repos?sort=updated&per_page=12`)
      .then(res => {
        if (!res.ok) throw new Error("API Limit or Network Error");
        return res.json();
      })
      .then(data => {
        if (Array.isArray(data)) {
          // Sort by stargazers then updated
          const sorted = [...data].sort((a, b) => b.stargazers_count - a.stargazers_count);
          setRepos(sorted);
        } else {
          setRepos([]);
        }
        setLoading(false);
      })
      .catch(err => {
        console.error("Failed to fetch repos", err);
        setError(true);
        setLoading(false);
      });
  }, [username]);

  if (loading) return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {[1, 2, 3, 4].map(n => (
        <div key={n} className="glass-card p-5 rounded-2xl animate-pulse space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-slate-200 dark:bg-slate-800"></div>
            <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-1/2"></div>
          </div>
          <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded w-3/4"></div>
          <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded w-1/3"></div>
        </div>
      ))}
    </div>
  );

  if (error || repos.length === 0) return (
    <div className="text-center p-12 glass-card rounded-2xl border border-dashed border-slate-300 dark:border-slate-800 text-slate-500 dark:text-slate-400">
      <i className="fa fa-github text-4xl mb-3 text-slate-400"></i>
      <p className="font-medium text-base mb-2">Repositories unavailable</p>
      <a
        href={`https://github.com/${username}`}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
      >
        <span>View profile on GitHub</span>
        <i className="fa fa-external-link"></i>
      </a>
    </div>
  );

  const ownerLink = repos[0]?.owner?.html_url || `https://github.com/${username}`;
  const avatarUrl = repos[0]?.owner?.avatar_url;

  return (
    <div className="space-y-6">

      {/* GitHub Account Header Pill */}
      <div className="glass-card p-4 rounded-2xl flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          {avatarUrl && (
            <img
              src={avatarUrl}
              alt={username}
              className="w-11 h-11 rounded-xl border border-indigo-500/30 shadow-sm"
            />
          )}
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-slate-900 dark:text-white text-base">
                {username}
              </h3>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800">
                GitHub Verified
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {repos.length} Public Repositories Loaded
            </p>
          </div>
        </div>

        <a
          href={`${ownerLink}?tab=repositories`}
          target="_blank"
          rel="noopener noreferrer"
          className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:opacity-90 transition-opacity flex items-center gap-2 shadow-xs"
        >
          <i className="fa fa-github"></i>
          <span>Follow on GitHub</span>
          <i className="fa fa-external-link text-[10px]"></i>
        </a>
      </div>

      {/* Repos Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {repos.map(repo => {
          const langColor = repo.language ? (LANGUAGE_COLORS[repo.language] || '#6366f1') : null;
          return (
            <a
              key={repo.id}
              href={repo.html_url}
              target="_blank"
              rel="noopener noreferrer"
              className="glass-card p-5 rounded-2xl flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-2.5">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                      <i className={`fa ${repo.fork ? 'fa-code-fork' : 'fa-folder-open-o'} text-sm`}></i>
                    </span>
                    <h4 className="font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors truncate text-base">
                      {repo.name}
                    </h4>
                  </div>
                  <i className="fa fa-arrow-up-right-from-square text-xs text-slate-400 group-hover:text-indigo-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"></i>
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed mb-4">
                  {repo.description || "No description provided for this repository."}
                </p>
              </div>

              {/* Meta: Language, Stars, Forks */}
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 pt-3 border-t border-slate-100 dark:border-slate-800/80">
                <div className="flex items-center gap-3">
                  {repo.language && (
                    <span className="flex items-center gap-1.5 font-medium">
                      <span
                        className="w-2.5 h-2.5 rounded-full"
                        style={{ backgroundColor: langColor }}
                      ></span>
                      {repo.language}
                    </span>
                  )}
                  {repo.stargazers_count > 0 && (
                    <span className="flex items-center gap-1">
                      <i className="fa fa-star text-amber-400"></i>
                      {repo.stargazers_count}
                    </span>
                  )}
                  {repo.forks_count > 0 && (
                    <span className="flex items-center gap-1">
                      <i className="fa fa-code-fork"></i>
                      {repo.forks_count}
                    </span>
                  )}
                </div>

                <span className="text-[11px] font-mono opacity-70" suppressHydrationWarning>
                  {new Date(repo.updated_at).toLocaleDateString()}
                </span>
              </div>
            </a>
          );
        })}
      </div>

    </div>
  );
};

export default GithubRepos;
