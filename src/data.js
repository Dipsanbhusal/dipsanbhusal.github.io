/*
 * INSTRUCTIONS: HOW TO ADD A NEW LANGUAGE
 *
 * 1. Add your language code (e.g., "es", "fr") to `conf.main.language_switch_lang_list`.
 * 2. Add translation strings for your language in `owner` and `lang` objects below.
 * 3. Create a folder `src/posts/[lang_code]/_posts` and place markdown files there.
 *    Example: src/posts/es/_posts/my-post.md
 *    (English posts should go in src/posts/en/_posts/)
 */
export const conf = {
  main: {
    brand_replace: "$site_brand",
    greetings_replace: "$site_greetings",
    welcome_replace: "$site_welcome",
    language_switch_lang_list: ["en", "ne"],
    side_and_top_nav_buttons: [
      { key: "home", icon: "fa fa-home" },
      { key: "post-list", icon: "fa fa-pencil-square-o" },
      { key: "archives", icon: "fa fa-archive" },
      { key: "projects", icon: "fa fa-cog" },
      { key: "nepdate", icon: "fa fa-calendar" },
      { key: "links", icon: "fa fa-link" },
      { key: "privacy-policy", icon: "fa fa-shield" },
      { key: "about", icon: "fa fa-user-o" }
    ],
    side_nav_profile_img_path: "https://avatars.githubusercontent.com/u/139309612?v=4",
    contacts: true
  }
};

export const owner = {
  en: {
    brand: "Dipsan Bhusal",
    brand_sub_text: "BBS Scholar | Business & Technology Enthusiast",
    home: {
      top_header_line1: "Thoughts, Notes & Experiments",
      top_header_line2: "A personal digital space for business studies, technology and ideas"
    },
    contacts: [
      { github: "Dipsanbhusal" }
    ],
    education: [
      {
        level: "Bachelor's Degree",
        degree: "Bachelor of Business Studies (BBS)",
        institution: "Prithvi Narayan Campus (Tribhuvan University)",
        location: "Bagar, Pokhara",
        duration: "2083 BS – Present",
        status: "Currently Studying",
        badge: "In Progress",
        details: "Specializing in business management, accounting principles, financial markets, and economic dynamics.",
        icon: "fa fa-graduation-cap"
      },
      {
        level: "+2 / Higher Secondary (SLC)",
        degree: "+2 Management (Commerce)",
        institution: "Shree Chandra Secondary School",
        location: "Bihadi, Parbat",
        duration: "2081 – 2083 BS",
        grade: "3.23 GPA",
        badge: "Graduated",
        honors: "Municipality Topper (Boys) — Bihadi Rural Municipality",
        details: "Major subjects: Accountancy, Business Studies, and Economics.",
        icon: "fa fa-university"
      },
      {
        level: "Secondary Education Examination (SEE)",
        degree: "Secondary Level (SEE)",
        institution: "Secondary School",
        location: "Nepal",
        duration: "2081 BS",
        grade: "3.20 GPA",
        badge: "Completed",
        details: "Major Focus: Economics with foundational business and social studies.",
        icon: "fa fa-book"
      }
    ]
  },
  ne: {
    brand: "दिप्सन भुसाल",
    brand_sub_text: "बीबीएस विद्यार्थी | व्यवसाय तथा प्रविधि अनुरागी",
    home: {
      top_header_line1: "विचार, टिप्पणी र प्रविधि",
      top_header_line2: "मेरो व्यक्तिगत डिजिटल डायरी — व्यवसाय, प्रविधि र सिकाइका अनुभवहरू"
    },
    contacts: [
      { github: "Dipsanbhusal" }
    ],
    education: [
      {
        level: "स्नातक तह (Bachelor's)",
        degree: "ब्याचलर्स इन बिजनेस स्टडिज (BBS)",
        institution: "पृथ्वीनारायण क्याम्पस (त्रिभुवन विश्वविद्यालय)",
        location: "बगर, पोखरा",
        duration: "२०८३ – हालसम्म",
        status: "हाल अध्ययनरत",
        badge: "अध्ययनरत",
        details: "व्यवसाय व्यवस्थापन, वित्तीय विश्लेषण, लेखा र आर्थिक सिद्धान्तहरूको गहन अध्ययन।",
        icon: "fa fa-graduation-cap"
      },
      {
        level: "+२ / उच्च माध्यमिक तह",
        degree: "+२ व्यवस्थापन (Management)",
        institution: "श्री चन्द्र माध्यमिक विद्यालय",
        location: "विहादी, पर्वत",
        duration: "२०८१ – २०८३",
        grade: "३.२३ GPA",
        badge: "उत्तीर्ण",
        honors: "विहादी गाउँपालिका छात्रतर्फको टपर (Municipality Topper)",
        details: "मुख्य विषयहरू: लेखा (Accountancy), व्यावसायिक अध्ययन (Business Studies) र अर्थशास्त्र (Economics)।",
        icon: "fa fa-university"
      },
      {
        level: "माध्यमिक शिक्षा परीक्षा (SEE)",
        degree: "एसईई (SEE)",
        institution: "माध्यमिक विद्यालय",
        location: "नेपाल",
        duration: "२०८१",
        grade: "३.२० GPA",
        badge: "उत्तीर्ण",
        details: "ऐच्छिक मुख्य विषय: अर्थशास्त्र (Economics)।",
        icon: "fa fa-book"
      }
    ]
  }
};

