import pkg from 'nepali-date-converter';

const NepaliDate = pkg.default || pkg;

export const NEPALI_MONTHS_NP = [
  'वैशाख', 'जेठ', 'असार', 'साउन', 'भदौ', 'असोज',
  'कात्तिक', 'मंसिर', 'पुस', 'माघ', 'फागुन', 'चैत'
];

export const NEPALI_MONTHS_EN = [
  'Baisakh', 'Jestha', 'Asar', 'Shrawan', 'Bhadra', 'Ashwin',
  'Kartik', 'Mangsir', 'Poush', 'Magh', 'Falgun', 'Chaitra'
];

export const DAYS_NP = [
  'आइतबार', 'सोमबार', 'मंगलबार', 'बुधबार', 'बिहीबार', 'शुक्रबार', 'शनिबार'
];

export const DAYS_EN = [
  'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'
];

export const DAYS_SHORT_NP = ['आइत', 'सोम', 'मङ्गल', 'बुध', 'बिही', 'शुक्र', 'शनि'];
export const DAYS_SHORT_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

// Convert Western digits (0-9) to Nepali Unicode numerals (०-९)
export const toNepaliDigits = (num) => {
  if (num === null || num === undefined) return '';
  const nepaliNumbers = ['०', '१', '२', '३', '४', '५', '६', '७', '८', '९'];
  return String(num).replace(/[0-9]/g, (digit) => nepaliNumbers[Number(digit)]);
};

// Convert Nepali Unicode numerals (०-९) to Western digits (0-9)
export const toEnglishDigits = (str) => {
  if (!str) return '';
  const nepaliNumbers = ['०', '१', '२', '३', '४', '५', '६', '७', '८', '९'];
  return String(str).replace(/[०-९]/g, (digit) => nepaliNumbers.indexOf(digit).toString());
};

// Get today's comprehensive Nepali date info
export const getTodayBS = () => {
  try {
    const today = new NepaliDate();
    const jsDate = today.toJsDate();
    const bsYear = today.getYear();
    const bsMonth = today.getMonth(); // 0-indexed (0 = Baisakh)
    const bsDate = today.getDate();
    const dayOfWeek = today.getDay(); // 0 = Sunday

    return {
      year: bsYear,
      month: bsMonth,
      date: bsDate,
      dayOfWeek,
      monthNameNp: NEPALI_MONTHS_NP[bsMonth],
      monthNameEn: NEPALI_MONTHS_EN[bsMonth],
      dayNameNp: DAYS_NP[dayOfWeek],
      dayNameEn: DAYS_EN[dayOfWeek],
      formattedNp: `${toNepaliDigits(bsYear)} ${NEPALI_MONTHS_NP[bsMonth]} ${toNepaliDigits(bsDate)}, ${DAYS_NP[dayOfWeek]}`,
      formattedEn: `${bsDate} ${NEPALI_MONTHS_EN[bsMonth]} ${bsYear}, ${DAYS_EN[dayOfWeek]}`,
      shortFormattedNp: `${toNepaliDigits(bsDate)} ${NEPALI_MONTHS_NP[bsMonth]} ${toNepaliDigits(bsYear)}`,
      shortFormattedEn: `${bsDate} ${NEPALI_MONTHS_EN[bsMonth]} ${bsYear}`,
      standardBs: `${bsYear}-${String(bsMonth + 1).padStart(2, '0')}-${String(bsDate).padStart(2, '0')}`,
      adDate: jsDate,
      formattedAd: jsDate.toLocaleDateString('en-US', {
        weekday: 'short',
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      })
    };
  } catch (e) {
    console.error('Error getting today BS date:', e);
    return null;
  }
};

