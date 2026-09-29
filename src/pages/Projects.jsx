import React from "react";
import Layout from "../components/Layout";
import { useConfig } from "../utils/ConfigContext";
import GithubRepos from "../components/GithubRepos";

const Projects = () => {
  const { currentLang, lang, owner } = useConfig();

  const isNepali = currentLang === "ne";
  const headingTitle = lang.projects?.heading || (isNepali ? "परियोजनाहरू जुन म काम गरिरहेको छु" : "Featured Code & Repositories");
  const githubContact = owner.contacts?.find(c => c.github);
  const githubUsername = githubContact ? githubContact.github : "Dipsanbhusal";

  return (
    <Layout>
      <div className="space-y-10 animate-fade-in-up">

        {/* Projects Hero Banner */}
        <div className="relative rounded-3xl p-8 sm:p-12 text-center overflow-hidden border border-slate-200/80 dark:border-white/10 shadow-xl backdrop-blur-2xl bg-white/70 dark:bg-slate-900/65">
          {/* Ambient Glows */}
          <div className="absolute -top-20 -right-20 w-64 h-64 bg-cyan-500/20 rounded-full blur-3xl pointer-events-none -z-10 animate-pulse-glow"></div>
          <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none -z-10 animate-float"></div>

          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 mb-4 shadow-sm border border-indigo-200/50 dark:border-indigo-800/50">
            <i className="fa fa-code-fork text-2xl"></i>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-3">
            <span className="bg-gradient-to-r from-indigo-600 via-purple-600 to-cyan-500 dark:from-indigo-400 dark:via-purple-400 dark:to-cyan-400 bg-clip-text text-transparent">
              {lang.projects?.title || (isNepali ? "परियोजनाहरू" : "Projects & Engineering")}
            </span>
          </h1>

          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-xl mx-auto leading-relaxed">
            {headingTitle}
          </p>
        </div>

        {/* Live GitHub Repositories Showcase */}
        <div>
          <GithubRepos username={githubUsername} />
        </div>

      </div>
    </Layout>
  );
};

export default Projects;
