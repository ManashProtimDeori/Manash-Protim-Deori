const catalogueSections = [
  {
    "title": "Portfolio",
    "path": "/portfolio",
    "description": "Marketing, strategy and analytics projects",
    "image": "/exhibition/cards/sections/portfolio.svg"
  },
  {
    "title": "Executive analytics",
    "path": "/portfolio#selected-analytics-work",
    "description": "Executive slides, models and PowerPoint downloads",
    "image": "/exhibition/cards/sections/analytics.svg"
  },
  {
    "title": "Case studies",
    "path": "/work",
    "description": "Business problems, methods and recommendations",
    "image": "/exhibition/cards/sections/cases.svg"
  },
  {
    "title": "Decision systems",
    "path": "/tools",
    "description": "Interactive calculators and decision tools",
    "image": "/exhibition/cards/sections/systems.svg"
  },
  {
    "title": "Research",
    "path": "/research",
    "description": "Governance reviews and analytical research",
    "image": "/exhibition/cards/sections/research.svg"
  },
  {
    "title": "Writing",
    "path": "/writing",
    "description": "Articles on marketing, measurement and strategy",
    "image": "/exhibition/cards/sections/writing.svg"
  },
  {
    "title": "Experience",
    "path": "/experience",
    "description": "Professional roles and responsibilities",
    "image": "/exhibition/cards/sections/experience.svg"
  },
  {
    "title": "About Manash",
    "path": "/about",
    "description": "Education, background and selected work",
    "image": "/exhibition/cards/sections/profile.svg"
  }
];
window.MONET_WORKS = {
  rows: catalogueSections.map((section, i) => [section.path, section.title, i + 1, section.description, i, 0, 0, 640, 400, section.image]),
  sheets: catalogueSections.map(section => ({ f: section.image, w: 640, h: 400 }))
};