export const lang = {
  en: {
    home: {
      title: "Welcome",
      button_name: "Home",
      new_posts_title: "New Articles"
    },
    "post-list": {
      button_name: "Blog",
      title: "Blog",
      upside_down_tabs: {
        tab: {
          categories: "Categories",
          tags: "Tags",
          years: "Years",
          clear: "Clear",
          close: "Close"
        }
      }
    },
    constants: {
      greetings: "welcome to my blog",
      greetings_subtext: "I am pleased to see you here.",
      sample: "sample",
      welcome: "welcome."
    },
    navigation: {
      contact_header: "Contact",
      more: "More"
    },
    "privacy-policy": {
      button_name: "Privacy",
      title: "Privacy Policy"
    },
    about: {
      button_name: "About",
      title: "About"
    },
    archives: {
      button_name: "Archive",
      title: "Archive"
    },
    links: {
      button_name: "Links",
      title: "Links"
    },
    projects: {
      button_name: "Projects",
      title: "Projects",
      heading: "projects i am working on"
    },
    nepdate: {
      button_name: "Bikram Calendar",
      title: "Bikram Calendar"
    },
    aksharshala: {
      button_name: "Aksharshala",
      title: "Aksharshala"
    }
  },
  ne: {
    home: {
      title: "स्वागत छ",
      button_name: "गृहपृष्ठ",
      new_posts_title: "नयाँ लेखहरू"
    },
    "post-list": {
      button_name: "ब्लग",
      title: "आलेख",
      upside_down_tabs: {
        tab: {
          categories: "श्रेणीहरु",
          tags: "ट्यागहरु",
          years: "वर्षा",
          clear: "हटाउने",
          close: "बन्द"
        }
      }
    },
    constants: {
      greetings: "मेरो ब्लगमा स्वागत छ",
      greetings_subtext: "यहाँ देख्दा खुसी लाग्यो।",
      sample: "नमूना",
      welcome: "स्वागत छ।"
    },
    navigation: {
      contact_header: "सम्पर्क",
      more: "थप"
    },
    "privacy-policy": {
      button_name: "गोपनीयता",
      title: "गोपनीयता नीति"
    },
    about: {
      button_name: "मेरो बारेमा",
      title: "मेरो बारेमा"
    },
    archives: {
      button_name: "अभिलेख",
      title: "अभिलेख"
    },
    links: {
      button_name: "लिङ्क",
      title: "लिङ्कहरू"
    },
    projects: {
      button_name: "परियोजना",
      title: "परियोजनाहरु",
      heading: "परियोजनाहरू जुन म काम गरिरहेको छु"
    },
    nepdate: {
      button_name: "बिक्रम पात्रो",
      title: "बिक्रम पात्रो"
    },
    aksharshala: {
      button_name: "अक्षरशाला",
      title: "अक्षरशाला"
    }
  }
};
