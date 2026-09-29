import React from "react";
import { Link } from "react-router-dom";
import Layout from "../components/Layout";
import { useConfig } from "../utils/ConfigContext";

const About = () => {
  const { lang, owner, currentLang, conf } = useConfig();

  const isNepali = currentLang === "ne";
  const greeting = lang.constants?.greetings || (isNepali ? "मेरो ब्लगमा स्वागत छ" : "Welcome to my digital space");
  const greetingSubtext = lang.constants?.greetings_subtext || (isNepali ? "यहाँ देख्दा खुसी लाग्यो।" : "Glad to connect with you.");
  const profileImg = conf.main.side_nav_profile_img_path || "https://avatars.githubusercontent.com/u/139309612?v=4";

  return (
    <Layout>
      <div className="max-w-4xl mx-auto space-y-12 animate-fade-in-up pb-16">

        {/* Hero Profile Banner */}
        <div className="relative rounded-3xl p-8 sm:p-12 text-center overflow-hidden border border-slate-200/80 dark:border-white/10 shadow-2xl backdrop-blur-2xl bg-white/70 dark:bg-slate-900/65">
          {/* Ambient Glows */}
          <div className="absolute -top-20 -right-20 w-64 h-64 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none -z-10 animate-pulse-glow"></div>
          <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-cyan-500/20 rounded-full blur-3xl pointer-events-none -z-10 animate-float"></div>

          {/* Profile Picture with Glowing Ring */}
          <div className="relative inline-block mb-6">
            <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-3xl p-[3px] bg-gradient-to-tr from-indigo-500 via-purple-500 to-cyan-400 shadow-xl mx-auto">
              <img
                src={profileImg}
                alt={owner.brand}
                className="w-full h-full object-cover rounded-[21px] bg-slate-900"
              />
            </div>
            <span className="absolute bottom-1 right-1 w-5 h-5 bg-emerald-500 border-3 border-white dark:border-slate-900 rounded-full shadow-md"></span>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-2">
            <span className="bg-gradient-to-r from-indigo-600 via-purple-600 to-cyan-500 dark:from-indigo-400 dark:via-purple-400 dark:to-cyan-400 bg-clip-text text-transparent">
              {owner.brand}
            </span>
          </h1>

          <p className="text-sm sm:text-base font-semibold text-indigo-600 dark:text-indigo-400 mb-3 tracking-wide">
            {owner.brand_sub_text || (isNepali ? "सफ्टवेयर विकासकर्ता तथा प्रविधि अनुरागी" : "Software Developer & Technology Enthusiast")}
          </p>

          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 italic max-w-md mx-auto">
            {greeting} — {greetingSubtext}
          </p>
        </div>

        {/* Content Grid: Who I Am & Tech Stack */}
        <div className="grid md:grid-cols-2 gap-6 items-stretch">

          {/* Who I Am Card */}
          <section className="glass-card p-6 sm:p-8 rounded-3xl flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-3 mb-5">
                <span className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center text-lg shadow-xs">
                  <i className="fa fa-user-circle-o"></i>
                </span>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                  {isNepali ? "परिचय र उद्देश्य" : "About & Philosophy"}
                </h2>
              </div>

              <div className="space-y-4 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                <p>
                  {isNepali
                    ? "म प्रविधि र कोडिङमा गहिरो रुचि राख्ने विकासकर्ता हुँ। सफ्टवेयर इन्जिनियरिङ, खुला स्रोत परियोजनाहरू, र आधुनिक वेब प्रविधिहरूमा नयाँ प्रयोगहरू गर्न मलाई मन पर्छ।"
                    : "I am a passionate software developer exploring modern web ecosystems, cloud tools, open-source software, and robust system architectures."}
                </p>
                <p>
                  {isNepali
                    ? "यो वेबसाइट मेरो विचार, ज्ञान, अनुसन्धान र कोडिङ यात्रा साझा गर्ने व्यक्तिगत डिजिटल प्रयोगशाला हो।"
                    : "This platform serves as my personal digital workshop — sharing technical deep dives, experiments, practical tutorials, and thoughts."}
                </p>
              </div>
            </div>

            <div className="pt-6 mt-6 border-t border-slate-200/60 dark:border-slate-800/60 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span className="font-mono font-medium">📍 Nepal</span>
              <span className="font-mono font-medium">🚀 Always Building</span>
            </div>
          </section>

          {/* Tech Stack Card */}
          <section className="glass-card p-6 sm:p-8 rounded-3xl flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-3 mb-5">
                <span className="w-10 h-10 rounded-xl bg-cyan-50 dark:bg-cyan-950/60 text-cyan-600 dark:text-cyan-400 flex items-center justify-center text-lg shadow-xs">
                  <i className="fa fa-code"></i>
                </span>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                  {isNepali ? "प्रविधि दक्षता" : "Tech Ecosystem"}
                </h2>
              </div>

              <div className="space-y-3">
                <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60">
                  <i className="fa fa-bolt text-amber-500 w-5 text-center text-lg"></i>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white">Vite & SSG</h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">Next-gen lightning fast frontend build pipeline</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60">
                  <i className="fa fa-superpowers text-indigo-500 w-5 text-center text-lg"></i>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white">React 19 & React Router</h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">State-of-the-art UI components and declarative routing</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60">
                  <i className="fa fa-paint-brush text-cyan-500 w-5 text-center text-lg"></i>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white">Tailwind CSS 4</h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">High-performance utility-first styling with Glassmorphism</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60">
                  <i className="fa fa-github text-purple-500 w-5 text-center text-lg"></i>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white">Git & GitHub Pages</h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">Automated deployment, CI/CD, and version control</p>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Social Connect & Contact Section */}
        <section className="glass-card p-8 rounded-3xl text-center space-y-6">
          <div>
            <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
              {lang.navigation?.contact_header || (isNepali ? "सम्पर्क तथा सामाजिक सञ्जाल" : "Connect & Collaborate")}
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
              {isNepali ? "नयाँ परियोजना वा सल्लाहको लागि मलाई यहाँ सम्पर्क गर्न सक्नुहुन्छ।" : "Feel free to reach out for collaborations, discussions, or questions."}
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-4">
            {owner.contacts && owner.contacts.map((contact, idx) => {
              const key = Object.keys(contact)[0];
              const val = contact[key];
              let href = "#";
              let iconClass = `fa fa-${key}`;

              if (key === "github") href = `https://github.com/${val}`;
              if (key === "email") {
                href = `mailto:${val}`;
                iconClass = "fa fa-envelope";
              }
              if (key === "telegram") {
                href = `https://t.me/${val}`;
                iconClass = "fa fa-telegram";
              }
              if (key === "twitter") {
                href = `https://twitter.com/${val}`;
                iconClass = "fa fa-twitter";
              }

              return (
                <a
                  key={idx}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  className="glass-card px-5 py-3 rounded-2xl flex items-center gap-3 text-slate-700 dark:text-slate-200 hover:text-indigo-600 dark:hover:text-indigo-400 hover:border-indigo-500/50 shadow-xs"
                >
                  <i className={`${iconClass} text-base text-indigo-500`}></i>
                  <span className="text-xs font-bold capitalize">{key}</span>
                  <span className="text-[10px] text-slate-400 font-mono">@{val}</span>
                </a>
              );
            })}
          </div>

          <div className="pt-6 border-t border-slate-200/60 dark:border-slate-800/60 flex items-center justify-center gap-4 text-xs text-slate-500">
            <Link to="/privacy-policy" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors flex items-center gap-1.5">
              <i className="fa fa-shield"></i>
              <span>{isNepali ? "गोपनीयता नीति" : "Privacy Policy"}</span>
            </Link>
          </div>
        </section>

      </div>
    </Layout>
  );
};

export default About;