// Convert Gregorian Date (AD) to Bikram Sambat (BS)
export const convertADtoBS = (adDateInput) => {
  try {
    const dateObj = typeof adDateInput === 'string' ? new Date(adDateInput) : adDateInput;
    if (isNaN(dateObj.getTime())) {
      throw new Error('Invalid AD Date');
    }

    const nepaliDate = new NepaliDate(dateObj);
    const bsYear = nepaliDate.getYear();
    const bsMonth = nepaliDate.getMonth(); // 0-indexed
    const bsDate = nepaliDate.getDate();
    const dayOfWeek = nepaliDate.getDay();

    return {
      success: true,
      bsYear,
      bsMonth,
      bsDate,
      dayOfWeek,
      monthNameNp: NEPALI_MONTHS_NP[bsMonth],
      monthNameEn: NEPALI_MONTHS_EN[bsMonth],
      dayNameNp: DAYS_NP[dayOfWeek],
      dayNameEn: DAYS_EN[dayOfWeek],
      formattedNp: `${toNepaliDigits(bsYear)} ${NEPALI_MONTHS_NP[bsMonth]} ${toNepaliDigits(bsDate)}, ${DAYS_NP[dayOfWeek]}`,
      formattedEn: `${bsDate} ${NEPALI_MONTHS_EN[bsMonth]} ${bsYear}, ${DAYS_EN[dayOfWeek]}`,
      standardBs: `${bsYear}-${String(bsMonth + 1).padStart(2, '0')}-${String(bsDate).padStart(2, '0')}`,
      adDateString: dateObj.toISOString().split('T')[0]
    };
  } catch (err) {
    return { success: false, error: err.message };
  }
};

// Convert Bikram Sambat (BS) to Gregorian Date (AD)
export const convertBStoAD = (bsYear, bsMonth, bsDate) => {
  try {
    const y = parseInt(bsYear, 10);
    const m = parseInt(bsMonth, 10); // 0-indexed (0 to 11)
    const d = parseInt(bsDate, 10);

    if (isNaN(y) || isNaN(m) || isNaN(d) || y < 2000 || y > 2090 || m < 0 || m > 11 || d < 1 || d > 32) {
      throw new Error('Date is outside valid range (2000 - 2090 BS)');
    }

    const nepaliDate = new NepaliDate(y, m, d);
    const jsDate = nepaliDate.toJsDate();

    if (isNaN(jsDate.getTime())) {
      throw new Error('Invalid BS Date calculation');
    }

    const dayOfWeek = jsDate.getDay();

    return {
      success: true,
      adDate: jsDate,
      adDateString: jsDate.toISOString().split('T')[0],
      formattedAd: jsDate.toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      }),
      formattedAdNp: jsDate.toLocaleDateString('ne-NP', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      }),
      dayOfWeek,
      dayNameEn: DAYS_EN[dayOfWeek],
      dayNameNp: DAYS_NP[dayOfWeek],
      bsYear: y,
      bsMonth: m,
      bsDate: d
    };
  } catch (err) {
    return { success: false, error: err.message };
  }
};

// Get days count and start day for a given BS Month to render month calendar
export const getMonthCalendar = (bsYear, bsMonth) => {
  try {
    const y = parseInt(bsYear, 10);
    const m = parseInt(bsMonth, 10); // 0 to 11

    // Find starting day of week for day 1
    const firstDay = new NepaliDate(y, m, 1);
    const firstDayOfWeek = firstDay.getDay(); // 0 = Sunday

    // Find number of days in this month by testing days until month rolls over
    let daysInMonth = 28;
    while (daysInMonth <= 32) {
      const testDate = new NepaliDate(y, m, daysInMonth + 1);
      if (testDate.getMonth() !== m) {
        break;
      }
      daysInMonth++;
    }

    const days = [];
    for (let day = 1; day <= daysInMonth; day++) {
      const nDate = new NepaliDate(y, m, day);
      const adDate = nDate.toJsDate();
      days.push({
        bsDate: day,
        bsDateNp: toNepaliDigits(day),
        dayOfWeek: nDate.getDay(),
        adDate: adDate.getDate(),
        adMonth: adDate.getMonth() + 1,
        fullAdDate: adDate.toISOString().split('T')[0]
      });
    }

    return {
      success: true,
      bsYear: y,
      bsMonth: m,
      firstDayOfWeek,
      daysInMonth,
      days,
      monthNameNp: NEPALI_MONTHS_NP[m],
      monthNameEn: NEPALI_MONTHS_EN[m]
    };
  } catch (err) {
    return { success: false, error: err.message };
  }
};
