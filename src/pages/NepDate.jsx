import React, { useState, useEffect, useMemo } from 'react';
import Layout from '../components/Layout';
import { useConfig } from '../utils/ConfigContext';
import {
  getTodayBS,
  convertADtoBS,
  convertBStoAD,
  getMonthCalendar,
  NEPALI_MONTHS_NP,
  NEPALI_MONTHS_EN,
  DAYS_SHORT_NP,
  DAYS_SHORT_EN,
  toNepaliDigits
} from '../utils/nepaliDateHelper';

const NepDate = () => {
  const { currentLang } = useConfig();
  const isNepali = currentLang === 'ne';

  // Today's Date details
  const today = useMemo(() => getTodayBS(), []);

  // Converter state
  const [activeTab, setActiveTab] = useState('adToBs'); // 'adToBs' | 'bsToAd'
  
  // AD to BS state
  const [adInputDate, setAdInputDate] = useState(() => {
    const now = new Date();
    return now.toISOString().split('T')[0];
  });
  const [adToBsResult, setAdToBsResult] = useState(null);

  // BS to AD state
  const [bsYearInput, setBsYearInput] = useState(today ? today.year : 2083);
  const [bsMonthInput, setBsMonthInput] = useState(today ? today.month : 5);
  const [bsDayInput, setBsDayInput] = useState(today ? today.date : 13);
  const [bsToAdResult, setBsToAdResult] = useState(null);

  // Calendar View state
  const [calYear, setCalYear] = useState(today ? today.year : 2083);
  const [calMonth, setCalMonth] = useState(today ? today.month : 5);
  const [selectedDay, setSelectedDay] = useState(today ? today.date : 13);
  const [copiedText, setCopiedText] = useState('');

  // Initial conversions
  useEffect(() => {
    if (adInputDate) {
      setAdToBsResult(convertADtoBS(adInputDate));
    }
  }, [adInputDate]);

  useEffect(() => {
    setBsToAdResult(convertBStoAD(bsYearInput, bsMonthInput, bsDayInput));
  }, [bsYearInput, bsMonthInput, bsDayInput]);

  // Calendar data
  const calendarData = useMemo(() => {
    return getMonthCalendar(calYear, calMonth);
  }, [calYear, calMonth]);

  const handleCopy = (text) => {
    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(text);
      setCopiedText(text);
      setTimeout(() => setCopiedText(''), 2500);
    }
  };

  const handlePrevMonth = () => {
    if (calMonth === 0) {
      if (calYear > 2000) {
        setCalYear(prev => prev - 1);
        setCalMonth(11);
      }
    } else {
      setCalMonth(prev => prev - 1);
    }
  };

  const handleNextMonth = () => {
    if (calMonth === 11) {
      if (calYear < 2090) {
        setCalYear(prev => prev + 1);
        setCalMonth(0);
      }
    } else {
      setCalMonth(prev => prev + 1);
    }
  };

  const jumpToToday = () => {
    if (today) {
      setCalYear(today.year);
      setCalMonth(today.month);
      setSelectedDay(today.date);
    }
  };

  // Generate Year options (2000 to 2090 BS)
  const bsYearsList = useMemo(() => {
    const years = [];
    for (let y = 2090; y >= 2000; y--) {
      years.push(y);
    }
    return years;
  }, []);

  return (
    <Layout>
      <div className="max-w-5xl mx-auto space-y-10 animate-fade-in-up pb-16">

        {/* HERO BANNER & TODAY'S NEPALI DATE */}
        <section className="relative rounded-3xl p-6 sm:p-10 text-center overflow-hidden border border-slate-200/80 dark:border-white/10 shadow-2xl backdrop-blur-2xl bg-white/75 dark:bg-slate-900/65">
          {/* Ambient Glows */}
          <div className="absolute -top-24 -right-24 w-80 h-80 bg-rose-500/15 dark:bg-rose-500/20 rounded-full blur-3xl pointer-events-none -z-10 animate-pulse-glow"></div>
          <div className="absolute -bottom-24 -left-24 w-80 h-80 bg-amber-500/15 dark:bg-amber-500/20 rounded-full blur-3xl pointer-events-none -z-10 animate-float"></div>

          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border border-rose-200/60 dark:border-rose-800/60 shadow-xs mb-4">
            <i className="fa fa-calendar-check-o text-rose-500"></i>
            <span>{isNepali ? "नेपाली राष्ट्रिय संवत् पात्रो" : "Bikram Sambat (BS) Calendar"}</span>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-slate-900 dark:text-white tracking-tight mb-3">
            <span className="bg-gradient-to-r from-rose-600 via-purple-600 to-indigo-600 dark:from-rose-400 dark:via-purple-400 dark:to-indigo-300 bg-clip-text text-transparent">
              {isNepali ? "बिक्रम पात्रो र मिति रूपान्तरण" : "Bikram Calendar & Date Converter"}
            </span>
          </h1>

          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-xl mx-auto mb-6">
            {isNepali
              ? "नेपाली पात्रो (वि.सं.) र ग्रेगोरियन क्यालेन्डर (ई.सं.) बीच सहजै मिति रूपान्तरण गर्नुहोस् र आजको नेपाली मिति हेर्नुहोस्।"
              : "Effortlessly convert dates between Bikram Sambat (BS) and Gregorian (AD) with real-time accuracy and interactive monthly calendar."}
          </p>

          {/* Today's Date Spotlight Card */}
          {today && (
            <div className="max-w-2xl mx-auto p-5 sm:p-7 rounded-2xl bg-gradient-to-tr from-slate-50/90 via-white/80 to-rose-50/50 dark:from-slate-800/90 dark:via-slate-800/60 dark:to-rose-950/30 border border-rose-200/60 dark:border-rose-900/50 shadow-lg">
              <div className="text-xs font-bold uppercase tracking-widest text-rose-600 dark:text-rose-400 mb-2 font-mono">
                {isNepali ? "• आजको नेपाली मिति •" : "• TODAY IN BIKRAM SAMBAT •"}
              </div>

              <div className="text-2xl sm:text-4xl font-extrabold text-slate-900 dark:text-white mb-2 tracking-tight">
                {today.formattedNp}
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300 font-medium mb-4">
                <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-700/80 font-mono">
                  {today.formattedEn}
                </span>
                <span className="opacity-40">•</span>
                <span className="px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 font-mono">
                  AD: {today.formattedAd}
                </span>
              </div>

              <div className="flex items-center justify-center gap-3">
                <button
                  onClick={() => handleCopy(today.formattedNp)}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:text-rose-600 dark:hover:text-rose-400 border border-slate-200 dark:border-slate-700 shadow-xs hover:shadow transition-all flex items-center gap-1.5"
                >
                  <i className={`fa ${copiedText === today.formattedNp ? 'fa-check text-emerald-500' : 'fa-copy'}`}></i>
                  <span>{copiedText === today.formattedNp ? (isNepali ? "कपी भयो!" : "Copied!") : (isNepali ? "नेपाली मिति कपी" : "Copy BS Date")}</span>
                </button>
                <button
                  onClick={() => handleCopy(today.standardBs)}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:text-indigo-600 dark:hover:text-indigo-400 border border-slate-200 dark:border-slate-700 shadow-xs hover:shadow transition-all flex items-center gap-1.5 font-mono"
                >
                  <i className={`fa ${copiedText === today.standardBs ? 'fa-check text-emerald-500' : 'fa-code'}`}></i>
                  <span>{copiedText === today.standardBs ? "Copied!" : today.standardBs}</span>
                </button>
              </div>
            </div>
          )}
        </section>

        {/* DATE CONVERTER & MONTHLY CALENDAR GRID */}
        <div className="grid lg:grid-cols-12 gap-8 items-start">

          {/* LEFT COLUMN: DATE CONVERTER TOOL (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            <div className="glass-card p-6 sm:p-7 rounded-3xl space-y-6 shadow-xl">
              
              {/* Tool Header */}
              <div className="flex items-center justify-between pb-3 border-b border-slate-200/60 dark:border-slate-800/60">
                <div className="flex items-center gap-2.5">
                  <span className="w-8 h-8 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center text-sm shadow-xs">
                    <i className="fa fa-exchange"></i>
                  </span>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                    {isNepali ? "मिति रूपान्तरण" : "Date Converter"}
                  </h2>
                </div>
              </div>

              {/* Tab Selector */}
              <div className="grid grid-cols-2 p-1 rounded-2xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200/60 dark:border-slate-700/60 text-xs font-bold">
                <button
                  onClick={() => setActiveTab('adToBs')}
                  className={`py-2 px-3 rounded-xl transition-all duration-200 flex items-center justify-center gap-1.5 ${
                    activeTab === 'adToBs'
                      ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 shadow-xs font-black'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <i className="fa fa-arrow-right text-[10px]"></i>
                  <span>{isNepali ? "AD ➔ BS (वि.सं.)" : "AD to BS"}</span>
                </button>

                <button
                  onClick={() => setActiveTab('bsToAd')}
                  className={`py-2 px-3 rounded-xl transition-all duration-200 flex items-center justify-center gap-1.5 ${
                    activeTab === 'bsToAd'
                      ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 shadow-xs font-black'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <i className="fa fa-arrow-right text-[10px]"></i>
                  <span>{isNepali ? "BS ➔ AD (ई.सं.)" : "BS to AD"}</span>
                </button>
              </div>

              {/* TAB 1: AD to BS Content */}
              {activeTab === 'adToBs' && (
                <div className="space-y-5 animate-fade-in">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">
                      {isNepali ? "ग्रेगोरियन मिति (AD Date) छान्नुहोस्:" : "Select Gregorian (AD) Date:"}
                    </label>
                    <input
                      type="date"
                      value={adInputDate}
                      onChange={(e) => setAdInputDate(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono shadow-xs"
                    />
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => setAdInputDate(new Date().toISOString().split('T')[0])}
                      className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-indigo-50 hover:text-indigo-600 transition-colors"
                    >
                      {isNepali ? "आजको मिति" : "Today"}
                    </button>
                  </div>

                  {/* AD to BS Result Box */}
                  {adToBsResult && adToBsResult.success && (
                    <div className="p-4 sm:p-5 rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-200/60 dark:border-indigo-800/60 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300 font-mono">
                          {isNepali ? "बिक्रम संवत् (वि.सं.) नतिजा:" : "Bikram Sambat Result:"}
                        </span>
                        <span className="text-[11px] font-mono bg-white dark:bg-slate-800 px-2 py-0.5 rounded text-indigo-600 dark:text-indigo-400 font-bold">
                          {adToBsResult.standardBs}
                        </span>
                      </div>

                      <div className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                        {adToBsResult.formattedNp}
                      </div>

                      <div className="text-xs text-slate-600 dark:text-slate-300 font-medium">
                        {adToBsResult.formattedEn}
                      </div>

                      <div className="pt-2 border-t border-indigo-200/50 dark:border-indigo-900/50 flex items-center justify-between text-xs">
                        <span className="text-slate-500 dark:text-slate-400">
                          {isNepali ? "बार:" : "Day:"} <strong className="text-slate-800 dark:text-slate-200">{adToBsResult.dayNameNp}</strong>
                        </span>
                        <button
                          onClick={() => handleCopy(adToBsResult.formattedNp)}
                          className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
                        >
                          <i className="fa fa-copy"></i>
                          <span>{copiedText === adToBsResult.formattedNp ? "Copied!" : (isNepali ? "कपी" : "Copy")}</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {adToBsResult && !adToBsResult.success && (
                    <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 text-rose-600 text-xs">
                      {isNepali ? "अमान्य मिति वा समर्थित दायराभन्दा बाहिर (१९४३ देखि २०३३ ई.सं.)।" : "Invalid date or out of supported range."}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 2: BS to AD Content */}
              {activeTab === 'bsToAd' && (
                <div className="space-y-5 animate-fade-in">
                  <div className="grid grid-cols-3 gap-2 sm:gap-3">
                    {/* BS Year */}
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                        {isNepali ? "वर्ष (Year)" : "Year (BS)"}
                      </label>
                      <select
                        value={bsYearInput}
                        onChange={(e) => setBsYearInput(Number(e.target.value))}
                        className="w-full px-2.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-xs font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      >
                        {bsYearsList.map(yr => (
                          <option key={yr} value={yr}>
                            {yr} {isNepali ? `(${toNepaliDigits(yr)})` : ''}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* BS Month */}
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                        {isNepali ? "महिना (Month)" : "Month"}
                      </label>
                      <select
                        value={bsMonthInput}
                        onChange={(e) => setBsMonthInput(Number(e.target.value))}
                        className="w-full px-2 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      >
                        {NEPALI_MONTHS_NP.map((mName, idx) => (
                          <option key={idx} value={idx}>
                            {isNepali ? `${toNepaliDigits(idx + 1)}. ${mName}` : `${idx + 1}. ${NEPALI_MONTHS_EN[idx]}`}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* BS Day */}
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                        {isNepali ? "गते (Day)" : "Day"}
                      </label>
                      <select
                        value={bsDayInput}
                        onChange={(e) => setBsDayInput(Number(e.target.value))}
                        className="w-full px-2 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-xs font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      >
                        {Array.from({ length: 32 }, (_, i) => i + 1).map(d => (
                          <option key={d} value={d}>
                            {d} {isNepali ? `(${toNepaliDigits(d)})` : ''}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* BS to AD Result Box */}
                  {bsToAdResult && bsToAdResult.success && (
                    <div className="p-4 sm:p-5 rounded-2xl bg-purple-50/70 dark:bg-purple-950/40 border border-purple-200/60 dark:border-purple-800/60 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-purple-700 dark:text-purple-300 font-mono">
                          {isNepali ? "ईस्वी संवत् (AD) नतिजा:" : "Gregorian (AD) Result:"}
                        </span>
                        <span className="text-[11px] font-mono bg-white dark:bg-slate-800 px-2 py-0.5 rounded text-purple-600 dark:text-purple-400 font-bold">
                          {bsToAdResult.adDateString}
                        </span>
                      </div>

                      <div className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                        {bsToAdResult.formattedAd}
                      </div>

                      <div className="text-xs text-slate-600 dark:text-slate-300 font-medium">
                        {bsToAdResult.formattedAdNp}
                      </div>

                      <div className="pt-2 border-t border-purple-200/50 dark:border-purple-900/50 flex items-center justify-between text-xs">
                        <span className="text-slate-500 dark:text-slate-400">
                          {isNepali ? "वार:" : "Day of Week:"} <strong className="text-slate-800 dark:text-slate-200">{bsToAdResult.dayNameNp} ({bsToAdResult.dayNameEn})</strong>
                        </span>
                        <button
                          onClick={() => handleCopy(bsToAdResult.formattedAd)}
                          className="text-xs font-bold text-purple-600 dark:text-purple-400 hover:underline flex items-center gap-1"
                        >
                          <i className="fa fa-copy"></i>
                          <span>{copiedText === bsToAdResult.formattedAd ? "Copied!" : (isNepali ? "कपी" : "Copy")}</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {bsToAdResult && !bsToAdResult.success && (
                    <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 text-rose-600 text-xs">
                      {isNepali ? "छानिएको महिनामा यो गते उपलब्ध छैन वा मिति अमान्य छ।" : "Invalid BS date or date does not exist in this month."}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Cultural Information Card */}
            <div className="glass-card p-6 rounded-3xl space-y-3 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              <h3 className="font-bold text-slate-900 dark:text-white text-sm flex items-center gap-2">
                <i className="fa fa-info-circle text-indigo-500"></i>
                <span>{isNepali ? "बिक्रम संवत् बारे जानकारी" : "About Bikram Sambat"}</span>
              </h3>
              <p>
                {isNepali
                  ? "बिक्रम संवत् (वि.सं.) नेपालको आधिकारिक र राष्ट्रिय क्यालेन्डर हो। यो ईस्वी संवत् (AD) भन्दा करिब ५६ वर्ष ८ महिना अगाडि छ।"
                  : "Bikram Sambat (BS) is the official historic and national calendar of Nepal. It is approximately 56 years and 8.5 months ahead of the Gregorian calendar."}
              </p>
              <p>
                {isNepali
                  ? "यसमा महिनाहरू वैशाखदेखि सुरु भएर चैतमा समाप्त हुन्छन्। सौर्य गति अनुसार महिनाहरू २९ देखि ३२ दिनसम्मका हुन्छन्।"
                  : "Months begin in mid-April (Baisakh) and vary dynamically between 29 to 32 days depending on the solar transit of the sun."}
              </p>
            </div>
          </div>

          {/* RIGHT COLUMN: MONTHLY BIKRAM CALENDAR GRID (7 cols) */}
          <div className="lg:col-span-7">
            <div className="glass-card p-6 sm:p-8 rounded-3xl space-y-6 shadow-xl">

              {/* Calendar Navigation Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200/60 dark:border-slate-800/60">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center text-lg shadow-xs">
                    <i className="fa fa-calendar"></i>
                  </div>
                  <div>
                    <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                      {calendarData ? (isNepali ? `${calendarData.monthNameNp} ${toNepaliDigits(calYear)}` : `${calendarData.monthNameEn} ${calYear}`) : ''}
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                      {isNepali ? "मासिक पात्रो तालिका" : "Monthly Calendar View"}
                    </p>
                  </div>
                </div>

                {/* Month Jump Controls */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={jumpToToday}
                    className="px-3 py-1.5 rounded-xl text-xs font-bold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 transition-colors border border-indigo-200/50 dark:border-indigo-800/50"
                  >
                    {isNepali ? "आज" : "Today"}
                  </button>

                  <div className="flex items-center bg-slate-100 dark:bg-slate-800 rounded-xl p-0.5 border border-slate-200 dark:border-slate-700">
                    <button
                      onClick={handlePrevMonth}
                      className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700 transition-colors"
                      title="Previous Month"
                    >
                      <i className="fa fa-chevron-left text-xs"></i>
                    </button>
                    <button
                      onClick={handleNextMonth}
                      className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700 transition-colors"
                      title="Next Month"
                    >
                      <i className="fa fa-chevron-right text-xs"></i>
                    </button>
                  </div>
                </div>
              </div>

              {/* Year & Month Fast Selectors */}
              <div className="flex flex-wrap items-center gap-3">
                <select
                  value={calYear}
                  onChange={(e) => setCalYear(Number(e.target.value))}
                  className="px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-slate-200"
                >
                  {bsYearsList.map(y => (
                    <option key={y} value={y}>
                      {y} {isNepali ? `(${toNepaliDigits(y)})` : ''}
                    </option>
                  ))}
                </select>

                <select
                  value={calMonth}
                  onChange={(e) => setCalMonth(Number(e.target.value))}
                  className="px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-slate-200"
                >
                  {NEPALI_MONTHS_NP.map((m, idx) => (
                    <option key={idx} value={idx}>
                      {isNepali ? `${toNepaliDigits(idx + 1)}. ${m}` : `${idx + 1}. ${NEPALI_MONTHS_EN[idx]}`}
                    </option>
                  ))}
                </select>
              </div>

              {/* 7-DAY CALENDAR GRID */}
              {calendarData && calendarData.success && (
                <div className="space-y-2">
                  {/* Day Headers */}
                  <div className="grid grid-cols-7 gap-1 text-center font-bold text-xs pb-2 border-b border-slate-200/50 dark:border-slate-800/50">
                    {(isNepali ? DAYS_SHORT_NP : DAYS_SHORT_EN).map((dayName, idx) => (
                      <div
                        key={idx}
                        className={`py-1.5 rounded-lg ${
                          idx === 6 ? 'text-rose-600 dark:text-rose-400 font-black' : 'text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        {dayName}
                      </div>
                    ))}
                  </div>

                  {/* Days Matrix */}
                  <div className="grid grid-cols-7 gap-1 sm:gap-2 text-center">
                    {/* Empty cells before month begins */}
                    {Array.from({ length: calendarData.firstDayOfWeek }).map((_, idx) => (
                      <div key={`empty-${idx}`} className="h-14 sm:h-16 rounded-xl bg-slate-50/30 dark:bg-slate-900/20 border border-transparent"></div>
                    ))}

                    {/* Active days in this month */}
                    {calendarData.days.map((item) => {
                      const isToday = today && today.year === calYear && today.month === calMonth && today.date === item.bsDate;
                      const isSelected = selectedDay === item.bsDate;
                      const isSaturday = item.dayOfWeek === 6;

                      return (
                        <button
                          key={item.bsDate}
                          onClick={() => setSelectedDay(item.bsDate)}
                          className={`h-14 sm:h-16 rounded-2xl p-1 sm:p-2 flex flex-col justify-between items-center transition-all duration-200 relative group ${
                            isToday
                              ? 'bg-rose-600 text-white shadow-lg shadow-rose-600/30 font-bold ring-2 ring-rose-400 scale-[1.03]'
                              : isSelected
                              ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30 font-bold scale-[1.02]'
                              : 'bg-white/60 dark:bg-slate-800/60 hover:bg-indigo-50/80 dark:hover:bg-slate-700/80 border border-slate-200/50 dark:border-slate-700/50'
                          }`}
                        >
                          {/* BS Date (Large) */}
                          <span className={`text-sm sm:text-base font-extrabold ${
                            isToday || isSelected ? 'text-white' : isSaturday ? 'text-rose-600 dark:text-rose-400' : 'text-slate-900 dark:text-white'
                          }`}>
                            {isNepali ? item.bsDateNp : item.bsDate}
                          </span>

                          {/* Gregorian Date (Small) */}
                          <span className={`text-[10px] sm:text-[11px] font-mono leading-none ${
                            isToday || isSelected ? 'text-white/80' : 'text-slate-400 dark:text-slate-500'
                          }`}>
                            {item.adDate}
                          </span>

                          {/* Today marker dot */}
                          {isToday && (
                            <span className="absolute -top-1 -right-1 w-3 h-3 bg-amber-400 rounded-full border-2 border-white shadow-xs"></span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Selected Day Inspector */}
              {selectedDay && (
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200/70 dark:border-slate-700/70 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div>
                    <span className="text-slate-500 dark:text-slate-400">{isNepali ? "छानिएको मिति:" : "Selected Date:"}</span>{' '}
                    <strong className="text-slate-900 dark:text-white text-sm">
                      {toNepaliDigits(calYear)} {calendarData?.monthNameNp} {toNepaliDigits(selectedDay)}
                    </strong>{' '}
                    <span className="text-slate-500">
                      ({selectedDay} {calendarData?.monthNameEn} {calYear})
                    </span>
                  </div>

                  <button
                    onClick={() => {
                      const dayStr = `${toNepaliDigits(calYear)} ${calendarData?.monthNameNp} ${toNepaliDigits(selectedDay)}`;
                      handleCopy(dayStr);
                    }}
                    className="px-3 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 hover:underline font-bold"
                  >
                    <i className="fa fa-copy mr-1"></i>
                    {copiedText ? "Copied!" : (isNepali ? "मिति कपी" : "Copy")}
                  </button>
                </div>
              )}

            </div>
          </div>

        </div>

      </div>
    </Layout>
  );
};

export default NepDate;
