export type StudioIconName =
  | "Sparkles"
  | "Smartphone"
  | "Bot"
  | "Palette"
  | "Tv"
  | "Gamepad2";

export interface StudioSubService {
  name: string;
  description: string;
}

export interface StudioServiceDefinition {
  id: string;
  category: string;
  title: string;
  description: string;
  startingPrice: string;
  startingPriceUSD: string;
  tags: string[];
  deliverables: string[];
  subServices: StudioSubService[];
  iconName: StudioIconName;
}

export interface StudioPortfolioItem {
  id: string;
  title: string;
  category: string;
  client: string;
  year: string;
  description: string;
  tools: string[];
  samples?: string[];
}

export interface StudioTimelineOption {
  id: string;
  label: string;
  description: string;
}

export const STUDIO_TIMELINE_OPTIONS: StudioTimelineOption[] = [
  {
    id: "urgent",
    label: "Urgent (< 1 month)",
    description: "Fast track priority delivery",
  },
  {
    id: "standard",
    label: "Standard (1-3 months)",
    description: "Typical comprehensive lifecycle",
  },
  {
    id: "flexible",
    label: "Flexible",
    description: "Long-term partnership or milestone basis",
  },
];

export const STUDIO_SERVICES_CATALOG: StudioServiceDefinition[] = [
  {
    id: "3d-animation",
    category: "3D & VFX",
    title: "3D Modeling & Animation",
    description:
      "High-fidelity 3D modeling, rigging, and cinematic character animation for commercials, films, games, and medical visualization.",
    startingPrice: "₦250,000",
    startingPriceUSD: "$250",
    tags: ["Photorealistic Renders", "Industry Standard Tools", "Optimized Assets"],
    deliverables: [
      "Custom 3D Model & Topology",
      "Full Body & Facial Rig",
      "Rendered 4K Video Exports",
    ],
    subServices: [
      {
        name: "Product Visualization",
        description: "Photorealistic 3D renders for marketing and product launches.",
      },
      {
        name: "Character Rigging & Animation",
        description: "Expressive stylized or realistic characters for storytelling and games.",
      },
      {
        name: "ArchViz & Real Estate",
        description: "Realistic 3D walkthroughs for architectural and interior design.",
      },
      {
        name: "Motion Graphics & Spots",
        description: "Short impactful 2D/3D hybrid animations for broadcast and social ads.",
      },
      {
        name: "VR / AR Interactive Assets",
        description: "Lightweight, real-time 3D assets ready for Unity, Unreal, or WebXR.",
      },
      {
        name: "3D Modeling for Printing",
        description: "Watertight, print-ready STL/OBJ assets with assembly keys.",
      },
    ],
    iconName: "Sparkles",
  },
  {
    id: "software-dev",
    category: "Software Development",
    title: "Full-Stack Web & Mobile Apps",
    description:
      "Custom React Native mobile apps, Next.js responsive web platforms, and scalable backend infrastructure with high performance.",
    startingPrice: "₦450,000",
    startingPriceUSD: "$450",
    tags: ["Scalable Architecture", "Agile Methodology", "Custom Solutions"],
    deliverables: [
      "Cross-Platform iOS & Android Apps",
      "Responsive Web Dashboard",
      "REST / GraphQL APIs & Database",
    ],
    subServices: [
      {
        name: "Web Applications",
        description: "Robust and scalable full-stack web platforms using Next.js and TypeScript.",
      },
      {
        name: "Mobile App Development",
        description: "Native-grade cross-platform mobile apps for iOS and Android.",
      },
      {
        name: "Progressive Web Apps (PWAs)",
        description: "Offline-capable web applications with native-like push notifications.",
      },
      {
        name: "E-Commerce Solutions",
        description: "Custom storefronts with Paystack, Stripe, and automated inventory sync.",
      },
      {
        name: "API & Backend Systems",
        description: "High-throughput microservices, PostgreSQL databases, and OAuth authentication.",
      },
      {
        name: "DevOps & Cloud Pipelines",
        description: "Automated CI/CD deployments on AWS, Vercel, and containerized Docker.",
      },
    ],
    iconName: "Smartphone",
  },
  {
    id: "ai-integration",
    category: "Artificial Intelligence",
    title: "AI Integration & Automation",
    description:
      "Empower your business with tailored LLM assistants, workflow automations, predictive analytics, and computer vision models.",
    startingPrice: "₦500,000",
    startingPriceUSD: "$500",
    tags: ["Advanced Machine Learning", "Data Security", "Seamless Integration"],
    deliverables: [
      "Custom AI Assistant / Chatbot",
      "Workflow Automation Pipeline",
      "Secure Model Hosting & API Access",
    ],
    subServices: [
      {
        name: "AI Customer Chatbots",
        description: "Intelligent conversational agents trained on your business knowledge base.",
      },
      {
        name: "Workflow Automations",
        description: "AI-driven data parsing, invoice reconciliation, and CRM task automation.",
      },
      {
        name: "Custom Machine Learning Models",
        description: "Tailored models trained on private proprietary datasets with strict privacy.",
      },
      {
        name: "Recommendation Engines",
        description: "Real-time personalization engines to drive customer retention and conversions.",
      },
      {
        name: "Computer Vision & OCR",
        description: "Image classification, document scanning, and object detection solutions.",
      },
    ],
    iconName: "Bot",
  },
  {
    id: "uiux-design",
    category: "Creative Strategy",
    title: "Brand Identity & UI/UX Design",
    description:
      "Strategic visual branding, comprehensive Figma design systems, interactive prototypes, and conversion-focused user interfaces.",
    startingPrice: "₦120,000",
    startingPriceUSD: "$120",
    tags: ["User-Centric Design", "Figma Design Systems", "Interactive Prototypes"],
    deliverables: [
      "Figma UI/UX Component Library",
      "Interactive High-Fidelity Prototype",
      "Brand Guidelines & Vector Assets",
    ],
    subServices: [
      {
        name: "Mobile App UI/UX",
        description: "Intuitive touch navigation, clean layouts, and accessible color systems.",
      },
      {
        name: "Web Platform Design",
        description: "Modern desktop dashboards and responsive consumer web interfaces.",
      },
      {
        name: "Design System Architecture",
        description: "Reusable token systems with typography scales, buttons, and form inputs.",
      },
      {
        name: "Brand Identity & Guidelines",
        description: "Logo marks, typography standards, color palettes, and pitch presentations.",
      },
    ],
    iconName: "Palette",
  },
  {
    id: "vfx-cgi",
    category: "Post-Production",
    title: "VFX & Commercial CGI",
    description:
      "Visual effects compositing, 3D product simulation, broadcast voice-overs, and dynamic motion graphics for brand launches.",
    startingPrice: "₦180,000",
    startingPriceUSD: "$180",
    tags: ["Broadcast Quality", "CGI Compositing", "Rapid Turnaround"],
    deliverables: [
      "High-Impact Product Simulation",
      "Composited 4K Video Master",
      "Multi-Format Social Cutdowns",
    ],
    subServices: [
      {
        name: "Commercial CGI Simulation",
        description: "Photorealistic fluid, cloth, and dynamic simulations for product ads.",
      },
      {
        name: "VFX Compositing",
        description: "Green screen extraction, live-action integration, and color grading.",
      },
      {
        name: "Voice Acting & Audio Design",
        description: "Professional multi-lingual voice talent, custom SFX, and sound mastering.",
      },
    ],
    iconName: "Tv",
  },
  {
    id: "game-dev",
    category: "Gaming & Metaverse",
    title: "Game Art & Unreal Engine Assets",
    description:
      "AAA-quality game environments, modular props, real-time lighting setups, and optimized Unreal Engine 5 / Unity project files.",
    startingPrice: "₦350,000",
    startingPriceUSD: "$350",
    tags: ["AAA Quality", "UE5 Optimized", "PBR Shaders"],
    deliverables: [
      "Optimized Low-Poly Game Meshes",
      "4K PBR Texture Maps",
      "Configured Unreal Engine 5 Project",
    ],
    subServices: [
      {
        name: "Unreal Engine 5 Setups",
        description: "Lumen lighting, Nanite geometry, and gameplay blueprints.",
      },
      {
        name: "Modular Game Environments",
        description: "Tileable architectural kits and landscape terrain materials.",
      },
      {
        name: "Optimized Game Props",
        description: "Game-ready 3D assets with LODs, collision hulls, and PBR textures.",
      },
    ],
    iconName: "Gamepad2",
  },
];

