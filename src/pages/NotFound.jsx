import React from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/Layout';

const NotFound = () => {
  return (
    <Layout>
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4 animate-fade-in-up">
        <div className="glass-card p-10 sm:p-14 rounded-3xl max-w-lg mx-auto border border-slate-200/80 dark:border-white/10 shadow-2xl">
          <span className="text-7xl sm:text-8xl font-black bg-gradient-to-r from-indigo-500 via-purple-500 to-cyan-500 bg-clip-text text-transparent font-mono">
            404
          </span>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-4 mb-2">
            Page Not Found
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mb-8 leading-relaxed">
            The page you are looking for doesn't exist, may have moved, or the link might be broken.
          </p>
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white rounded-2xl text-xs font-bold transition-all shadow-lg shadow-indigo-500/25"
          >
            <i className="fa fa-home"></i>
            <span>Return to Home</span>
          </Link>
        </div>
      </div>
    </Layout>
  );
};

export default NotFound;
