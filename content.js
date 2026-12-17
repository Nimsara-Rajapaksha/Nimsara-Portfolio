const portfolio = {
  cv: {enabled: true, path: "assets/documents/Nimsara-Rajapaksha-CV.pdf"},
  endpoint: "",
  projects: [{
    id: "evolution-zero",
    title: "Evolution Zero",
    category: "Game Development",
    github: "https://github.com/Nimsara-Rajapaksha/Evolution-Zero",
    demo: "https://nimsara-rajapaksha.github.io/Evolution-Zero/",
    demoLabel: "Play game",
    description: "Start as a single cell, dodge predators and choose one of eight evolutionary paths. Can you find a creature powerful enough to destroy Worldroot?",
    cover: "assets/evolution-zero/03-Title.webp",
    video: "assets/evolution-zero/Evolution-Zero-45s.mp4",
    screenshots: [
      {
        "src": "assets/evolution-zero/04-First-cell.webp",
        "thumb": "assets/evolution-zero/04-First-cell-thumb.webp",
        "alt": "First cell gathering food"
      },
      {
        "src": "assets/evolution-zero/05-Choose-a-lineage.webp",
        "thumb": "assets/evolution-zero/05-Choose-a-lineage-thumb.webp",
        "alt": "Choosing a lineage"
      },
      {
        "src": "assets/evolution-zero/06-Evolution-tree.webp",
        "thumb": "assets/evolution-zero/06-Evolution-tree-thumb.webp",
        "alt": "Evolution tree and branching paths"
      },
      {
        "src": "assets/evolution-zero/07-Veil-Cap.webp",
        "thumb": "assets/evolution-zero/07-Veil-Cap-thumb.webp",
        "alt": "Veil Cap gameplay"
      },
      {
        "src": "assets/evolution-zero/08-Brood.webp",
        "thumb": "assets/evolution-zero/08-Brood-thumb.webp",
        "alt": "Brood stage"
      },
      {
        "src": "assets/evolution-zero/09-Worldroot.webp",
        "thumb": "assets/evolution-zero/09-Worldroot-thumb.webp",
        "alt": "Worldroot encounter"
      }
    ],
    technologies: ["JavaScript", "HTML5 Canvas", "CSS3", "Web Audio API"],
    projectType: "Browser survival game",
    study: {
      "The challenge": "How can players learn from a failed run when every new life starts as a single cell?",
      "My approach": "I separated discoveries from the current creature. The evolution tree preserves earlier choices across eight paths, giving players clues for their next attempt.",
      "Designing the final encounter": "Only five specialist forms can defeat Worldroot. Each has a different way to bring down the giant tree, so the choices players make while feeding shape the final fight."
    }
  }, {
    id: "carenest",
    title: "CareNest",
    category: "Web Development",
    github: "https://github.com/Nimsara-Rajapaksha/CareNest",
    demo: "https://carenestlk.freedev.app/",
    description: "A prototype for families in Gampaha to find caregivers, schedule visits and arrange deliveries of everyday essentials.",
    cover: "assets/images/projects/carenest.webp",
    coverAlt: "CareNest patient dashboard",
    screenshots: [
      {
        "src": "assets/carenest/01-Homepage.webp",
        "thumb": "assets/carenest/01-Homepage-thumb.webp",
        "alt": "CareNest home page"
      },
      {
        "src": "assets/carenest/02-Find-Care.webp",
        "thumb": "assets/carenest/02-Find-Care-thumb.webp",
        "alt": "Finding a caregiver"
      },
      {
        "src": "assets/carenest/04-Essentials.webp",
        "thumb": "assets/carenest/04-Essentials-thumb.webp",
        "alt": "Ordering everyday essentials"
      },
      {
        "src": "assets/carenest/05-Admin-Analytics.webp",
        "thumb": "assets/carenest/05-Admin-Analytics-thumb.webp",
        "alt": "CareNest admin analytics"
      }
    ],
    technologies: ["HTML5", "CSS3", "JavaScript", "PHP", "MySQL"],
    projectType: "Care coordination prototype",
    study: {
      "The challenge": "A family arranging care in Gampaha needs to compare caregivers and keep track of visits and deliveries for a relative.",
      "My approach": "I built a PHP and MySQL prototype that connects caregiver search with a patient dashboard. Families can review bookings and supply orders without switching between separate tools.",
      "Finding care": "Families can compare caregiver profiles and request a visit for a relative.",
      "Trying the demo": "Use fictional details. The prototype simulates bookings and deliveries."
    }
  }, {
    id: "fintrack",
    github: "https://github.com/Nimsara-Rajapaksha/FinTrack",
    demo: "fintrack/index.html",
    title: "FinTrack",
    category: "Web Development",
    description: "A personal finance app for tracking spending, planning budgets and following savings goals. It works offline and keeps records in your browser without a bank connection.",
    cover: "assets/images/projects/fintrack-dashboard.webp",
    coverAlt: "FinTrack desktop dashboard showing sample finances in Sri Lankan rupees",
    screenshots: [
      {
        "src": "assets/fintrack/2-Transactions.webp",
        "thumb": "assets/fintrack/2-Transactions-thumb.webp",
        "alt": "Transaction history"
      },
      {
        "src": "assets/fintrack/3-Budgets.webp",
        "thumb": "assets/fintrack/3-Budgets-thumb.webp",
        "alt": "Spending budgets"
      },
      {
        "src": "assets/fintrack/4-Forecast.webp",
        "thumb": "assets/fintrack/4-Forecast-thumb.webp",
        "alt": "Balance forecast"
      },
      {
        "src": "assets/fintrack/5-Analytics.webp",
        "thumb": "assets/fintrack/5-Analytics-thumb.webp",
        "alt": "Spending analytics"
      },
      {
        "src": "assets/fintrack/6-Goals.webp",
        "thumb": "assets/fintrack/6-Goals-thumb.webp",
        "alt": "Savings goals"
      },
      {
        "src": "assets/fintrack/7-Mobile.webp",
        "thumb": "assets/fintrack/7-Mobile-thumb.webp",
        "alt": "FinTrack mobile view"
      }
    ],
    technologies: ["HTML5", "CSS3", "JavaScript", "IndexedDB", "Service Worker"],
    projectType: "Offline personal finance app",
    study: {
      "The challenge": "How can a budget stay accurate when users move funds between accounts or work without an internet connection?",
      "My approach": "I used a single local ledger for balances, budgets and reports. Transfers update both accounts without inflating spending, and a service worker keeps the app available offline.",
      "Planning ahead": "Users can set category limits, track subscriptions and compare six months of projected balances. Forecasts stay separate from recorded transactions.",
      "Offline access": "IndexedDB stores the ledger in the current browser. Users can export a JSON backup and restore it on another device.",
      "Mobile view": "The desktop and mobile screenshots use fictional demo records."
    }
  }],
  articles: [],
  photos: [],
  extras: {Experience: [
    {
      date: "2026",
      photos: [
        {
          "src": "assets/images/experience/inspire-demo.webp",
          "thumb": "assets/images/experience/inspire-demo-preview.webp",
          "alt": "Team demonstrating the parking model at ICT INSPIRE",
          "y": 53
        },
        {
          "src": "assets/images/experience/inspire-portrait.webp",
          "thumb": "assets/images/experience/inspire-portrait-preview.webp",
          "alt": "Exhibitor portrait at ICT INSPIRE 2026",
          "y": 28
        }
      ],
      title: "Exhibitor — ICT INSPIRE 2026",
      organization: "University of Vavuniya",
      icon: "code",
      description: "I exhibited an upgraded version of the Smart Car Parking System our team first presented at ICT EXPO 1.0. I walked visitors through what happens when a car enters or leaves a space and showed how the system updates parking availability in real time. Explaining the technology through a familiar parking scenario helped me become more confident presenting technical ideas to a wider audience."
    },
    {
      date: "2025",
      photos: [
        {
          "src": "assets/images/experience/expo-parking.webp",
          "thumb": "assets/images/experience/expo-parking-preview.webp",
          "alt": "Smart Parking System model and live dashboards",
          "y": 55
        },
        {
          "src": "assets/images/experience/expo-award.webp",
          "thumb": "assets/images/experience/expo-award-preview.webp",
          "alt": "First runner-up certificate for the Smart Parking System",
          "y": 75
        }
      ],
      title: "2nd Place — ICT EXPO 1.0",
      organization: "University of Vavuniya",
      icon: "trophy",
      description: "Our team earned second place at ICT EXPO 1.0 for our Smart Car Parking System. We built an Internet of Things (IoT) solution that automatically tracks which parking spaces are occupied and shows availability in real time. Our goal was to help drivers find an open spot and give parking staff a way to monitor the lot without checking each space by hand. Working on the project taught me how to coordinate with teammates and explain the practical value of our design."
    },
    {
      type: "University Group Project | Human-Computer Interaction (HCI)",
      photos: [
        {
          "src": "assets/images/experience/examguard.webp",
          "thumb": "assets/images/experience/examguard-preview.webp",
          "alt": "ExamGuard Wi-Fi monitor with OLED display and red alert LED",
          "y": 89
        }
      ],
      title: "ExamGuard – An Interactive Wi-Fi Signal Detection and Alert System for Examination Halls",
      description: "Our five-member team built a low-cost, portable prototype to help invigilators monitor nearby 2.4 GHz Wi-Fi networks. A NodeMCU ESP8266 measures signal strength and flags networks absent from the initial scan. A 0.96-inch OLED shows live network statistics, while red and green LEDs indicate alert status.",
      technologies: ["NodeMCU ESP8266", "Arduino IDE", "Wi-Fi", "RSSI", "I2C OLED", "Embedded Systems", "HCI"],
      skills: "We combined embedded programming and hardware integration with user-centred design, focusing on making alerts easy to see and interpret during exams."
    }
  ], Certifications: [], Achievements: []},
  skills: [
    ["Programming languages",["JavaScript","Python","Java","C","C++","C#","PHP"],"In Evolution Zero, JavaScript handles movement, survival and the choices that shape each creature.","evolution-zero"],
    ["Web development & design",["HTML5","CSS3","Responsive Web Design","UI/UX Fundamentals","Figma"],"CareNest brings caregiver search, bookings and deliveries into one patient dashboard.","carenest"],
    ["Databases & storage",["SQL","MySQL","Microsoft SQL Server","IndexedDB"],"FinTrack uses IndexedDB to keep financial records available even when the browser is offline.","fintrack"],
    ["Networking & embedded systems",["IP Addressing","Subnetting","Cybersecurity Fundamentals","Arduino","ESP8266","Wi-Fi"],"Our ExamGuard team used Wi-Fi signal readings to show invigilators when a new network appeared.","experience"],
    ["Development tools",["Visual Studio Code","Visual Studio","GitHub","OpenAI Codex","XAMPP","Microsoft Windows","VMware"],"Tools for writing and debugging code, running local servers and sharing projects.","github"],
    ["Engineering & business software",["SOLIDWORKS","AutoCAD","TallyPrime","Microsoft Office"],"Software for 3D modelling, technical drawing, accounting and documentation."]
  ]
};