export const STUDIO_PORTFOLIO_ITEMS: StudioPortfolioItem[] = [
  {
    id: "port-1",
    title: "Vidlify On-Demand Streaming",
    category: "Software Development",
    client: "Bravework Studio",
    year: "2025",
    description:
      "Full-stack video rental and streaming platform built with Next.js, Node.js, and MongoDB, featuring dynamic sorting and secure checkout.",
    tools: ["Next.js", "TypeScript", "Tailwind CSS", "MongoDB"],
  },
  {
    id: "port-2",
    title: "Die Franken Historical 3D World",
    category: "3D Modeling & Animation",
    client: "Visual Storytelling GmbH",
    year: "2024",
    description:
      "Historical architectural reconstruction of the Eschenheimer Tor and Irminsul battle map rendered in Unreal Engine 5.",
    tools: ["Blender", "Unreal Engine 5", "DaVinci Resolve"],
  },
  {
    id: "port-3",
    title: "Passport Legend Global Residency",
    category: "Software Development",
    client: "Passport Legend",
    year: "2026",
    description:
      "Multilingual web application simplifying citizenship and residency pathways with dynamic legal resource calculators.",
    tools: ["React", "Next.js", "TypeScript", "Tailwind CSS"],
  },
  {
    id: "port-4",
    title: "Medihoppr Rapid Delivery CGI",
    category: "VFX & Commercial CGI",
    client: "Medihoppr",
    year: "2023",
    description:
      "Hyper-local commercial animation showcasing rapid neighborhood delivery with dynamic 3D motion design and character animation.",
    tools: ["Blender", "DaVinci Resolve", "SheepIt"],
  },
];

export const BUDGET_PRESETS_BY_CURRENCY: Record<string, string[]> = {
  NGN: ["₦250k - ₦500k", "₦500k - ₦1.5M", "₦1.5M - ₦3M", "₦3M - ₦6M", "₦6M+"],
  USD: ["$250 - $500", "$500 - $1,500", "$1,500 - $3,000", "$3,000 - $6,000", "$6,000+"],
  GBP: ["£200 - £400", "£400 - £1,200", "£1,200 - £2,500", "£2,500 - £5,000", "£5,000+"],
  EUR: ["€250 - €500", "€500 - €1,400", "€1,400 - €2,800", "€2,800 - €5,500", "€5,500+"],
};
