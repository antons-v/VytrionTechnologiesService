// English dictionary — this is the canonical source of truth.
// The Spanish dictionary (es.ts) is type-checked against this shape, so any
// key added here must also be added there (and vice-versa) or the build fails.
const en = {
  common: {
    search: "Search",
    searching: "Searching...",
    noResults: "No results found",
    clear: "Clear",
    remove: "Remove",
    viewAll: "View all",
    explore: "Explore",
    loading: "Loading...",
    save: "Save",
    cancel: "Cancel",
    close: "Close",
    edit: "Edit",
    delete: "Delete",
    back: "Back",
    next: "Next",
    previous: "Previous",
    yes: "Yes",
    no: "No",
    collapse: "Collapse",
    expand: "Expand",
    backToTop: "Back to top",
    changeLanguage: "Change language",
  },
  services: {
    metaTitle: "Services",
    metaDescription:
      "Custom web development and AI agents, built by Vytrion Technologies to move your business forward.",
    kicker: "What we build",
    title: "Our Services",
    subtitle:
      "Beyond our store, we build technology for businesses — from modern websites to AI agents that work for you.",
    learnMore: "Learn more",
    backToServices: "All services",
    // Web development
    webTitle: "Web Development",
    webTagline: "Fast, modern websites and online stores that convert.",
    webIntro:
      "We design and build websites and web applications tailored to your business — from a clean landing page to a full e-commerce platform. Performance, SEO and a great experience on every device come standard.",
    webBullet1: "Custom design aligned with your brand",
    webBullet2: "Online stores and secure payments",
    webBullet3: "Optimized for speed, SEO and mobile",
    webBullet4: "Maintenance and support after launch",
    // AI agents
    aiTitle: "AI Agents",
    aiTagline: "Intelligent assistants that automate your day-to-day.",
    aiIntro:
      "We build AI agents that understand your business and handle real work — customer support, lead qualification, internal queries and more — available around the clock and integrated with the tools you already use.",
    aiBullet1: "Customer support and sales assistants",
    aiBullet2: "Trained on your catalog and data",
    aiBullet3: "Integrations with your existing tools",
    aiBullet4: "Available 24/7, multilingual",
    // Contact CTA on landing pages
    contactTitle: "Interested? Let's talk",
    contactSubtitle:
      "Tell us about your project and we'll get back to you with how we can help.",
  },
  cookies: {
    title: "We value your privacy",
    body: "We use cookies to make our site work, analyze traffic and improve your experience. You can accept all, reject non-essential ones, or choose.",
    acceptAll: "Accept all",
    rejectAll: "Reject all",
    customize: "Customize",
    prefsTitle: "Cookie preferences",
    close: "Close",
    necessary: "Strictly necessary",
    alwaysOn: "Always on",
    necessaryDesc: "Required for the site to work: language, security and remembering your cookie choices. Can't be turned off.",
    analytics: "Analytics",
    analyticsDesc: "Help us understand how visitors use the site so we can improve it.",
    marketing: "Marketing",
    marketingDesc: "Used to measure ad campaigns and show you relevant offers.",
    savePrefs: "Save preferences",
    footerLink: "Cookie preferences",
  },
};

export default en;
