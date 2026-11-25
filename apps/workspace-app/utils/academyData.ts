export type AcademyIconName =
  | "Sparkles"
  | "GraduationCap"
  | "Gamepad2"
  | "Tv"
  | "Bot"
  | "Palette"
  | "Layers"
  | "Code"
  | "BookOpen";

export interface AcademyLearningFormat {
  id: "live-cohort" | "self-paced" | "mentorship";
  title: string;
  badge: string;
  description: string;
}

export interface AcademyScheduleOption {
  id: string;
  label: string;
  description: string;
}

export interface AcademyPaymentOption {
  id: "full" | "split" | "scholarship";
  label: string;
  description: string;
}

export interface AcademySyllabusModule {
  moduleNumber: number;
  title: string;
  description: string;
  lessonsCount: number;
  topics: string[];
}

export interface AcademyCourseDefinition {
  id: string;
  category: string;
  title: string;
  tagline: string;
  description: string;
  level: "Beginner" | "Intermediate" | "Advance";
  instructor: string;
  instructorRole: string;
  duration: string;
  chaptersCount: number;
  totalHours: string;
  price: string;
  priceUSD: string;
  rating: string;
  enrolledCount: number;
  prerequisites: string[];
  skillsLearned: string[];
  software: string[];
  syllabusModules: AcademySyllabusModule[];
  iconName: AcademyIconName;
  childCourseIds?: (string | number)[];
  thumbnailUrl?: string;
  isForKids?: boolean;
}

export interface AcademyBundleDefinition {
  id: string;
  courseId?: string;
  title: string;
  tagline: string;
  description: string;
  coursesIncluded: string[];
  totalHours: string;
  originalPrice: string;
  originalPriceUSD: string;
  bundlePrice: string;
  bundlePriceUSD: string;
  discountPercentage: number;
  careerOutcomes: string[];
  bundleCourses?: AcademyCourseDefinition[];
}

export type AcademyCareerTrack = AcademyBundleDefinition;

export interface AcademyAlumniProject {
  id: string;
  studentName: string;
  projectTitle: string;
  courseName: string;
  year: string;
  description: string;
  tools: string[];
  achievement: string;
}

export const ACADEMY_LEARNING_FORMATS: AcademyLearningFormat[] = [
  {
    id: "live-cohort",
    title: "Live Mentor Cohort",
    badge: "Recommended",
    description:
      "Interactive weekly live masterclasses, hands-on assignments, and direct critiques from senior studio directors.",
  },
  {
    id: "self-paced",
    title: "Self-Paced Track",
    badge: "Flexible",
    description:
      "Instant on-demand video access, downloadable production project files, and student Discord community support.",
  },
  {
    id: "mentorship",
    title: "1-on-1 Mentorship",
    badge: "Intensive",
    description:
      "Private weekly 1-on-1 portfolio review, personalized roadmap, resume feedback, and direct career guidance.",
  },
];

export const ACADEMY_SCHEDULE_OPTIONS: AcademyScheduleOption[] = [
  {
    id: "next-cohort",
    label: "Next Cohort (Starting 1st of Next Month)",
    description: "Join the upcoming live cohort class with interactive group reviews and assignments.",
  },
  {
    id: "instant-access",
    label: "Instant Access (Self-Paced)",
    description: "Start learning immediately with fully unlocked modules and lifetime access.",
  },
  {
    id: "weekend-intensive",
    label: "Weekend Intensive Track",
    description: "Live Saturday and Sunday accelerated masterclasses tailored for working professionals.",
  },
];

export const ACADEMY_PAYMENT_OPTIONS: AcademyPaymentOption[] = [
  {
    id: "full",
    label: "Full Tuition Payment",
    description: "One-time complete tuition payment with full access to cohort perks.",
  },
  {
    id: "split",
    label: "2-Part Milestone Split",
    description: "Pay 50% upfront to reserve your seat and the remaining 50% at mid-term.",
  },
  {
    id: "scholarship",
    label: "Scholarship / Financial Aid Request",
    description: "Apply for merit-based tuition subsidy, community grants, or student assistance.",
  },
];

export const TUITION_PRESETS_BY_CURRENCY: Record<string, string[]> = {
  NGN: ["₦12,000", "₦25,000", "₦35,000", "₦50,000", "₦75,000+"],
  USD: ["$10", "$20", "$35", "$50", "$75+"],
  GBP: ["£8", "$16", "£28", "£40", "£60+"],
  EUR: ["€10", "€18", "€32", "€45", "€70+"],
};

export const ACADEMY_COURSES_CATALOG: AcademyCourseDefinition[] = [
  {
    "id": "course-1",
    "category": "3D Animation",
    "title": "3D Animation Training for Kids",
    "tagline": "Beginner Masterclass in 3D Animation",
    "description": "This beginner-friendly program introduces kids to 3D animation through fun, hands-on projects using Blender. From creating simple shapes to animating flying cars and mysterious characters, kids will build their own 3D world while learning valuable STEM/STEAM skills. No prior experience is required—just curiosity and creativity!",
    "level": "Beginner",
    "instructor": "Ahbideen Yusuf",
    "instructorRole": "Founder & Creative Director",
    "duration": "2-4 Weeks",
    "chaptersCount": 4,
    "totalHours": "24 Hours",
    "price": "₦2,500",
    "priceUSD": "$10",
    "rating": "4.9",
    "enrolledCount": 80,
    "prerequisites": [
      "Basic computer literacy",
      "Interest in creative technology"
    ],
    "skillsLearned": [
      "3D Modeling",
      "Material Shading",
      "Lighting & Cameras",
      "Turntable Animation",
      "CAD / Client Export"
    ],
    "software": [
      "Blender 4.3",
      "EEVEE Next",
      "Cycles"
    ],
    "syllabusModules": [
      {
        "moduleNumber": 1,
        "title": "Foundations & Workspace Setup",
        "description": "Interface navigation, project configuration, and essential tools setup.",
        "lessonsCount": 3,
        "topics": [
          "Tool setup and shortcuts",
          "Core fundamentals",
          "First hands-on project"
        ]
      },
      {
        "moduleNumber": 2,
        "title": "Core Mechanics & Production Workflows",
        "description": "Step-by-step implementation of practical techniques and creative pipelines.",
        "lessonsCount": 4,
        "topics": [
          "Practical technique breakdown",
          "Asset integration",
          "Refining project output"
        ]
      },
      {
        "moduleNumber": 3,
        "title": "Polish, Effects & Optimization",
        "description": "Elevating visual and functional quality with professional details.",
        "lessonsCount": 3,
        "topics": [
          "Visual polish & shaders",
          "Performance optimization",
          "Error fixing & iteration"
        ]
      },
      {
        "moduleNumber": 4,
        "title": "Final Capstone & Portfolio Publishing",
        "description": "Completing client-ready project and exporting for showcase.",
        "lessonsCount": 3,
        "topics": [
          "Final project review",
          "Exporting client deliverables",
          "Portfolio & social showcase"
        ]
      }
    ],
    "iconName": "Sparkles",
    "thumbnailUrl": "https://live.staticflickr.com/65535/54854647075_a0993fef95.jpg",
    "isForKids": true
  },
  {
    "id": "medical-3d-visualization-in-just-2-hours",
    "category": "Software Development",
    "title": "Medical 3D Visualization in Just 2 Hours",
    "tagline": "Free Teaser CourseTitleBeating Heart 3D: Build a Patient-Ready Clinical Model in 2 HoursClear Learning OutcomesBy the end of this session, participant...",
    "description": "This 2-hour interactive session will give you a solid understanding of the potential of 3D animation in healthcare and motivate you to take the next step in exploring its applications in patient care, medical education, and communication.",
    "level": "Beginner",
    "instructor": "Ahbideen Yusuf",
    "instructorRole": "Founder & Creative Director",
    "duration": "2-4 Weeks",
    "chaptersCount": 4,
    "totalHours": "24 Hours",
    "price": "Free",
    "priceUSD": "Free",
    "rating": "4.9",
    "enrolledCount": 80,
    "prerequisites": [
      "Basic computer literacy",
      "Interest in creative technology"
    ],
    "skillsLearned": [
      "Modern Web Architecture",
      "AI-Pair Programming",
      "Dynamic App Logic",
      "Database Integration",
      "Cloud Deployment"
    ],
    "software": [
      "VS Code",
      "React",
      "Next.js",
      "PostgreSQL",
      "Vercel"
    ],
    "syllabusModules": [
      {
        "moduleNumber": 1,
        "title": "Foundations & Workspace Setup",
        "description": "Interface navigation, project configuration, and essential tools setup.",
        "lessonsCount": 3,
        "topics": [
          "Tool setup and shortcuts",
          "Core fundamentals",
          "First hands-on project"
        ]
      },
      {
        "moduleNumber": 2,
        "title": "Core Mechanics & Production Workflows",
        "description": "Step-by-step implementation of practical techniques and creative pipelines.",
        "lessonsCount": 4,
        "topics": [
          "Practical technique breakdown",
          "Asset integration",
          "Refining project output"
        ]
      },
      {
        "moduleNumber": 3,
        "title": "Polish, Effects & Optimization",
        "description": "Elevating visual and functional quality with professional details.",
        "lessonsCount": 3,
        "topics": [
          "Visual polish & shaders",
          "Performance optimization",
          "Error fixing & iteration"
        ]
      },
      {
        "moduleNumber": 4,
        "title": "Final Capstone & Portfolio Publishing",
        "description": "Completing client-ready project and exporting for showcase.",
        "lessonsCount": 3,
        "topics": [
          "Final project review",
          "Exporting client deliverables",
          "Portfolio & social showcase"
        ]
      }
    ],
    "iconName": "Sparkles",
    "thumbnailUrl": "https://live.staticflickr.com/65535/54854647085_5975235ccf.jpg"
  },
  {
    "id": "course-4",
    "category": "3D Animation",
    "title": "3D Technology for Medical Professionals",
    "tagline": "Beginner Masterclass in 3D Animation",
    "description": "This beginner-friendly program equips doctors with 3D design and animation skills to create medical visualizations, patient education tools, and custom prosthetics. Through hands-on projects, doctors will learn to use Blender to enhance clinical practice, improve patient communication, and support medical training. No prior 3D experience is required—just a desire to innovate in healthcare.",
    "level": "Beginner",
    "instructor": "Ahbideen Yusuf",
    "instructorRole": "Founder & Creative Director",
    "duration": "2-4 Weeks",
    "chaptersCount": 4,
    "totalHours": "24 Hours",
    "price": "₦50,000",
    "priceUSD": "$33",
    "rating": "4.9",
    "enrolledCount": 60,
    "prerequisites": [
      "Basic computer literacy",
      "Interest in creative technology"
    ],
    "skillsLearned": [
      "3D Modeling",
      "Material Shading",
      "Lighting & Cameras",
      "Turntable Animation",
      "CAD / Client Export"
    ],
    "software": [
      "Blender 4.3",
      "EEVEE Next",
      "Cycles"
    ],
    "syllabusModules": [
      {
        "moduleNumber": 1,
        "title": "Foundations & Workspace Setup",
        "description": "Interface navigation, project configuration, and essential tools setup.",
        "lessonsCount": 3,
        "topics": [
          "Tool setup and shortcuts",
          "Core fundamentals",
          "First hands-on project"
        ]
      },
      {
        "moduleNumber": 2,
        "title": "Core Mechanics & Production Workflows",
        "description": "Step-by-step implementation of practical techniques and creative pipelines.",
        "lessonsCount": 4,
        "topics": [
          "Practical technique breakdown",
          "Asset integration",
          "Refining project output"
        ]
      },
      {
        "moduleNumber": 3,
        "title": "Polish, Effects & Optimization",
        "description": "Elevating visual and functional quality with professional details.",
        "lessonsCount": 3,
        "topics": [
          "Visual polish & shaders",
          "Performance optimization",
          "Error fixing & iteration"
        ]
      },
      {
        "moduleNumber": 4,
        "title": "Final Capstone & Portfolio Publishing",
        "description": "Completing client-ready project and exporting for showcase.",
        "lessonsCount": 3,
        "topics": [
          "Final project review",
          "Exporting client deliverables",
          "Portfolio & social showcase"
        ]
      }
    ],
    "iconName": "Sparkles",
    "thumbnailUrl": "https://live.staticflickr.com/65535/54854342686_ba37817ac9.jpg"
  },
  {
    "id": "course-5",
    "category": "3D Animation",
    "title": "3D Culinary Creation Bootcamp for Chefs",
    "tagline": "Beginner Masterclass in 3D Animation",
    "description": "This beginner-friendly bootcamp teaches chefs to create 3D food models, design kitchen tools, and craft virtual catering demos using Blender. No prior 3D skills are needed—just a love for culinary innovation and a computer. Perfect for enhancing menus, marketing, and sustainable kitchen planning.",
    "level": "Beginner",
    "instructor": "Ajisefini Yusuf",
    "instructorRole": "Lead 3D & AI Instructor",
    "duration": "2-4 Weeks",
    "chaptersCount": 4,
    "totalHours": "24 Hours",
    "price": "₦10,000",
    "priceUSD": "$10",
    "rating": "4.9",
    "enrolledCount": 60,
    "prerequisites": [
      "Basic computer literacy",
      "Interest in creative technology"
    ],
    "skillsLearned": [
      "3D Modeling",
      "Material Shading",
      "Lighting & Cameras",
      "Turntable Animation",
      "CAD / Client Export"
    ],
    "software": [
      "Blender 4.3",
      "EEVEE Next",
      "Cycles"
    ],
    "syllabusModules": [
      {
        "moduleNumber": 1,
        "title": "Foundations & Workspace Setup",
        "description": "Interface navigation, project configuration, and essential tools setup.",
        "lessonsCount": 3,
        "topics": [
          "Tool setup and shortcuts",
          "Core fundamentals",
          "First hands-on project"
        ]
      },
      {
        "moduleNumber": 2,
        "title": "Core Mechanics & Production Workflows",
        "description": "Step-by-step implementation of practical techniques and creative pipelines.",
        "lessonsCount": 4,
        "topics": [
          "Practical technique breakdown",
          "Asset integration",
          "Refining project output"
        ]
      },
      {
        "moduleNumber": 3,
        "title": "Polish, Effects & Optimization",
        "description": "Elevating visual and functional quality with professional details.",
        "lessonsCount": 3,
        "topics": [
          "Visual polish & shaders",
          "Performance optimization",
          "Error fixing & iteration"
        ]
      },
      {
        "moduleNumber": 4,
        "title": "Final Capstone & Portfolio Publishing",
        "description": "Completing client-ready project and exporting for showcase.",
        "lessonsCount": 3,
        "topics": [
          "Final project review",
          "Exporting client deliverables",
          "Portfolio & social showcase"
        ]
      }
    ],
    "iconName": "Sparkles",
    "thumbnailUrl": "https://live.staticflickr.com/65535/54854343366_a7bb72406d.jpg"
  },
  {
    "id": "win-your-next-tender-in-2-hours-3d-visualization-for-engineers-with-blender",
    "category": "Software Development",
    "title": "Win Your Next Tender in 2 Hours: 3D Visualization for Engineers with Blender",
    "tagline": "Course Title:Win Your Next Tender in 2 Hours: 3D Visualization for Engineers with BlenderTagline:Build a professional animated mechanical assembly, ex...",
    "description": "Join this fast-paced, completely free 2-hour hands-on session and walk away with a professional animated mechanical assembly you can immediately use in your next tender or client presentation.\nPerfect for mechanical, civil, structural, and electrical engineers who want to stand out from competitors using modern 3D visuals — without spending weeks learning complicated software.\nIn just 2 hours you will build, animate, and export a precise gear train using Blender 4.2+ and only free tools. Leave with ready-to-use files and the confidence to create winning visuals.\nIncludes free Engineering 3D Starter Kit and a special ₦25,000 discount code (ENGTEASER50) toward the full 4-week 3D Engineering Mastery Bootcamp.",
    "level": "Beginner",
    "instructor": "Ajisefini Yusuf",
    "instructorRole": "Lead 3D & AI Instructor",
    "duration": "2-4 Weeks",
    "chaptersCount": 4,
    "totalHours": "24 Hours",
    "price": "Free",
    "priceUSD": "Free",
    "rating": "4.9",
    "enrolledCount": 60,
    "prerequisites": [
      "Basic computer literacy",
      "Interest in creative technology"
    ],
    "skillsLearned": [
      "Modern Web Architecture",
      "AI-Pair Programming",
      "Dynamic App Logic",
      "Database Integration",
      "Cloud Deployment"
    ],
    "software": [
      "Blender 4.3",
      "EEVEE Next",
      "Cycles"
    ],
    "syllabusModules": [
      {
        "moduleNumber": 1,
        "title": "Foundations & Workspace Setup",
        "description": "Interface navigation, project configuration, and essential tools setup.",
        "lessonsCount": 3,
        "topics": [
          "Tool setup and shortcuts",
          "Core fundamentals",
          "First hands-on project"
        ]
      },
      {
        "moduleNumber": 2,
        "title": "Core Mechanics & Production Workflows",
        "description": "Step-by-step implementation of practical techniques and creative pipelines.",
        "lessonsCount": 4,
        "topics": [
          "Practical technique breakdown",
          "Asset integration",
          "Refining project output"
        ]
      },
      {
        "moduleNumber": 3,
        "title": "Polish, Effects & Optimization",
        "description": "Elevating visual and functional quality with professional details.",
        "lessonsCount": 3,
        "topics": [
          "Visual polish & shaders",
          "Performance optimization",
          "Error fixing & iteration"
        ]
      },
      {
        "moduleNumber": 4,
        "title": "Final Capstone & Portfolio Publishing",
        "description": "Completing client-ready project and exporting for showcase.",
        "lessonsCount": 3,
        "topics": [
          "Final project review",
          "Exporting client deliverables",
          "Portfolio & social showcase"
        ]
      }
    ],
    "iconName": "Sparkles",
    "thumbnailUrl": "https://live.staticflickr.com/65535/54931877521_e47639d598_b.jpg"
  },
  {
    "id": "3d-engineering-mastery-bootcamp-win-more-tenders-with-blender",
    "category": "Software Development",
    "title": "3D Engineering Mastery Bootcamp: Win More Tenders with Blender",
    "tagline": "Course Title:3D Engineering Mastery Bootcamp: Win More Tenders with BlenderTagline:Master professional 3D modeling, animation, and visualization — cre...",
    "description": "Master industry-standard 3D modeling, animation, and export workflows that win contracts, cut prototyping costs, and impress clients. Graduate with a job-ready portfolio and Bravework Studio certificate.",
    "level": "Beginner",
    "instructor": "Ajisefini Yusuf",
    "instructorRole": "Lead 3D & AI Instructor",
    "duration": "2-4 Weeks",
    "chaptersCount": 4,
    "totalHours": "24 Hours",
    "price": "₦50,000",
    "priceUSD": "$33",
    "rating": "4.9",
    "enrolledCount": 56,
    "prerequisites": [
      "Basic computer literacy",
      "Interest in creative technology"
    ],
    "skillsLearned": [
      "Modern Web Architecture",
      "AI-Pair Programming",
      "Dynamic App Logic",
      "Database Integration",
      "Cloud Deployment"
    ],
    "software": [
      "Blender 4.3",
      "EEVEE Next",
      "Cycles"
    ],
    "syllabusModules": [
      {
        "moduleNumber": 1,
        "title": "Foundations & Workspace Setup",
        "description": "Interface navigation, project configuration, and essential tools setup.",
        "lessonsCount": 3,
        "topics": [
          "Tool setup and shortcuts",
          "Core fundamentals",
          "First hands-on project"
        ]
      },
      {
        "moduleNumber": 2,
        "title": "Core Mechanics & Production Workflows",
        "description": "Step-by-step implementation of practical techniques and creative pipelines.",
        "lessonsCount": 4,
        "topics": [
          "Practical technique breakdown",
          "Asset integration",
          "Refining project output"
        ]
      },
      {
        "moduleNumber": 3,
        "title": "Polish, Effects & Optimization",
        "description": "Elevating visual and functional quality with professional details.",
        "lessonsCount": 3,
        "topics": [
          "Visual polish & shaders",
          "Performance optimization",
          "Error fixing & iteration"
        ]
      },
      {
        "moduleNumber": 4,
        "title": "Final Capstone & Portfolio Publishing",
        "description": "Completing client-ready project and exporting for showcase.",
        "lessonsCount": 3,
        "topics": [
          "Final project review",
          "Exporting client deliverables",
          "Portfolio & social showcase"
        ]
      }
    ],
    "iconName": "Sparkles",
    "thumbnailUrl": "https://live.staticflickr.com/65535/54932079078_6b159d5ca6_b.jpg"
  },
  {
    "id": "course-10",
    "category": "3D Animation",
    "title": "3D Animation for Content Creators Curriculum: From Zero to Viral Intro Clip",
    "tagline": "<p><strong>Session Overview</strong></p><ul><li><strong>Title:</strong> From Zero to Viral: Create Stunning 3D Animations for Your Content in Just 2 Hours</li><li><strong>Duration:</strong> 2 hours (90 minutes content + 30 minutes Q&amp;A/networking/sharing clips)</li><li><strong>Format:</strong> Live in-person (Lagos creative hub/co-working space) or online (Zoom with screen sharing + chat for questions)</li><li><strong>Target Audience:</strong> 5–20 aspiring content creators (YouTubers, TikTokers, IG Reels makers, beginners with basic laptop/phone editing setup)</li><li><strong>Objective:</strong> Gain practical Blender skills to create eye-catching 3D animated clips through a hands-on project.</li><li><strong>Key Outcome:</strong> Leave with a short animated low-poly stick figure clip (wave + jump + \"talk\") ready for your next video, plus export tips and a clear path to advanced content workflows.</li></ul><p><strong>Why This Works:</strong></p><ul><li>Immediate Value: Create a reusable animated intro/character hook you can drop into Reels, Shorts, or videos today.</li><li>Professional Appeal: Focus on high-impact social applications like channel branding, storytime explainers, and viral hooks.</li><li>Teaser for Full Program: Introduce basics to build toward stylized characters, full scenes, and client work.</li><li>Social Proof: Include quick testimonials from past students who've boosted views/engagement.</li></ul><p><strong>Welcome &amp; Icebreaker</strong></p><ul><li>Overview of session objectives: Create a fun animated stick figure clip for content intros.</li><li>Preview agenda: Blender basics, build &amp; rig simple character, animate actions, add environment, render/export, applications for social growth.</li></ul><p><strong>The Content Creator 3D Revolution</strong></p><ul><li><strong>The Problem:</strong> Static talking-head videos or plain text overlays get scrolled past; audiences crave motion and personality—leading to low watch time and growth.</li><li><strong>The Solution:</strong> 3D animation (even simple low-poly) boosts engagement 2–3x on TikTok/Reels/Shorts; adds unique branding no AI can fully replicate (custom style, precise control, ownership).</li><li><strong>Real Impact:</strong></li><li class=\"ql-indent-1\">Engagement: Short-form videos with motion see 2–3x higher interaction (TikTok/Reels algorithms favor it).</li><li class=\"ql-indent-1\">Views &amp; Growth: YouTube Shorts with animation hit ~5.9% engagement (top among short-form platforms).</li><li class=\"ql-indent-1\">Monetization Edge: Stand out in crowded feeds—custom animations build loyal audiences faster.</li><li class=\"ql-indent-1\">Blender vs AI: AI is fast but generic/limited; Blender gives full creative control, unique looks, and skills for paid gigs (no \"AI slop\" stigma).</li><li><strong>Key Slide:</strong> \"3D Animation for Creators: 2–3x Engagement Boost, Unique Branding, Professional Edge Over AI.\"</li></ul><p><strong>Blender Crash Course: From Zero to Content Animation</strong></p><p><strong>Part 1: Interface &amp; Navigation</strong></p><ul><li>Download Blender (free from blender.org—if not done from our generic intro).</li><li>Guided Tour:</li><li class=\"ql-indent-1\">3D Viewport as your creative stage for animated clips.</li><li class=\"ql-indent-1\">Tools: Move, Scale, Rotate (like positioning props on set).</li><li class=\"ql-indent-1\">Add Object: Use basic shapes for characters/environments.</li><li>Hands-On: Add a cube, change color, rotate it; quick navigation demo (orbit/zoom/pan + right-click select reminder).</li></ul><p><strong>Part 2: Building the Stick Figure Character</strong></p><ul><li>Step-by-Step: Build simplified low-poly stick figure.</li></ul><ol><li class=\"ql-indent-1\">Base: Cube for body; scale thin.</li><li class=\"ql-indent-1\">Limbs: Cylinders for arms/legs; position &amp; scale.</li><li class=\"ql-indent-1\">Head: Sphere; add small cube mouth for shape key \"talk.\"</li><li class=\"ql-indent-1\">Materials: Apply bright flat colors (Eevee-friendly).</li></ol><ul><li>Guided Practice: Build &amp; pose stick figure; address hardware (keep poly count low, use Solid shading if laggy).</li></ul><p><strong>Animate Your Character: Bring It to Life</strong></p><p><strong>Part 1: Basic Animation Demo</strong></p><ul><li>Keyframing: Animate dynamic actions like wave/jump/talk.</li><li>Live Demo: Animate stick figure.</li></ul><ol><li class=\"ql-indent-1\">Pose keyframe at Frame 1 (rest pose).</li><li class=\"ql-indent-1\">Frame 10–20: Wave arm/jump (move/rotate bones).</li><li class=\"ql-indent-1\">Shape key for mouth flap (\"talk\").</li><li class=\"ql-indent-1\">Timeline &amp; playback controls.</li></ol><ul><li>Content Application: Visualize intros, reactions, or story beats.</li></ul><p><strong>Part 2: Hands-On Animation</strong></p><ul><li>Guided Practice: Set keyframes for wave + jump + mouth flap.</li><li>Customization: Adjust timing/speed; add simple bounce.</li></ul><p><strong>Content Applications: From Reels to YouTube Growth</strong></p><ul><li>Quick Case Studies:</li><li class=\"ql-indent-1\">Channel Intros: Animated avatar welcomes viewers → higher retention.</li><li class=\"ql-indent-1\">Storytime/Reactions: Character \"talks\" key points → more watch time.</li><li class=\"ql-indent-1\">Viral Hooks: Jump/wave with text overlay → 2–3x engagement on Shorts/Reels.</li><li class=\"ql-indent-1\">Brand Building: Custom style stands out vs AI generics.</li><li>Teaser for Full Program:</li><li class=\"ql-indent-1\">Paid course expands to stylized characters, full walk cycles, lip-sync, multi-shot edits, compositing for pro videos.</li><li>Key Message: Today's skills are 10% of full mastery—unlock client work via Bravework Studio or inspire with Kids edutainment.</li></ul><p><strong>Hands-On Challenge &amp; Peer Review</strong></p><ul><li>Mini-Challenge: Enhance clip (add simple background like colorful stage, tweak animation timing).</li><li>Peer Review: Share screen/record short clip; discuss how it fits their content niche.</li><li>Group Discussion: Practical uses (e.g., next Reel idea).</li></ul><p><strong>Q&amp;A, Next Steps, and Call-to-Action</strong></p><ul><li>Next Steps:</li><li class=\"ql-indent-1\">Download Content Creator 3D Starter Kit (low-poly templates, export presets, quick tutorials).</li><li class=\"ql-indent-1\">Join full paid program (e.g., 4-week Content Animation Mastery; next cohort [date]; early bird ends [date]).</li><li class=\"ql-indent-1\">Special Offer: 20% off + free 1:1 feedback on your first clip.</li><li>Export Tips: Render Eevee MP4 (Output → Format: FFmpeg Video, Container: MPEG-4); vertical 1080x1920; transparent sequences (PNG) for overlays in CapCut.</li></ul>",
    "description": "Short-form creators need quick, usable assets (channel intro, Reel hook, storytime avatar). Low-poly keeps it fast/no heavy sculpting. Outcome: Export-ready MP4/transparent sequence for CapCut/InShot/Premiere, vertical 9:16 friendly.",
    "level": "Beginner",
    "instructor": "Ajisefini Yusuf",
    "instructorRole": "Lead 3D & AI Instructor",
    "duration": "false",
    "chaptersCount": 4,
    "totalHours": "24 Hours",
    "price": "Free",
    "priceUSD": "Free",
    "rating": "4.9",
    "enrolledCount": 60,
    "prerequisites": [
      "Basic computer literacy",
      "Interest in creative technology"
    ],
    "skillsLearned": [
      "3D Modeling",
      "Material Shading",
      "Lighting & Cameras",
      "Turntable Animation",
      "CAD / Client Export"
    ],
    "software": [
      "Blender 4.3",
      "EEVEE Next",
      "Cycles"
    ],
    "syllabusModules": [
      {
        "moduleNumber": 1,
        "title": "Foundations & Workspace Setup",
        "description": "Interface navigation, project configuration, and essential tools setup.",
        "lessonsCount": 3,
        "topics": [
          "Tool setup and shortcuts",
          "Core fundamentals",
          "First hands-on project"
        ]
      },
      {
        "moduleNumber": 2,
        "title": "Core Mechanics & Production Workflows",
        "description": "Step-by-step implementation of practical techniques and creative pipelines.",
        "lessonsCount": 4,
        "topics": [
          "Practical technique breakdown",
          "Asset integration",
          "Refining project output"
        ]
      },
      {
        "moduleNumber": 3,
        "title": "Polish, Effects & Optimization",
        "description": "Elevating visual and functional quality with professional details.",
        "lessonsCount": 3,
        "topics": [
          "Visual polish & shaders",
          "Performance optimization",
          "Error fixing & iteration"
        ]
      },
      {
        "moduleNumber": 4,
        "title": "Final Capstone & Portfolio Publishing",
        "description": "Completing client-ready project and exporting for showcase.",
        "lessonsCount": 3,
        "topics": [
          "Final project review",
          "Exporting client deliverables",
          "Portfolio & social showcase"
        ]
      }
    ],
    "iconName": "Sparkles",
    "thumbnailUrl": "https://live.staticflickr.com/65535/55129022439_d169250810_b.jpg"
  },
  {
    "id": "3d-animation-mastery-for-content-creators-build-viral-avatars-intros-explainers",
    "category": "3D Animation",
    "title": "3D Animation Mastery for Content Creators: Build Viral Avatars, Intros & Explainers",
    "tagline": "Target Audience: Aspiring content creators (YouTubers, TikTok/Reels/Shorts makers, IG influencers) who completed the teaser or generic intros—beginner...",
    "description": "This program takes you from simple stick-figure teasers to pro-level stylized low-poly characters, full animations, environments, and composited clips ready for social platforms. Build a reusable animated avatar system, understand workflows for fast iteration, and learn to integrate into CapCut/InShot/Premiere for viral content. Gain skills for personal branding, client gigs via Bravework Studio, or inspiring edutainment (tie-in to Kids arm).",
    "level": "Beginner",
    "instructor": "Ajisefini Yusuf",
    "instructorRole": "Lead 3D & AI Instructor",
    "duration": "2-4 Weeks",
    "chaptersCount": 4,
    "totalHours": "24 Hours",
    "price": "₦15,000",
    "priceUSD": "$10",
    "rating": "4.9",
    "enrolledCount": 60,
    "prerequisites": [
      "Basic computer literacy",
      "Interest in creative technology"
    ],
    "skillsLearned": [
      "3D Modeling",
      "Material Shading",
      "Lighting & Cameras",
      "Turntable Animation",
      "CAD / Client Export"
    ],
    "software": [
      "Blender 4.3",
      "EEVEE Next",
      "Cycles"
    ],
    "syllabusModules": [
      {
        "moduleNumber": 1,
        "title": "Foundations & Workspace Setup",
        "description": "Interface navigation, project configuration, and essential tools setup.",
        "lessonsCount": 3,
        "topics": [
          "Tool setup and shortcuts",
          "Core fundamentals",
          "First hands-on project"
        ]
      },
      {
        "moduleNumber": 2,
        "title": "Core Mechanics & Production Workflows",
        "description": "Step-by-step implementation of practical techniques and creative pipelines.",
        "lessonsCount": 4,
        "topics": [
          "Practical technique breakdown",
          "Asset integration",
          "Refining project output"
        ]
      },
      {
        "moduleNumber": 3,
        "title": "Polish, Effects & Optimization",
        "description": "Elevating visual and functional quality with professional details.",
        "lessonsCount": 3,
        "topics": [
          "Visual polish & shaders",
          "Performance optimization",
          "Error fixing & iteration"
        ]
      },
      {
        "moduleNumber": 4,
        "title": "Final Capstone & Portfolio Publishing",
        "description": "Completing client-ready project and exporting for showcase.",
        "lessonsCount": 3,
        "topics": [
          "Final project review",
          "Exporting client deliverables",
          "Portfolio & social showcase"
        ]
      }
    ],
    "iconName": "Sparkles",
    "thumbnailUrl": "https://live.staticflickr.com/65535/55127894147_3733dcd121_b.jpg"
  },
  {
    "id": "from-sketch-to-screen-create-a-stunning-3d-ankara-dress-in-just-2-hours",
    "category": "Software Development",
    "title": "From Sketch to Screen: Create a Stunning 3D Ankara Dress in Just 2 Hours",
    "tagline": "Slide 1 – Title &amp; WelcomeFrom Sketch to Screen: Master 3D Fashion Visualization in Just 2 HoursDuration: 2 hours (90 min hands-on + 30 min Q&amp;A...",
    "description": "Every participant leaves with a finished, textured, lightly animated 3D dress they can immediately email to clients or post on Instagram.",
    "level": "Beginner",
    "instructor": "Ajisefini Yusuf",
    "instructorRole": "Lead 3D & AI Instructor",
    "duration": "2-4 Weeks",
    "chaptersCount": 4,
    "totalHours": "24 Hours",
    "price": "Free",
    "priceUSD": "Free",
    "rating": "4.9",
    "enrolledCount": 80,
    "prerequisites": [
      "Basic computer literacy",
      "Interest in creative technology"
    ],
    "skillsLearned": [
      "Modern Web Architecture",
      "AI-Pair Programming",
      "Dynamic App Logic",
      "Database Integration",
      "Cloud Deployment"
    ],
    "software": [
      "VS Code",
      "React",
      "Next.js",
      "PostgreSQL",
      "Vercel"
    ],
    "syllabusModules": [
      {
        "moduleNumber": 1,
        "title": "Foundations & Workspace Setup",
        "description": "Interface navigation, project configuration, and essential tools setup.",
        "lessonsCount": 3,
        "topics": [
          "Tool setup and shortcuts",
          "Core fundamentals",
          "First hands-on project"
        ]
      },
      {
        "moduleNumber": 2,
        "title": "Core Mechanics & Production Workflows",
        "description": "Step-by-step implementation of practical techniques and creative pipelines.",
        "lessonsCount": 4,
        "topics": [
          "Practical technique breakdown",
          "Asset integration",
          "Refining project output"
        ]
      },
      {
        "moduleNumber": 3,
        "title": "Polish, Effects & Optimization",
        "description": "Elevating visual and functional quality with professional details.",
        "lessonsCount": 3,
        "topics": [
          "Visual polish & shaders",
          "Performance optimization",
          "Error fixing & iteration"
        ]
      },
      {
        "moduleNumber": 4,
        "title": "Final Capstone & Portfolio Publishing",
        "description": "Completing client-ready project and exporting for showcase.",
        "lessonsCount": 3,
        "topics": [
          "Final project review",
          "Exporting client deliverables",
          "Portfolio & social showcase"
        ]
      }
    ],
    "iconName": "Sparkles",
    "thumbnailUrl": "https://live.staticflickr.com/65535/55145059406_d731728332_b.jpg"
  },
  {
    "id": "3d-fashion-visualization-for-designers",
    "category": "Software Development",
    "title": "3D Fashion Visualization for Designers",
    "tagline": "Program Title: Tryotek’s 3D Fashion Visualization for DesignersTarget: 10 absolute beginner fashion designers (online Zoom)Duration: 4 weeks (3 weeks ...",
    "description": "Master 3D Garment Visualization in Blender — Create stunning dresses, jackets & vibrant Ankara prints that impress clients instantly. 4-week beginner-friendly online course with professional lookbooks, animations & networking. No experience needed.",
    "level": "Beginner",
    "instructor": "Ajisefini Yusuf",
    "instructorRole": "Lead 3D & AI Instructor",
    "duration": "2-4 Weeks",
    "chaptersCount": 4,
    "totalHours": "24 Hours",
    "price": "₦50,000",
    "priceUSD": "$33",
    "rating": "4.9",
    "enrolledCount": 40,
    "prerequisites": [
      "Basic computer literacy",
      "Interest in creative technology"
    ],
    "skillsLearned": [
      "Modern Web Architecture",
      "AI-Pair Programming",
      "Dynamic App Logic",
      "Database Integration",
      "Cloud Deployment"
    ],
    "software": [
      "VS Code",
      "React",
      "Next.js",
      "PostgreSQL",
      "Vercel"
    ],
    "syllabusModules": [
      {
        "moduleNumber": 1,
        "title": "Foundations & Workspace Setup",
        "description": "Interface navigation, project configuration, and essential tools setup.",
        "lessonsCount": 3,
        "topics": [
          "Tool setup and shortcuts",
          "Core fundamentals",
          "First hands-on project"
        ]
      },
      {
        "moduleNumber": 2,
        "title": "Core Mechanics & Production Workflows",
        "description": "Step-by-step implementation of practical techniques and creative pipelines.",
        "lessonsCount": 4,
        "topics": [
          "Practical technique breakdown",
          "Asset integration",
          "Refining project output"
        ]
      },
      {
        "moduleNumber": 3,
        "title": "Polish, Effects & Optimization",
        "description": "Elevating visual and functional quality with professional details.",
        "lessonsCount": 3,
        "topics": [
          "Visual polish & shaders",
          "Performance optimization",
          "Error fixing & iteration"
        ]
      },
      {
        "moduleNumber": 4,
        "title": "Final Capstone & Portfolio Publishing",
        "description": "Completing client-ready project and exporting for showcase.",
        "lessonsCount": 3,
        "topics": [
          "Final project review",
          "Exporting client deliverables",
          "Portfolio & social showcase"
        ]
      }
    ],
    "iconName": "Sparkles",
    "thumbnailUrl": "https://live.staticflickr.com/65535/55145215233_ebeca4bfc4_b.jpg"
  },
  {
    "id": "build-powerful-ai-assistants-for-business-personal-success",
    "category": "AI",
    "title": "Build Powerful AI Assistants for Business & Personal Success",
    "tagline": "Slide 1 – Title &amp; WelcomeFrom Prompt to Productivity: Build Your First Private AI Assistant in Just 2 HoursDuration: 2 hours (90 min hands-on + 30...",
    "description": "Master completely free local AI tools and build powerful, private AI assistants that transform how you work.\nIn this complete 3-level program (Beginner → Intermediate → Advanced), you will go from zero to confidently running your own AI systems on your laptop — no monthly fees, no data leaks, and no internet required.\nLearn to use Ollama, Hugging Face, and other 100% free tools to create AI assistants that handle real business and personal tasks: writing professional emails, summarizing documents, researching opportunities, drafting client proposals, automating workflows, and much more.",
    "level": "Beginner",
    "instructor": "Ajisefini Yusuf",
    "instructorRole": "Lead 3D & AI Instructor",
    "duration": "2-4 Weeks",
    "chaptersCount": 4,
    "totalHours": "24 Hours",
    "price": "Free",
    "priceUSD": "Free",
    "rating": "4.9",
    "enrolledCount": 60,
    "prerequisites": [
      "Basic computer literacy",
      "Interest in creative technology"
    ],
    "skillsLearned": [
      "Local Model Inference",
      "Prompt Engineering",
      "Autonomous Agent Workflows",
      "RAG Knowledge Bases",
      "Offline Privacy"
    ],
    "software": [
      "Ollama",
      "Hugging Face",
      "Jan.ai",
      "LangGraph"
    ],
    "syllabusModules": [
      {
        "moduleNumber": 1,
        "title": "Foundations & Workspace Setup",
        "description": "Interface navigation, project configuration, and essential tools setup.",
        "lessonsCount": 3,
        "topics": [
          "Tool setup and shortcuts",
          "Core fundamentals",
          "First hands-on project"
        ]
      },
      {
        "moduleNumber": 2,
        "title": "Core Mechanics & Production Workflows",
        "description": "Step-by-step implementation of practical techniques and creative pipelines.",
        "lessonsCount": 4,
        "topics": [
          "Practical technique breakdown",
          "Asset integration",
          "Refining project output"
        ]
      },
      {
        "moduleNumber": 3,
        "title": "Polish, Effects & Optimization",
        "description": "Elevating visual and functional quality with professional details.",
        "lessonsCount": 3,
        "topics": [
          "Visual polish & shaders",
          "Performance optimization",
          "Error fixing & iteration"
        ]
      },
      {
        "moduleNumber": 4,
        "title": "Final Capstone & Portfolio Publishing",
        "description": "Completing client-ready project and exporting for showcase.",
        "lessonsCount": 3,
        "topics": [
          "Final project review",
          "Exporting client deliverables",
          "Portfolio & social showcase"
        ]
      }
    ],
    "iconName": "Bot"
  },
  {
    "id": "from-prompt-to-3d-learn-ai-3d-creation-in-just-2-hours",
    "category": "AI",
    "title": "From Prompt to 3D: Learn AI + 3D Creation in Just 2 Hours",
    "tagline": "Teaser Course Outline (Live 2-Hour Session)Slide 1 – Title &amp; WelcomeFrom Prompt to 3D: Master AI + 3D Creation in Just 2 HoursYou will leave with ...",
    "description": "Discover how to combine free Artificial Intelligence tools with Blender to turn simple text prompts into stunning, editable 3D models in minutes. Perfect for beginners who want to create product visuals, characters, environments, or concept art without traditional modeling skills. You will leave with your own AI-generated 3D asset ready to render and present.",
    "level": "Beginner",
    "instructor": "Ajisefini Yusuf",
    "instructorRole": "Lead 3D & AI Instructor",
    "duration": "2-4 Weeks",
    "chaptersCount": 4,
    "totalHours": "24 Hours",
    "price": "Free",
    "priceUSD": "Free",
    "rating": "4.9",
    "enrolledCount": 80,
    "prerequisites": [
      "Basic computer literacy",
      "Interest in creative technology"
    ],
    "skillsLearned": [
      "Local Model Inference",
      "Prompt Engineering",
      "Autonomous Agent Workflows",
      "RAG Knowledge Bases",
      "Offline Privacy"
    ],
    "software": [
      "Ollama",
      "Hugging Face",
      "Jan.ai",
      "LangGraph"
    ],
    "syllabusModules": [
      {
        "moduleNumber": 1,
        "title": "Foundations & Workspace Setup",
        "description": "Interface navigation, project configuration, and essential tools setup.",
        "lessonsCount": 3,
        "topics": [
          "Tool setup and shortcuts",
          "Core fundamentals",
          "First hands-on project"
        ]
      },
      {
        "moduleNumber": 2,
        "title": "Core Mechanics & Production Workflows",
        "description": "Step-by-step implementation of practical techniques and creative pipelines.",
        "lessonsCount": 4,
        "topics": [
          "Practical technique breakdown",
          "Asset integration",
          "Refining project output"
        ]
      },
      {
        "moduleNumber": 3,
        "title": "Polish, Effects & Optimization",
        "description": "Elevating visual and functional quality with professional details.",
        "lessonsCount": 3,
        "topics": [
          "Visual polish & shaders",
          "Performance optimization",
          "Error fixing & iteration"
        ]
      },
      {
        "moduleNumber": 4,
        "title": "Final Capstone & Portfolio Publishing",
        "description": "Completing client-ready project and exporting for showcase.",
        "lessonsCount": 3,
        "topics": [
          "Final project review",
          "Exporting client deliverables",
          "Portfolio & social showcase"
        ]
      }
    ],
    "iconName": "Sparkles",
    "thumbnailUrl": "https://live.staticflickr.com/65535/55268458737_9aa67bbe11_b.jpg"
  },
  {
    "id": "ai-assisted-full-stack-web-development-teaser",
    "category": "Software Development",
    "title": "AI-Assisted Full-Stack Web Development: Teaser",
    "tagline": "2-Hour Teaser (Standalone Beginner Icebreaker)Duration: 2 hours (90 minutes hands-on + 30 minutes Q&amp;A)Target Audience: Complete beginners and curi...",
    "description": "In this fast-paced live teaser, beginners discover the complete modern web development workflow. You’ll go from writing your first line of code to launching a real website online — no prior experience needed. Perfect for aspiring developers, designers who want to code their own sites, freelancers, or anyone who wants to build digital products quickly and professionally.",
    "level": "Beginner",
    "instructor": "Ajisefini Yusuf",
    "instructorRole": "Lead 3D & AI Instructor",
    "duration": "2-4 Weeks",
    "chaptersCount": 4,
    "totalHours": "24 Hours",
    "price": "Free",
    "priceUSD": "Free",
    "rating": "4.9",
    "enrolledCount": 80,
    "prerequisites": [
      "Basic computer literacy",
      "Interest in creative technology"
    ],
    "skillsLearned": [
      "Modern Web Architecture",
      "AI-Pair Programming",
      "Dynamic App Logic",
      "Database Integration",
      "Cloud Deployment"
    ],
    "software": [
      "VS Code",
      "React",
      "Next.js",
      "PostgreSQL",
      "Vercel"
    ],
    "syllabusModules": [
      {
        "moduleNumber": 1,
        "title": "Foundations & Workspace Setup",
        "description": "Interface navigation, project configuration, and essential tools setup.",
        "lessonsCount": 3,
        "topics": [
          "Tool setup and shortcuts",
          "Core fundamentals",
          "First hands-on project"
        ]
      },
      {
        "moduleNumber": 2,
        "title": "Core Mechanics & Production Workflows",
        "description": "Step-by-step implementation of practical techniques and creative pipelines.",
        "lessonsCount": 4,
        "topics": [
          "Practical technique breakdown",
          "Asset integration",
          "Refining project output"
        ]
      },
      {
        "moduleNumber": 3,
        "title": "Polish, Effects & Optimization",
        "description": "Elevating visual and functional quality with professional details.",
        "lessonsCount": 3,
        "topics": [
          "Visual polish & shaders",
          "Performance optimization",
          "Error fixing & iteration"
        ]
      },
      {
        "moduleNumber": 4,
        "title": "Final Capstone & Portfolio Publishing",
        "description": "Completing client-ready project and exporting for showcase.",
        "lessonsCount": 3,
        "topics": [
          "Final project review",
          "Exporting client deliverables",
          "Portfolio & social showcase"
        ]
      }
    ],
    "iconName": "Code",
    "thumbnailUrl": "https://live.staticflickr.com/65535/55269768020_ff5d634fe5_b.jpg"
  },
  {
    "id": "master-computer-basics-in-just-2-hours",
    "category": "Computer Fundamentals",
    "title": "Master Computer Basics in Just 2 Hours",
    "tagline": "Slide 1 – Title &amp; WelcomeFrom Zero to Confident: Master Computer Basics in Just 2 HoursDuration: 2 hours (90 min hands-on + 30 min Q&amp;A)You wil...",
    "description": "Many people feel lost or scared when using a computer because no one ever taught them the fundamentals in a fun, patient way. This 2-hour live teaser shows complete beginners how to confidently navigate Windows (or Linux if preferred), organize files, type faster, browse safely, and create their very first digital document. You’ll go from “I don’t know where to click” to “I can actually get things done” – and you’ll feel proud of your progress.\nPerfect for students, small business owners, retirees, or anyone who wants to stop depending on others for simple computer tasks.",
    "level": "Beginner",
    "instructor": "Ajisefini Yusuf",
    "instructorRole": "Lead 3D & AI Instructor",
    "duration": "2-4 Weeks",
    "chaptersCount": 4,
    "totalHours": "24 Hours",
    "price": "Free",
    "priceUSD": "Free",
    "rating": "4.9",
    "enrolledCount": 80,
    "prerequisites": [
      "Basic computer literacy",
      "Interest in creative technology"
    ],
    "skillsLearned": [
      "Desktop Organization",
      "File Management",
      "Document Typing & Formatting",
      "Spreadsheet Budgeting",
      "Safe Browsing"
    ],
    "software": [
      "Windows 11 / Linux",
      "LibreOffice",
      "OBS Studio",
      "GIMP"
    ],
    "syllabusModules": [
      {
        "moduleNumber": 1,
        "title": "Foundations & Workspace Setup",
        "description": "Interface navigation, project configuration, and essential tools setup.",
        "lessonsCount": 3,
        "topics": [
          "Tool setup and shortcuts",
          "Core fundamentals",
          "First hands-on project"
        ]
      },
      {
        "moduleNumber": 2,
        "title": "Core Mechanics & Production Workflows",
        "description": "Step-by-step implementation of practical techniques and creative pipelines.",
        "lessonsCount": 4,
        "topics": [
          "Practical technique breakdown",
          "Asset integration",
          "Refining project output"
        ]
      },
      {
        "moduleNumber": 3,
        "title": "Polish, Effects & Optimization",
        "description": "Elevating visual and functional quality with professional details.",
        "lessonsCount": 3,
        "topics": [
          "Visual polish & shaders",
          "Performance optimization",
          "Error fixing & iteration"
        ]
      },
      {
        "moduleNumber": 4,
        "title": "Final Capstone & Portfolio Publishing",
        "description": "Completing client-ready project and exporting for showcase.",
        "lessonsCount": 3,
        "topics": [
          "Final project review",
          "Exporting client deliverables",
          "Portfolio & social showcase"
        ]
      }
    ],
    "iconName": "BookOpen",
    "thumbnailUrl": "https://live.staticflickr.com/65535/55269768275_a03e1f8a77_b.jpg"
  },
  {
    "id": "ai-assisted-ui-ux-teaser-course",
    "category": "UI/UX Design",
    "title": "AI-Assisted UI/UX Teaser Course",
    "tagline": "Slide 1 – Title &amp; WelcomeFrom Idea to Clickable Prototype: Master AI-Assisted UI/UX in Just 2 HoursDuration: 2 hours (90 min hands-on + 30 min Q&a...",
    "description": "Turn raw ideas into professional, interactive prototypes in just 2 hours using free AI tools + Figma. This live teaser teaches designers, product managers, and freelancers how to generate smart layouts and user flows instantly with AI, then polish them into pixel-perfect, shareable designs in Figma. You’ll leave with a complete productivity app prototype ready for client presentations — cutting design time dramatically while delivering that “wow” factor.",
    "level": "Beginner",
    "instructor": "Ajisefini Yusuf",
    "instructorRole": "Lead 3D & AI Instructor",
    "duration": "2-4 Weeks",
    "chaptersCount": 4,
    "totalHours": "24 Hours",
    "price": "Free",
    "priceUSD": "Free",
    "rating": "4.9",
    "enrolledCount": 60,
    "prerequisites": [
      "Basic computer literacy",
      "Interest in creative technology"
    ],
    "skillsLearned": [
      "AI Prompt to UI",
      "Figma Prototyping",
      "Design Systems",
      "User Flow Architecture",
      "Developer Handoff"
    ],
    "software": [
      "Figma",
      "Google Stitch",
      "Google Gemini"
    ],
    "syllabusModules": [
      {
        "moduleNumber": 1,
        "title": "Foundations & Workspace Setup",
        "description": "Interface navigation, project configuration, and essential tools setup.",
        "lessonsCount": 3,
        "topics": [
          "Tool setup and shortcuts",
          "Core fundamentals",
          "First hands-on project"
        ]
      },
      {
        "moduleNumber": 2,
        "title": "Core Mechanics & Production Workflows",
        "description": "Step-by-step implementation of practical techniques and creative pipelines.",
        "lessonsCount": 4,
        "topics": [
          "Practical technique breakdown",
          "Asset integration",
          "Refining project output"
        ]
      },
      {
        "moduleNumber": 3,
        "title": "Polish, Effects & Optimization",
        "description": "Elevating visual and functional quality with professional details.",
        "lessonsCount": 3,
        "topics": [
          "Visual polish & shaders",
          "Performance optimization",
          "Error fixing & iteration"
        ]
      },
      {
        "moduleNumber": 4,
        "title": "Final Capstone & Portfolio Publishing",
        "description": "Completing client-ready project and exporting for showcase.",
        "lessonsCount": 3,
        "topics": [
          "Final project review",
          "Exporting client deliverables",
          "Portfolio & social showcase"
        ]
      }
    ],
    "iconName": "Layers",
    "thumbnailUrl": "https://live.staticflickr.com/65535/55269768600_695696b101_b.jpg"
  },
  {
    "id": "build-your-first-private-productivity-assistant",
    "category": "AI",
    "title": "Build Your First Private Productivity Assistant",
    "tagline": "Full 4-Week Course Structure (8-10) ﻿Course Title:Master Free Local AI: Run Ollama + Hugging Face Models and Build Your First Private Productivity Ass...",
    "description": "Master Free Local AI: Run Ollama + Hugging Face Models and Build Your First Private Personal AI Assistant",
    "level": "Beginner",
    "instructor": "Ajisefini Yusuf",
    "instructorRole": "Lead 3D & AI Instructor",
    "duration": "2-4 Weeks",
    "chaptersCount": 4,
    "totalHours": "24 Hours",
    "price": "₦20,000",
    "priceUSD": "$13",
    "rating": "4.9",
    "enrolledCount": 60,
    "prerequisites": [
      "Basic computer literacy",
      "Interest in creative technology"
    ],
    "skillsLearned": [
      "Local Model Inference",
      "Prompt Engineering",
      "Autonomous Agent Workflows",
      "RAG Knowledge Bases",
      "Offline Privacy"
    ],
    "software": [
      "Ollama",
      "Hugging Face",
      "Jan.ai",
      "LangGraph"
    ],
    "syllabusModules": [
      {
        "moduleNumber": 1,
        "title": "Foundations & Workspace Setup",
        "description": "Interface navigation, project configuration, and essential tools setup.",
        "lessonsCount": 3,
        "topics": [
          "Tool setup and shortcuts",
          "Core fundamentals",
          "First hands-on project"
        ]
      },
      {
        "moduleNumber": 2,
        "title": "Core Mechanics & Production Workflows",
        "description": "Step-by-step implementation of practical techniques and creative pipelines.",
        "lessonsCount": 4,
        "topics": [
          "Practical technique breakdown",
          "Asset integration",
          "Refining project output"
        ]
      },
      {
        "moduleNumber": 3,
        "title": "Polish, Effects & Optimization",
        "description": "Elevating visual and functional quality with professional details.",
        "lessonsCount": 3,
        "topics": [
          "Visual polish & shaders",
          "Performance optimization",
          "Error fixing & iteration"
        ]
      },
      {
        "moduleNumber": 4,
        "title": "Final Capstone & Portfolio Publishing",
        "description": "Completing client-ready project and exporting for showcase.",
        "lessonsCount": 3,
        "topics": [
          "Final project review",
          "Exporting client deliverables",
          "Portfolio & social showcase"
        ]
      }
    ],
    "iconName": "Bot",
    "thumbnailUrl": "https://live.staticflickr.com/65535/55269768035_1970146d12_b.jpg"
  },
  {
    "id": "build-agentic-ai-assistants-master-free-local-tools-for-autonomous-productivity",
    "category": "AI",
    "title": "Build Agentic AI Assistants: Master Free Local Tools for Autonomous Productivity",
    "tagline": "Full Course Title:Build Agentic AI Assistants: Master Free Local Tools for Autonomous ProductivityFull 4-Week Course (~10-12 hours total)Week 1: Deepe...",
    "description": "Build Agentic AI Assistants: Master Free Local Tools for Autonomous Productivity\nTake your local AI to the next level. Learn how to create agentic assistants that don’t just chat — they plan, break down tasks, use memory, and complete multi-step work autonomously. You will build practical agents for business automation such as research + drafting reports, client follow-ups, and content pipelines — using only free local tools.",
    "level": "Intermediate",
    "instructor": "Ajisefini Yusuf",
    "instructorRole": "Lead 3D & AI Instructor",
    "duration": "4 Weeks",
    "chaptersCount": 4,
    "totalHours": "24 Hours",
    "price": "₦15,000",
    "priceUSD": "$10",
    "rating": "4.9",
    "enrolledCount": 40,
    "prerequisites": [
      "Completion of beginner module or foundational experience"
    ],
    "skillsLearned": [
      "Local Model Inference",
      "Prompt Engineering",
      "Autonomous Agent Workflows",
      "RAG Knowledge Bases",
      "Offline Privacy"
    ],
    "software": [
      "Ollama",
      "Hugging Face",
      "Jan.ai",
      "LangGraph"
    ],
    "syllabusModules": [
      {
        "moduleNumber": 1,
        "title": "Foundations & Workspace Setup",
        "description": "Interface navigation, project configuration, and essential tools setup.",
        "lessonsCount": 3,
        "topics": [
          "Tool setup and shortcuts",
          "Core fundamentals",
          "First hands-on project"
        ]
      },
      {
        "moduleNumber": 2,
        "title": "Core Mechanics & Production Workflows",
        "description": "Step-by-step implementation of practical techniques and creative pipelines.",
        "lessonsCount": 4,
        "topics": [
          "Practical technique breakdown",
          "Asset integration",
          "Refining project output"
        ]
      },
      {
        "moduleNumber": 3,
        "title": "Polish, Effects & Optimization",
        "description": "Elevating visual and functional quality with professional details.",
        "lessonsCount": 3,
        "topics": [
          "Visual polish & shaders",
          "Performance optimization",
          "Error fixing & iteration"
        ]
      },
      {
        "moduleNumber": 4,
        "title": "Final Capstone & Portfolio Publishing",
        "description": "Completing client-ready project and exporting for showcase.",
        "lessonsCount": 3,
        "topics": [
          "Final project review",
          "Exporting client deliverables",
          "Portfolio & social showcase"
        ]
      }
    ],
    "iconName": "Bot",
    "thumbnailUrl": "https://live.staticflickr.com/65535/55269603564_ea5b5c3c2b_b.jpg"
  },
  {
    "id": "enterprise-agentic-ai-scale-free-local-systems-for-business-productivity",
    "category": "AI",
    "title": "Enterprise Agentic AI: Scale Free Local Systems for Business Productivity",
    "tagline": "Full Course Title:Enterprise Agentic AI: Scale Free Local Systems for Business ProductivityFull 4-Week Course (~12-15 hours total)Week 1: Production D...",
    "description": "Enterprise Agentic AI: Scale Free Local Systems for Business Productivity\nMaster advanced agentic AI for real business impact. Build multi-agent systems, add Retrieval-Augmented Generation (RAG) over your own documents, create scalable workflows, and prepare professional AI solutions for clients or teams. Everything runs locally with free tools while learning exactly when and why paid options might be worth considering later.",
    "level": "Advance",
    "instructor": "Ajisefini Yusuf",
    "instructorRole": "Lead 3D & AI Instructor",
    "duration": "6 Weeks",
    "chaptersCount": 4,
    "totalHours": "24 Hours",
    "price": "₦10,000",
    "priceUSD": "$10",
    "rating": "4.9",
    "enrolledCount": 60,
    "prerequisites": [
      "Completion of beginner module or foundational experience"
    ],
    "skillsLearned": [
      "Local Model Inference",
      "Prompt Engineering",
      "Autonomous Agent Workflows",
      "RAG Knowledge Bases",
      "Offline Privacy"
    ],
    "software": [
      "Ollama",
      "Hugging Face",
      "Jan.ai",
      "LangGraph"
    ],
    "syllabusModules": [
      {
        "moduleNumber": 1,
        "title": "Foundations & Workspace Setup",
        "description": "Interface navigation, project configuration, and essential tools setup.",
        "lessonsCount": 3,
        "topics": [
          "Tool setup and shortcuts",
          "Core fundamentals",
          "First hands-on project"
        ]
      },
      {
        "moduleNumber": 2,
        "title": "Core Mechanics & Production Workflows",
        "description": "Step-by-step implementation of practical techniques and creative pipelines.",
        "lessonsCount": 4,
        "topics": [
          "Practical technique breakdown",
          "Asset integration",
          "Refining project output"
        ]
      },
      {
        "moduleNumber": 3,
        "title": "Polish, Effects & Optimization",
        "description": "Elevating visual and functional quality with professional details.",
        "lessonsCount": 3,
        "topics": [
          "Visual polish & shaders",
          "Performance optimization",
          "Error fixing & iteration"
        ]
      },
      {
        "moduleNumber": 4,
        "title": "Final Capstone & Portfolio Publishing",
        "description": "Completing client-ready project and exporting for showcase.",
        "lessonsCount": 3,
        "topics": [
          "Final project review",
          "Exporting client deliverables",
          "Portfolio & social showcase"
        ]
      }
    ],
    "iconName": "Bot",
    "thumbnailUrl": "https://live.staticflickr.com/65535/55268459397_5587010d9f_b.jpg"
  },
  {
    "id": "ai-3d-foundations-build-your-first-professional-grade-assets",
    "category": "3D Animation",
    "title": "AI + 3D Foundations: Build Your First Professional-Grade Assets",
    "tagline": "Title: AI + 3D Foundations: Build Your First Professional-Grade AssetsDescription:Learn to generate ideas with AI, convert them into clean 3D models i...",
    "description": "Learn to generate ideas with AI, convert them into clean 3D models in Blender, and produce high-quality renders and simple animations. Ideal for complete beginners or designers transitioning from 2D. By the end, you will have a portfolio-ready product visualization and a short animated showcase.",
    "level": "Beginner",
    "instructor": "Ajisefini Yusuf",
    "instructorRole": "Lead 3D & AI Instructor",
    "duration": "2-4 Weeks",
    "chaptersCount": 4,
    "totalHours": "24 Hours",
    "price": "₦15,000",
    "priceUSD": "$10",
    "rating": "4.9",
    "enrolledCount": 60,
    "prerequisites": [
      "Basic computer literacy",
      "Interest in creative technology"
    ],
    "skillsLearned": [
      "3D Modeling",
      "Material Shading",
      "Lighting & Cameras",
      "Turntable Animation",
      "CAD / Client Export"
    ],
    "software": [
      "Blender 4.3",
      "EEVEE Next",
      "Cycles"
    ],
    "syllabusModules": [
      {
        "moduleNumber": 1,
        "title": "Foundations & Workspace Setup",
        "description": "Interface navigation, project configuration, and essential tools setup.",
        "lessonsCount": 3,
        "topics": [
          "Tool setup and shortcuts",
          "Core fundamentals",
          "First hands-on project"
        ]
      },
      {
        "moduleNumber": 2,
        "title": "Core Mechanics & Production Workflows",
        "description": "Step-by-step implementation of practical techniques and creative pipelines.",
        "lessonsCount": 4,
        "topics": [
          "Practical technique breakdown",
          "Asset integration",
          "Refining project output"
        ]
      },
      {
        "moduleNumber": 3,
        "title": "Polish, Effects & Optimization",
        "description": "Elevating visual and functional quality with professional details.",
        "lessonsCount": 3,
        "topics": [
          "Visual polish & shaders",
          "Performance optimization",
          "Error fixing & iteration"
        ]
      },
      {
        "moduleNumber": 4,
        "title": "Final Capstone & Portfolio Publishing",
        "description": "Completing client-ready project and exporting for showcase.",
        "lessonsCount": 3,
        "topics": [
          "Final project review",
          "Exporting client deliverables",
          "Portfolio & social showcase"
        ]
      }
    ],
    "iconName": "Sparkles"
  },
  {
    "id": "ai-3d-workflow-pro-complex-assets-efficient-pipelines",
    "category": "3D Animation",
    "title": "AI + 3D Workflow Pro: Complex Assets & Efficient Pipelines",
    "tagline": "Title: AI + 3D Workflow Pro: Complex Assets &amp; Efficient PipelinesDescription:Take your AI + 3D skills to the next level by creating complex, produ...",
    "description": "Take your AI + 3D skills to the next level by creating complex, production-ready models with advanced topology, custom materials, and dynamic elements. Learn professional workflows used in product design, game development, and visualization studios",
    "level": "Intermediate",
    "instructor": "Ajisefini Yusuf",
    "instructorRole": "Lead 3D & AI Instructor",
    "duration": "4 Weeks",
    "chaptersCount": 4,
    "totalHours": "24 Hours",
    "price": "₦15,000",
    "priceUSD": "$10",
    "rating": "4.9",
    "enrolledCount": 60,
    "prerequisites": [
      "Completion of beginner module or foundational experience"
    ],
    "skillsLearned": [
      "3D Modeling",
      "Material Shading",
      "Lighting & Cameras",
      "Turntable Animation",
      "CAD / Client Export"
    ],
    "software": [
      "Blender 4.3",
      "EEVEE Next",
      "Cycles"
    ],
    "syllabusModules": [
      {
        "moduleNumber": 1,
        "title": "Foundations & Workspace Setup",
        "description": "Interface navigation, project configuration, and essential tools setup.",
        "lessonsCount": 3,
        "topics": [
          "Tool setup and shortcuts",
          "Core fundamentals",
          "First hands-on project"
        ]
      },
      {
        "moduleNumber": 2,
        "title": "Core Mechanics & Production Workflows",
        "description": "Step-by-step implementation of practical techniques and creative pipelines.",
        "lessonsCount": 4,
        "topics": [
          "Practical technique breakdown",
          "Asset integration",
          "Refining project output"
        ]
      },
      {
        "moduleNumber": 3,
        "title": "Polish, Effects & Optimization",
        "description": "Elevating visual and functional quality with professional details.",
        "lessonsCount": 3,
        "topics": [
          "Visual polish & shaders",
          "Performance optimization",
          "Error fixing & iteration"
        ]
      },
      {
        "moduleNumber": 4,
        "title": "Final Capstone & Portfolio Publishing",
        "description": "Completing client-ready project and exporting for showcase.",
        "lessonsCount": 3,
        "topics": [
          "Final project review",
          "Exporting client deliverables",
          "Portfolio & social showcase"
        ]
      }
    ],
    "iconName": "Sparkles",
    "thumbnailUrl": "https://live.staticflickr.com/65535/55268459437_bafc2c4848_b.jpg"
  },
  {
    "id": "ai-3d-mastery-production-pipelines-creative-direction",
    "category": "3D Animation",
    "title": "AI + 3D Mastery: Production Pipelines & Creative Direction",
    "tagline": "Title: AI + 3D Mastery: Production Pipelines &amp; Creative DirectionDescription:Master cutting-edge AI + 3D integration for full production pipelines...",
    "description": "Master cutting-edge AI + 3D integration for full production pipelines. Create high-end scenes, procedural systems, character assets, and automated workflows. Designed for those aiming for professional freelance, studio work, or personal IP development.",
    "level": "Advance",
    "instructor": "Ajisefini Yusuf",
    "instructorRole": "Lead 3D & AI Instructor",
    "duration": "6 Weeks",
    "chaptersCount": 4,
    "totalHours": "24 Hours",
    "price": "₦15,000",
    "priceUSD": "$10",
    "rating": "4.9",
    "enrolledCount": 60,
    "prerequisites": [
      "Completion of beginner module or foundational experience"
    ],
    "skillsLearned": [
      "3D Modeling",
      "Material Shading",
      "Lighting & Cameras",
      "Turntable Animation",
      "CAD / Client Export"
    ],
    "software": [
      "Blender 4.3",
      "EEVEE Next",
      "Cycles"
    ],
    "syllabusModules": [
      {
        "moduleNumber": 1,
        "title": "Foundations & Workspace Setup",
        "description": "Interface navigation, project configuration, and essential tools setup.",
        "lessonsCount": 3,
        "topics": [
          "Tool setup and shortcuts",
          "Core fundamentals",
          "First hands-on project"
        ]
      },
      {
        "moduleNumber": 2,
        "title": "Core Mechanics & Production Workflows",
        "description": "Step-by-step implementation of practical techniques and creative pipelines.",
        "lessonsCount": 4,
        "topics": [
          "Practical technique breakdown",
          "Asset integration",
          "Refining project output"
        ]
      },
      {
        "moduleNumber": 3,
        "title": "Polish, Effects & Optimization",
        "description": "Elevating visual and functional quality with professional details.",
        "lessonsCount": 3,
        "topics": [
          "Visual polish & shaders",
          "Performance optimization",
          "Error fixing & iteration"
        ]
      },
      {
        "moduleNumber": 4,
        "title": "Final Capstone & Portfolio Publishing",
        "description": "Completing client-ready project and exporting for showcase.",
        "lessonsCount": 3,
        "topics": [
          "Final project review",
          "Exporting client deliverables",
          "Portfolio & social showcase"
        ]
      }
    ],
    "iconName": "Sparkles",
    "thumbnailUrl": "https://live.staticflickr.com/65535/55269371281_c85eb048d2_b.jpg"
  },
  {
    "id": "building-complete-games-mechanics-enemies-level-design",
    "category": "3D Animation",
    "title": "Building Complete Games – Mechanics, Enemies & Level Design",
    "tagline": "Title: Building Complete Games – Mechanics, Enemies &amp; Level DesignDescriptionDesigned for students who have completed the beginner level or alread...",
    "description": "Designed for students who have completed the beginner level or already know basic movement and scenes. Take your skills to the next level by creating engaging gameplay loops with enemies, combat, puzzles, and polished level design. You'll build two full short games — a 3D third-person adventure and a 2D roguelike — while mastering camera systems, AI, and game feel that make players want to keep playing.",
    "level": "Intermediate",
    "instructor": "Ajisefini Yusuf",
    "instructorRole": "Lead 3D & AI Instructor",
    "duration": "4 Weeks",
    "chaptersCount": 4,
    "totalHours": "24 Hours",
    "price": "₦25,000",
    "priceUSD": "$17",
    "rating": "4.9",
    "enrolledCount": 52,
    "prerequisites": [
      "Completion of beginner module or foundational experience"
    ],
    "skillsLearned": [
      "3D Modeling",
      "Material Shading",
      "Lighting & Cameras",
      "Turntable Animation",
      "CAD / Client Export"
    ],
    "software": [
      "Blender 4.3",
      "EEVEE Next",
      "Cycles"
    ],
    "syllabusModules": [
      {
        "moduleNumber": 1,
        "title": "Foundations & Workspace Setup",
        "description": "Interface navigation, project configuration, and essential tools setup.",
        "lessonsCount": 3,
        "topics": [
          "Tool setup and shortcuts",
          "Core fundamentals",
          "First hands-on project"
        ]
      },
      {
        "moduleNumber": 2,
        "title": "Core Mechanics & Production Workflows",
        "description": "Step-by-step implementation of practical techniques and creative pipelines.",
        "lessonsCount": 4,
        "topics": [
          "Practical technique breakdown",
          "Asset integration",
          "Refining project output"
        ]
      },
      {
        "moduleNumber": 3,
        "title": "Polish, Effects & Optimization",
        "description": "Elevating visual and functional quality with professional details.",
        "lessonsCount": 3,
        "topics": [
          "Visual polish & shaders",
          "Performance optimization",
          "Error fixing & iteration"
        ]
      },
      {
        "moduleNumber": 4,
        "title": "Final Capstone & Portfolio Publishing",
        "description": "Completing client-ready project and exporting for showcase.",
        "lessonsCount": 3,
        "topics": [
          "Final project review",
          "Exporting client deliverables",
          "Portfolio & social showcase"
        ]
      }
    ],
    "iconName": "Sparkles",
    "thumbnailUrl": "https://live.staticflickr.com/65535/55269602824_329f2dcd43_b.jpg"
  },
  {
    "id": "professional-game-development-ue-systems-multiplayer-publishing",
    "category": "3D Animation",
    "title": "Professional Game Development (UE) – Systems, Multiplayer & Publishing",
    "tagline": "Title: Professional Game Development – Systems, Multiplayer &amp; PublishingDescriptionFor serious creators ready for industry-level skills. Master ad...",
    "description": "For serious creators ready for industry-level skills. Master advanced systems like multiplayer networking, procedural generation, dynamic UI, and professional polish. Build a complete multiplayer co-op experience and a standout portfolio piece ready for public release. Learn how to optimize, monetize, and market your games so you can confidently publish on major platforms and attract players or clients.",
    "level": "Beginner",
    "instructor": "Ajisefini Yusuf",
    "instructorRole": "Lead 3D & AI Instructor",
    "duration": "2-4 Weeks",
    "chaptersCount": 4,
    "totalHours": "24 Hours",
    "price": "₦30,000",
    "priceUSD": "$20",
    "rating": "4.9",
    "enrolledCount": 60,
    "prerequisites": [
      "Basic computer literacy",
      "Interest in creative technology"
    ],
    "skillsLearned": [
      "3D Modeling",
      "Material Shading",
      "Lighting & Cameras",
      "Turntable Animation",
      "CAD / Client Export"
    ],
    "software": [
      "Blender 4.3",
      "EEVEE Next",
      "Cycles"
    ],
    "syllabusModules": [
      {
        "moduleNumber": 1,
        "title": "Foundations & Workspace Setup",
        "description": "Interface navigation, project configuration, and essential tools setup.",
        "lessonsCount": 3,
        "topics": [
          "Tool setup and shortcuts",
          "Core fundamentals",
          "First hands-on project"
        ]
      },
      {
        "moduleNumber": 2,
        "title": "Core Mechanics & Production Workflows",
        "description": "Step-by-step implementation of practical techniques and creative pipelines.",
        "lessonsCount": 4,
        "topics": [
          "Practical technique breakdown",
          "Asset integration",
          "Refining project output"
        ]
      },
      {
        "moduleNumber": 3,
        "title": "Polish, Effects & Optimization",
        "description": "Elevating visual and functional quality with professional details.",
        "lessonsCount": 3,
        "topics": [
          "Visual polish & shaders",
          "Performance optimization",
          "Error fixing & iteration"
        ]
      },
      {
        "moduleNumber": 4,
        "title": "Final Capstone & Portfolio Publishing",
        "description": "Completing client-ready project and exporting for showcase.",
        "lessonsCount": 3,
        "topics": [
          "Final project review",
          "Exporting client deliverables",
          "Portfolio & social showcase"
        ]
      }
    ],
    "iconName": "Sparkles"
  },
  {
    "id": "from-zero-to-confident-master-computer-basics",
    "category": "Computer Fundamentals",
    "title": "From Zero to Confident: Master Computer Basics",
    "tagline": "Revised Full Course StructureCourse Title: From Zero to Confident: Master Computer BasicsDescriptionThis complete program transforms complete beginner...",
    "description": "This complete program transforms complete beginners into skilled digital users across three separate, progressive full courses. Each level is now a standalone 4-week program (with its own 2-hour teaser) so students can join at the right pace, complete one level fully before moving to the next, and earn separate certificates. Plenty of depth at every stage with fresh hands-on projects, real-life Nigerian examples (market budgeting, family records, small shop management), and recorded sessions for lifetime access.",
    "level": "Beginner",
    "instructor": "Ajisefini Yusuf",
    "instructorRole": "Lead 3D & AI Instructor",
    "duration": "2-4 Weeks",
    "chaptersCount": 4,
    "totalHours": "24 Hours",
    "price": "₦5,000",
    "priceUSD": "$10",
    "rating": "4.9",
    "enrolledCount": 80,
    "prerequisites": [
      "Basic computer literacy",
      "Interest in creative technology"
    ],
    "skillsLearned": [
      "Desktop Organization",
      "File Management",
      "Document Typing & Formatting",
      "Spreadsheet Budgeting",
      "Safe Browsing"
    ],
    "software": [
      "Windows 11 / Linux",
      "LibreOffice",
      "OBS Studio",
      "GIMP"
    ],
    "syllabusModules": [
      {
        "moduleNumber": 1,
        "title": "Foundations & Workspace Setup",
        "description": "Interface navigation, project configuration, and essential tools setup.",
        "lessonsCount": 3,
        "topics": [
          "Tool setup and shortcuts",
          "Core fundamentals",
          "First hands-on project"
        ]
      },
      {
        "moduleNumber": 2,
        "title": "Core Mechanics & Production Workflows",
        "description": "Step-by-step implementation of practical techniques and creative pipelines.",
        "lessonsCount": 4,
        "topics": [
          "Practical technique breakdown",
          "Asset integration",
          "Refining project output"
        ]
      },
      {
        "moduleNumber": 3,
        "title": "Polish, Effects & Optimization",
        "description": "Elevating visual and functional quality with professional details.",
        "lessonsCount": 3,
        "topics": [
          "Visual polish & shaders",
          "Performance optimization",
          "Error fixing & iteration"
        ]
      },
      {
        "moduleNumber": 4,
        "title": "Final Capstone & Portfolio Publishing",
        "description": "Completing client-ready project and exporting for showcase.",
        "lessonsCount": 3,
        "topics": [
          "Final project review",
          "Exporting client deliverables",
          "Portfolio & social showcase"
        ]
      }
    ],
    "iconName": "BookOpen",
    "thumbnailUrl": "https://live.staticflickr.com/65535/55268458702_c15305feaa_b.jpg"
  },
  {
    "id": "daily-productivity-practical-tools",
    "category": "Computer Fundamentals",
    "title": "Daily Productivity & Practical Tools",
    "tagline": "&nbsp;Intermediate Course (4 Weeks) – Daily Productivity &amp; Practical ToolsDescription: For those who completed Beginner (or already know basics). ...",
    "description": "For those who completed Beginner (or already know basics). Master documents, spreadsheets, email, and simple internet tasks to save time in business, school, or home. Turn your computer into a real helper for daily Nigerian life.",
    "level": "Intermediate",
    "instructor": "Ajisefini Yusuf",
    "instructorRole": "Lead 3D & AI Instructor",
    "duration": "4 Weeks",
    "chaptersCount": 4,
    "totalHours": "24 Hours",
    "price": "₦5,000",
    "priceUSD": "$10",
    "rating": "4.9",
    "enrolledCount": 80,
    "prerequisites": [
      "Completion of beginner module or foundational experience"
    ],
    "skillsLearned": [
      "Desktop Organization",
      "File Management",
      "Document Typing & Formatting",
      "Spreadsheet Budgeting",
      "Safe Browsing"
    ],
    "software": [
      "Windows 11 / Linux",
      "LibreOffice",
      "OBS Studio",
      "GIMP"
    ],
    "syllabusModules": [
      {
        "moduleNumber": 1,
        "title": "Foundations & Workspace Setup",
        "description": "Interface navigation, project configuration, and essential tools setup.",
        "lessonsCount": 3,
        "topics": [
          "Tool setup and shortcuts",
          "Core fundamentals",
          "First hands-on project"
        ]
      },
      {
        "moduleNumber": 2,
        "title": "Core Mechanics & Production Workflows",
        "description": "Step-by-step implementation of practical techniques and creative pipelines.",
        "lessonsCount": 4,
        "topics": [
          "Practical technique breakdown",
          "Asset integration",
          "Refining project output"
        ]
      },
      {
        "moduleNumber": 3,
        "title": "Polish, Effects & Optimization",
        "description": "Elevating visual and functional quality with professional details.",
        "lessonsCount": 3,
        "topics": [
          "Visual polish & shaders",
          "Performance optimization",
          "Error fixing & iteration"
        ]
      },
      {
        "moduleNumber": 4,
        "title": "Final Capstone & Portfolio Publishing",
        "description": "Completing client-ready project and exporting for showcase.",
        "lessonsCount": 3,
        "topics": [
          "Final project review",
          "Exporting client deliverables",
          "Portfolio & social showcase"
        ]
      }
    ],
    "iconName": "BookOpen",
    "thumbnailUrl": "https://live.staticflickr.com/65535/55268459917_1890dc0ffb_b.jpg"
  },
  {
    "id": "creativity-data-professional-edge",
    "category": "Computer Fundamentals",
    "title": "Creativity, Data & Professional Edge",
    "tagline": "Advanced Course (4 Weeks) – Creativity, Data &amp; Professional EdgeDescription: For graduates of Intermediate. Unlock presentations, photo editing, b...",
    "description": "Description: For graduates of Intermediate. Unlock presentations, photo editing, basic data analysis, automation tips, and online opportunities. Ideal for small business owners, students, or anyone wanting to stand out professionally.",
    "level": "Advance",
    "instructor": "Ajisefini Yusuf",
    "instructorRole": "Lead 3D & AI Instructor",
    "duration": "6 Weeks",
    "chaptersCount": 4,
    "totalHours": "24 Hours",
    "price": "₦5,000",
    "priceUSD": "$10",
    "rating": "4.9",
    "enrolledCount": 80,
    "prerequisites": [
      "Completion of beginner module or foundational experience"
    ],
    "skillsLearned": [
      "Desktop Organization",
      "File Management",
      "Document Typing & Formatting",
      "Spreadsheet Budgeting",
      "Safe Browsing"
    ],
    "software": [
      "Windows 11 / Linux",
      "LibreOffice",
      "OBS Studio",
      "GIMP"
    ],
    "syllabusModules": [
      {
        "moduleNumber": 1,
        "title": "Foundations & Workspace Setup",
        "description": "Interface navigation, project configuration, and essential tools setup.",
        "lessonsCount": 3,
        "topics": [
          "Tool setup and shortcuts",
          "Core fundamentals",
          "First hands-on project"
        ]
      },
      {
        "moduleNumber": 2,
        "title": "Core Mechanics & Production Workflows",
        "description": "Step-by-step implementation of practical techniques and creative pipelines.",
        "lessonsCount": 4,
        "topics": [
          "Practical technique breakdown",
          "Asset integration",
          "Refining project output"
        ]
      },
      {
        "moduleNumber": 3,
        "title": "Polish, Effects & Optimization",
        "description": "Elevating visual and functional quality with professional details.",
        "lessonsCount": 3,
        "topics": [
          "Visual polish & shaders",
          "Performance optimization",
          "Error fixing & iteration"
        ]
      },
      {
        "moduleNumber": 4,
        "title": "Final Capstone & Portfolio Publishing",
        "description": "Completing client-ready project and exporting for showcase.",
        "lessonsCount": 3,
        "topics": [
          "Final project review",
          "Exporting client deliverables",
          "Portfolio & social showcase"
        ]
      }
    ],
    "iconName": "BookOpen",
    "thumbnailUrl": "https://live.staticflickr.com/65535/55269507398_5922cfbc21_b.jpg"
  },
  {
    "id": "ai-powered-web-launch-build-deploy-your-first-website",
    "category": "Software Development",
    "title": "AI-Powered Web Launch: Build & Deploy Your First Website",
    "tagline": "Duration: 4 weeks (2 hours per week live or recorded)Short Description:Build strong foundational web development skills while leveraging AI to acceler...",
    "description": "Build strong foundational web development skills while leveraging AI to accelerate learning and creation. This tier focuses on static and lightly interactive websites. By the end, you will confidently build and deploy professional-looking websites for yourself or clients using AI as a powerful pair programmer.",
    "level": "Beginner",
    "instructor": "Ajisefini Yusuf",
    "instructorRole": "Lead 3D & AI Instructor",
    "duration": "2-4 Weeks",
    "chaptersCount": 4,
    "totalHours": "24 Hours",
    "price": "₦35,000",
    "priceUSD": "$23",
    "rating": "4.9",
    "enrolledCount": 60,
    "prerequisites": [
      "Basic computer literacy",
      "Interest in creative technology"
    ],
    "skillsLearned": [
      "Modern Web Architecture",
      "AI-Pair Programming",
      "Dynamic App Logic",
      "Database Integration",
      "Cloud Deployment"
    ],
    "software": [
      "VS Code",
      "React",
      "Next.js",
      "PostgreSQL",
      "Vercel"
    ],
    "syllabusModules": [
      {
        "moduleNumber": 1,
        "title": "Foundations & Workspace Setup",
        "description": "Interface navigation, project configuration, and essential tools setup.",
        "lessonsCount": 3,
        "topics": [
          "Tool setup and shortcuts",
          "Core fundamentals",
          "First hands-on project"
        ]
      },
      {
        "moduleNumber": 2,
        "title": "Core Mechanics & Production Workflows",
        "description": "Step-by-step implementation of practical techniques and creative pipelines.",
        "lessonsCount": 4,
        "topics": [
          "Practical technique breakdown",
          "Asset integration",
          "Refining project output"
        ]
      },
      {
        "moduleNumber": 3,
        "title": "Polish, Effects & Optimization",
        "description": "Elevating visual and functional quality with professional details.",
        "lessonsCount": 3,
        "topics": [
          "Visual polish & shaders",
          "Performance optimization",
          "Error fixing & iteration"
        ]
      },
      {
        "moduleNumber": 4,
        "title": "Final Capstone & Portfolio Publishing",
        "description": "Completing client-ready project and exporting for showcase.",
        "lessonsCount": 3,
        "topics": [
          "Final project review",
          "Exporting client deliverables",
          "Portfolio & social showcase"
        ]
      }
    ],
    "iconName": "Layers",
    "thumbnailUrl": "https://live.staticflickr.com/65535/55269769805_783c514337_b.jpg"
  },
  {
    "id": "ai-assisted-dynamic-apps-build-full-stack-applications-fast",
    "category": "Software Development",
    "title": "AI-Assisted Dynamic Apps: Build Full-Stack Applications Fast",
    "tagline": "Full Intermediate Tier CourseDuration: 4 weeks (2 hours per week live or recorded)Description:Move from static websites to dynamic full-stack applicat...",
    "description": "Move from static websites to dynamic full-stack applications. Learn to build apps that store data, handle users, and respond in real time, with AI helping you write complex logic, APIs, and debugging faster than traditional methods.",
    "level": "Intermediate",
    "instructor": "Ajisefini Yusuf",
    "instructorRole": "Lead 3D & AI Instructor",
    "duration": "4 Weeks",
    "chaptersCount": 4,
    "totalHours": "24 Hours",
    "price": "₦25,000",
    "priceUSD": "$17",
    "rating": "4.9",
    "enrolledCount": 60,
    "prerequisites": [
      "Completion of beginner module or foundational experience"
    ],
    "skillsLearned": [
      "Modern Web Architecture",
      "AI-Pair Programming",
      "Dynamic App Logic",
      "Database Integration",
      "Cloud Deployment"
    ],
    "software": [
      "VS Code",
      "React",
      "Next.js",
      "PostgreSQL",
      "Vercel"
    ],
    "syllabusModules": [
      {
        "moduleNumber": 1,
        "title": "Foundations & Workspace Setup",
        "description": "Interface navigation, project configuration, and essential tools setup.",
        "lessonsCount": 3,
        "topics": [
          "Tool setup and shortcuts",
          "Core fundamentals",
          "First hands-on project"
        ]
      },
      {
        "moduleNumber": 2,
        "title": "Core Mechanics & Production Workflows",
        "description": "Step-by-step implementation of practical techniques and creative pipelines.",
        "lessonsCount": 4,
        "topics": [
          "Practical technique breakdown",
          "Asset integration",
          "Refining project output"
        ]
      },
      {
        "moduleNumber": 3,
        "title": "Polish, Effects & Optimization",
        "description": "Elevating visual and functional quality with professional details.",
        "lessonsCount": 3,
        "topics": [
          "Visual polish & shaders",
          "Performance optimization",
          "Error fixing & iteration"
        ]
      },
      {
        "moduleNumber": 4,
        "title": "Final Capstone & Portfolio Publishing",
        "description": "Completing client-ready project and exporting for showcase.",
        "lessonsCount": 3,
        "topics": [
          "Final project review",
          "Exporting client deliverables",
          "Portfolio & social showcase"
        ]
      }
    ],
    "iconName": "Layers",
    "thumbnailUrl": "https://live.staticflickr.com/65535/55268460127_aaeaec781d_b.jpg"
  },
  {
    "id": "ai-augmented-full-stack-mastery-production-ready-saas-scalable-apps",
    "category": "Software Development",
    "title": "AI-Augmented Full-Stack Mastery: Production-Ready SaaS & Scalable Apps",
    "tagline": "Full Advanced Tier CourseDuration: 6 weeks (2–2.5 hours per week live or recorded)Description:Master production-grade AI-augmented full-stack developm...",
    "description": "Master production-grade AI-augmented full-stack development. Learn to architect, optimize, and ship scalable SaaS-level applications at high speed using modern tools and intelligent AI assistance. Designed for those who want to freelance at premium rates or build their own digital products.",
    "level": "Advance",
    "instructor": "Ajisefini Yusuf",
    "instructorRole": "Lead 3D & AI Instructor",
    "duration": "6 Weeks",
    "chaptersCount": 4,
    "totalHours": "24 Hours",
    "price": "₦15,000",
    "priceUSD": "$10",
    "rating": "4.9",
    "enrolledCount": 60,
    "prerequisites": [
      "Completion of beginner module or foundational experience"
    ],
    "skillsLearned": [
      "Modern Web Architecture",
      "AI-Pair Programming",
      "Dynamic App Logic",
      "Database Integration",
      "Cloud Deployment"
    ],
    "software": [
      "VS Code",
      "React",
      "Next.js",
      "PostgreSQL",
      "Vercel"
    ],
    "syllabusModules": [
      {
        "moduleNumber": 1,
        "title": "Foundations & Workspace Setup",
        "description": "Interface navigation, project configuration, and essential tools setup.",
        "lessonsCount": 3,
        "topics": [
          "Tool setup and shortcuts",
          "Core fundamentals",
          "First hands-on project"
        ]
      },
      {
        "moduleNumber": 2,
        "title": "Core Mechanics & Production Workflows",
        "description": "Step-by-step implementation of practical techniques and creative pipelines.",
        "lessonsCount": 4,
        "topics": [
          "Practical technique breakdown",
          "Asset integration",
          "Refining project output"
        ]
      },
      {
        "moduleNumber": 3,
        "title": "Polish, Effects & Optimization",
        "description": "Elevating visual and functional quality with professional details.",
        "lessonsCount": 3,
        "topics": [
          "Visual polish & shaders",
          "Performance optimization",
          "Error fixing & iteration"
        ]
      },
      {
        "moduleNumber": 4,
        "title": "Final Capstone & Portfolio Publishing",
        "description": "Completing client-ready project and exporting for showcase.",
        "lessonsCount": 3,
        "topics": [
          "Final project review",
          "Exporting client deliverables",
          "Portfolio & social showcase"
        ]
      }
    ],
    "iconName": "Code",
    "thumbnailUrl": "https://live.staticflickr.com/65535/55269769800_97aa1f81e4_b.jpg"
  },
  {
    "id": "ai-powered-ui-ux-foundations-from-prompt-to-clickable-prototype",
    "category": "UI/UX Design",
    "title": "AI-Powered UI/UX Foundations: From Prompt to Clickable Prototype",
    "tagline": "Beginner Level: Foundations of AI-Assisted UI/UXDescriptionBuild a strong foundation in modern UI/UX by combining free AI tools with Figma. This begin...",
    "description": "Build a strong foundation in modern UI/UX by combining free AI tools with Figma. This beginner course takes you from basic screen creation to delivering complete, clickable prototypes. Perfect for designers, freelancers, and product enthusiasts who want to move fast and impress clients with professional results in days instead of weeks.",
    "level": "Beginner",
    "instructor": "Ajisefini Yusuf",
    "instructorRole": "Lead 3D & AI Instructor",
    "duration": "2-4 Weeks",
    "chaptersCount": 4,
    "totalHours": "24 Hours",
    "price": "₦20,000",
    "priceUSD": "$13",
    "rating": "4.9",
    "enrolledCount": 60,
    "prerequisites": [
      "Basic computer literacy",
      "Interest in creative technology"
    ],
    "skillsLearned": [
      "AI Prompt to UI",
      "Figma Prototyping",
      "Design Systems",
      "User Flow Architecture",
      "Developer Handoff"
    ],
    "software": [
      "Figma",
      "Google Stitch",
      "Google Gemini"
    ],
    "syllabusModules": [
      {
        "moduleNumber": 1,
        "title": "Foundations & Workspace Setup",
        "description": "Interface navigation, project configuration, and essential tools setup.",
        "lessonsCount": 3,
        "topics": [
          "Tool setup and shortcuts",
          "Core fundamentals",
          "First hands-on project"
        ]
      },
      {
        "moduleNumber": 2,
        "title": "Core Mechanics & Production Workflows",
        "description": "Step-by-step implementation of practical techniques and creative pipelines.",
        "lessonsCount": 4,
        "topics": [
          "Practical technique breakdown",
          "Asset integration",
          "Refining project output"
        ]
      },
      {
        "moduleNumber": 3,
        "title": "Polish, Effects & Optimization",
        "description": "Elevating visual and functional quality with professional details.",
        "lessonsCount": 3,
        "topics": [
          "Visual polish & shaders",
          "Performance optimization",
          "Error fixing & iteration"
        ]
      },
      {
        "moduleNumber": 4,
        "title": "Final Capstone & Portfolio Publishing",
        "description": "Completing client-ready project and exporting for showcase.",
        "lessonsCount": 3,
        "topics": [
          "Final project review",
          "Exporting client deliverables",
          "Portfolio & social showcase"
        ]
      }
    ],
    "iconName": "Layers",
    "thumbnailUrl": "https://live.staticflickr.com/65535/55269508078_b6a0c7a94b_b.jpg"
  },
  {
    "id": "ai-powered-ui-ux-mastery-build-scalable-design-systems-workflows",
    "category": "UI/UX Design",
    "title": "AI-Powered UI/UX Mastery: Build Scalable Design Systems & Workflows",
    "tagline": "Intermediate Level: Efficient &amp; Scalable AI-UI/UX WorkflowsDescriptionTake your skills to the next level by creating consistent, scalable design s...",
    "description": "Take your skills to the next level by creating consistent, scalable design systems and faster workflows. Learn how to handle real client projects with multiple screens, states, and iterations while maintaining speed and quality using AI assistance.",
    "level": "Intermediate",
    "instructor": "Ajisefini Yusuf",
    "instructorRole": "Lead 3D & AI Instructor",
    "duration": "4 Weeks",
    "chaptersCount": 4,
    "totalHours": "24 Hours",
    "price": "₦15,000",
    "priceUSD": "$10",
    "rating": "4.9",
    "enrolledCount": 60,
    "prerequisites": [
      "Completion of beginner module or foundational experience"
    ],
    "skillsLearned": [
      "AI Prompt to UI",
      "Figma Prototyping",
      "Design Systems",
      "User Flow Architecture",
      "Developer Handoff"
    ],
    "software": [
      "Figma",
      "Google Stitch",
      "Google Gemini"
    ],
    "syllabusModules": [
      {
        "moduleNumber": 1,
        "title": "Foundations & Workspace Setup",
        "description": "Interface navigation, project configuration, and essential tools setup.",
        "lessonsCount": 3,
        "topics": [
          "Tool setup and shortcuts",
          "Core fundamentals",
          "First hands-on project"
        ]
      },
      {
        "moduleNumber": 2,
        "title": "Core Mechanics & Production Workflows",
        "description": "Step-by-step implementation of practical techniques and creative pipelines.",
        "lessonsCount": 4,
        "topics": [
          "Practical technique breakdown",
          "Asset integration",
          "Refining project output"
        ]
      },
      {
        "moduleNumber": 3,
        "title": "Polish, Effects & Optimization",
        "description": "Elevating visual and functional quality with professional details.",
        "lessonsCount": 3,
        "topics": [
          "Visual polish & shaders",
          "Performance optimization",
          "Error fixing & iteration"
        ]
      },
      {
        "moduleNumber": 4,
        "title": "Final Capstone & Portfolio Publishing",
        "description": "Completing client-ready project and exporting for showcase.",
        "lessonsCount": 3,
        "topics": [
          "Final project review",
          "Exporting client deliverables",
          "Portfolio & social showcase"
        ]
      }
    ],
    "iconName": "Layers",
    "thumbnailUrl": "https://live.staticflickr.com/65535/55269508083_582cde8a71_b.jpg"
  },
  {
    "id": "ai-powered-ui-ux-professional-enterprise-systems-strategy-leadership",
    "category": "UI/UX Design",
    "title": "AI-Powered UI/UX Professional: Enterprise Systems, Strategy & Leadership",
    "tagline": "Advanced Level: Professional AI-Powered Design Systems &amp; StrategyDescriptionMaster high-end UI/UX practices for agencies, startups, and enterprise...",
    "description": "Master high-end UI/UX practices for agencies, startups, and enterprise projects. Learn to lead design processes, build advanced AI-augmented systems, optimize for accessibility & performance, and prepare designs for seamless developer handoff and team collaboration.",
    "level": "Advance",
    "instructor": "Ajisefini Yusuf",
    "instructorRole": "Lead 3D & AI Instructor",
    "duration": "6 Weeks",
    "chaptersCount": 4,
    "totalHours": "24 Hours",
    "price": "₦10,000",
    "priceUSD": "$10",
    "rating": "4.9",
    "enrolledCount": 60,
    "prerequisites": [
      "Completion of beginner module or foundational experience"
    ],
    "skillsLearned": [
      "AI Prompt to UI",
      "Figma Prototyping",
      "Design Systems",
      "User Flow Architecture",
      "Developer Handoff"
    ],
    "software": [
      "Figma",
      "Google Stitch",
      "Google Gemini"
    ],
    "syllabusModules": [
      {
        "moduleNumber": 1,
        "title": "Foundations & Workspace Setup",
        "description": "Interface navigation, project configuration, and essential tools setup.",
        "lessonsCount": 3,
        "topics": [
          "Tool setup and shortcuts",
          "Core fundamentals",
          "First hands-on project"
        ]
      },
      {
        "moduleNumber": 2,
        "title": "Core Mechanics & Production Workflows",
        "description": "Step-by-step implementation of practical techniques and creative pipelines.",
        "lessonsCount": 4,
        "topics": [
          "Practical technique breakdown",
          "Asset integration",
          "Refining project output"
        ]
      },
      {
        "moduleNumber": 3,
        "title": "Polish, Effects & Optimization",
        "description": "Elevating visual and functional quality with professional details.",
        "lessonsCount": 3,
        "topics": [
          "Visual polish & shaders",
          "Performance optimization",
          "Error fixing & iteration"
        ]
      },
      {
        "moduleNumber": 4,
        "title": "Final Capstone & Portfolio Publishing",
        "description": "Completing client-ready project and exporting for showcase.",
        "lessonsCount": 3,
        "topics": [
          "Final project review",
          "Exporting client deliverables",
          "Portfolio & social showcase"
        ]
      }
    ],
    "iconName": "Layers",
    "thumbnailUrl": "https://live.staticflickr.com/65535/55268461007_4a93dda060_b.jpg"
  },
  {
    "id": "from-zero-to-first-playable-game-with-unity-in-2-hours",
    "category": "Game Development",
    "title": "From Zero to First Playable Game with Unity in 2 Hours",
    "tagline": "2-Hour Live Teaser Course (Unity Only)Course TitleFrom Zero to First Playable Game with Unity in 2 HoursDescriptionJump into game development with Uni...",
    "description": "Description\\n\\nJump into game development with Unity — no experience needed! In this fast-paced 2-hour session, you’ll build and play your own 3D endless runner game from scratch. Learn the Unity editor, add a running character, obstacles, jumping, and scoring. Walk away with a fun, shareable mini-game and the confidence to continue creating.",
    "level": "Beginner",
    "instructor": "Ajisefini Yusuf",
    "instructorRole": "Lead 3D & AI Instructor",
    "duration": "2-4 Weeks",
    "chaptersCount": 4,
    "totalHours": "24 Hours",
    "price": "Free",
    "priceUSD": "Free",
    "rating": "4.9",
    "enrolledCount": 60,
    "prerequisites": [
      "Basic computer literacy",
      "Interest in creative technology"
    ],
    "skillsLearned": [
      "Game Mechanics",
      "Level Design",
      "Player Controls",
      "Audio & Polish",
      "itch.io Publishing"
    ],
    "software": [
      "Unity 6",
      "Visual Studio",
      "C#",
      "itch.io"
    ],
    "syllabusModules": [
      {
        "moduleNumber": 1,
        "title": "Foundations & Workspace Setup",
        "description": "Interface navigation, project configuration, and essential tools setup.",
        "lessonsCount": 3,
        "topics": [
          "Tool setup and shortcuts",
          "Core fundamentals",
          "First hands-on project"
        ]
      },
      {
        "moduleNumber": 2,
        "title": "Core Mechanics & Production Workflows",
        "description": "Step-by-step implementation of practical techniques and creative pipelines.",
        "lessonsCount": 4,
        "topics": [
          "Practical technique breakdown",
          "Asset integration",
          "Refining project output"
        ]
      },
      {
        "moduleNumber": 3,
        "title": "Polish, Effects & Optimization",
        "description": "Elevating visual and functional quality with professional details.",
        "lessonsCount": 3,
        "topics": [
          "Visual polish & shaders",
          "Performance optimization",
          "Error fixing & iteration"
        ]
      },
      {
        "moduleNumber": 4,
        "title": "Final Capstone & Portfolio Publishing",
        "description": "Completing client-ready project and exporting for showcase.",
        "lessonsCount": 3,
        "topics": [
          "Final project review",
          "Exporting client deliverables",
          "Portfolio & social showcase"
        ]
      }
    ],
    "iconName": "Gamepad2",
    "thumbnailUrl": "https://live.staticflickr.com/65535/55268461107_358ded5a84_b.jpg"
  },
  {
    "id": "build-your-first-ready-to-play-game-with-unity",
    "category": "Game Development",
    "title": "Build Your First Ready to Play Game with Unity",
    "tagline": "Full 4-Week Beginner Course (Unity Only) – Detailed OutlineCourse TitleFrom Zero to First Playable Game with Unity in 4 WeeksDescriptionNo prior exper...",
    "description": "No prior experience required. This beginner-friendly course takes you from complete beginner to confidently building and publishing real games using Unity. Through hands-on projects, you’ll master the editor, C# scripting basics, physics, and game feel — ending with two complete games you can proudly share.",
    "level": "Beginner",
    "instructor": "Ajisefini Yusuf",
    "instructorRole": "Lead 3D & AI Instructor",
    "duration": "2-4 Weeks",
    "chaptersCount": 4,
    "totalHours": "24 Hours",
    "price": "₦30,000",
    "priceUSD": "$20",
    "rating": "4.9",
    "enrolledCount": 60,
    "prerequisites": [
      "Basic computer literacy",
      "Interest in creative technology"
    ],
    "skillsLearned": [
      "Game Mechanics",
      "Level Design",
      "Player Controls",
      "Audio & Polish",
      "itch.io Publishing"
    ],
    "software": [
      "Unity 6",
      "Visual Studio",
      "C#",
      "itch.io"
    ],
    "syllabusModules": [
      {
        "moduleNumber": 1,
        "title": "Foundations & Workspace Setup",
        "description": "Interface navigation, project configuration, and essential tools setup.",
        "lessonsCount": 3,
        "topics": [
          "Tool setup and shortcuts",
          "Core fundamentals",
          "First hands-on project"
        ]
      },
      {
        "moduleNumber": 2,
        "title": "Core Mechanics & Production Workflows",
        "description": "Step-by-step implementation of practical techniques and creative pipelines.",
        "lessonsCount": 4,
        "topics": [
          "Practical technique breakdown",
          "Asset integration",
          "Refining project output"
        ]
      },
      {
        "moduleNumber": 3,
        "title": "Polish, Effects & Optimization",
        "description": "Elevating visual and functional quality with professional details.",
        "lessonsCount": 3,
        "topics": [
          "Visual polish & shaders",
          "Performance optimization",
          "Error fixing & iteration"
        ]
      },
      {
        "moduleNumber": 4,
        "title": "Final Capstone & Portfolio Publishing",
        "description": "Completing client-ready project and exporting for showcase.",
        "lessonsCount": 3,
        "topics": [
          "Final project review",
          "Exporting client deliverables",
          "Portfolio & social showcase"
        ]
      }
    ],
    "iconName": "Gamepad2",
    "thumbnailUrl": "https://live.staticflickr.com/65535/55269508588_6d9b5f6fd5_b.jpg"
  },
  {
    "id": "building-engaging-games-with-unity-ai-combat-polish",
    "category": "Game Development",
    "title": "Building Engaging Games with Unity – AI, Combat & Polish",
    "tagline": "Level 2: Intermediate CourseCourse TitleBuilding Engaging Games with Unity – AI, Combat &amp; Polish in 4 WeeksDescriptionFor students who have comple...",
    "description": "For students who have completed the Beginner course or already know basic Unity movement and scenes. This level takes your skills further by teaching you how to create addictive gameplay loops, smart enemies, combat systems, and polished experiences. You will build two complete, more ambitious games while mastering camera work, animations, level design, and game feel that keeps players coming back.",
    "level": "Intermediate",
    "instructor": "Ajisefini Yusuf",
    "instructorRole": "Lead 3D & AI Instructor",
    "duration": "4 Weeks",
    "chaptersCount": 4,
    "totalHours": "24 Hours",
    "price": "₦20,000",
    "priceUSD": "$13",
    "rating": "4.9",
    "enrolledCount": 60,
    "prerequisites": [
      "Completion of beginner module or foundational experience"
    ],
    "skillsLearned": [
      "Game Mechanics",
      "Level Design",
      "Player Controls",
      "Audio & Polish",
      "itch.io Publishing"
    ],
    "software": [
      "Unity 6",
      "Visual Studio",
      "C#",
      "itch.io"
    ],
    "syllabusModules": [
      {
        "moduleNumber": 1,
        "title": "Foundations & Workspace Setup",
        "description": "Interface navigation, project configuration, and essential tools setup.",
        "lessonsCount": 3,
        "topics": [
          "Tool setup and shortcuts",
          "Core fundamentals",
          "First hands-on project"
        ]
      },
      {
        "moduleNumber": 2,
        "title": "Core Mechanics & Production Workflows",
        "description": "Step-by-step implementation of practical techniques and creative pipelines.",
        "lessonsCount": 4,
        "topics": [
          "Practical technique breakdown",
          "Asset integration",
          "Refining project output"
        ]
      },
      {
        "moduleNumber": 3,
        "title": "Polish, Effects & Optimization",
        "description": "Elevating visual and functional quality with professional details.",
        "lessonsCount": 3,
        "topics": [
          "Visual polish & shaders",
          "Performance optimization",
          "Error fixing & iteration"
        ]
      },
      {
        "moduleNumber": 4,
        "title": "Final Capstone & Portfolio Publishing",
        "description": "Completing client-ready project and exporting for showcase.",
        "lessonsCount": 3,
        "topics": [
          "Final project review",
          "Exporting client deliverables",
          "Portfolio & social showcase"
        ]
      }
    ],
    "iconName": "Gamepad2",
    "thumbnailUrl": "https://live.staticflickr.com/65535/55269508533_753c8cd455_b.jpg"
  },
  {
    "id": "professional-unity-development-multiplayer-systems-publishing",
    "category": "Game Development",
    "title": "Professional Unity Development – Multiplayer, Systems & Publishing",
    "tagline": "Level 3: Advanced CourseCourse TitleProfessional Unity Development – Multiplayer, Systems &amp; PublishingDescriptionFor developers ready for industry...",
    "description": "For developers ready for industry-level skills. This advanced course focuses on complex systems, multiplayer networking, high-end polish, and professional publishing practices. You will create production-ready features and a standout portfolio game that demonstrates you can build games others want to play and pay for.",
    "level": "Advance",
    "instructor": "Ajisefini Yusuf",
    "instructorRole": "Lead 3D & AI Instructor",
    "duration": "6 Weeks",
    "chaptersCount": 4,
    "totalHours": "24 Hours",
    "price": "₦10,000",
    "priceUSD": "$10",
    "rating": "4.9",
    "enrolledCount": 60,
    "prerequisites": [
      "Completion of beginner module or foundational experience"
    ],
    "skillsLearned": [
      "Game Mechanics",
      "Level Design",
      "Player Controls",
      "Audio & Polish",
      "itch.io Publishing"
    ],
    "software": [
      "Unity 6",
      "Visual Studio",
      "C#",
      "itch.io"
    ],
    "syllabusModules": [
      {
        "moduleNumber": 1,
        "title": "Foundations & Workspace Setup",
        "description": "Interface navigation, project configuration, and essential tools setup.",
        "lessonsCount": 3,
        "topics": [
          "Tool setup and shortcuts",
          "Core fundamentals",
          "First hands-on project"
        ]
      },
      {
        "moduleNumber": 2,
        "title": "Core Mechanics & Production Workflows",
        "description": "Step-by-step implementation of practical techniques and creative pipelines.",
        "lessonsCount": 4,
        "topics": [
          "Practical technique breakdown",
          "Asset integration",
          "Refining project output"
        ]
      },
      {
        "moduleNumber": 3,
        "title": "Polish, Effects & Optimization",
        "description": "Elevating visual and functional quality with professional details.",
        "lessonsCount": 3,
        "topics": [
          "Visual polish & shaders",
          "Performance optimization",
          "Error fixing & iteration"
        ]
      },
      {
        "moduleNumber": 4,
        "title": "Final Capstone & Portfolio Publishing",
        "description": "Completing client-ready project and exporting for showcase.",
        "lessonsCount": 3,
        "topics": [
          "Final project review",
          "Exporting client deliverables",
          "Portfolio & social showcase"
        ]
      }
    ],
    "iconName": "Gamepad2",
    "thumbnailUrl": "https://live.staticflickr.com/65535/55268461232_f9bc5e5a66_b.jpg"
  },
  {
    "id": "build-your-first-unreal-engine-game-scene-with-ai-in-just",
    "category": "Game Development",
    "title": "Build Your First Unreal Engine Game Scene with AI in Just",
    "tagline": "Course Title:Build Your First Unreal Engine Game Scene with AI in Just 2 HoursDescription:Jump into modern game development in a single fun 2-hour liv...",
    "description": "Jump into modern game development in a single fun 2-hour live session. Using Unreal Engine 5 (free) and free AI tools, you’ll create a complete mini scene — a stylized sci-fi corridor with interactive elements, AI-generated textures, and a simple playable character. Perfect for aspiring indie devs, hobbyists, and creatives who want to see their ideas come to life instantly. By the end, you’ll have a shareable mini-demo ready for portfolios or social media.",
    "level": "Beginner",
    "instructor": "Ajisefini Yusuf",
    "instructorRole": "Lead 3D & AI Instructor",
    "duration": "2-4 Weeks",
    "chaptersCount": 4,
    "totalHours": "24 Hours",
    "price": "Free",
    "priceUSD": "Free",
    "rating": "4.9",
    "enrolledCount": 76,
    "prerequisites": [
      "Basic computer literacy",
      "Interest in creative technology"
    ],
    "skillsLearned": [
      "Game Mechanics",
      "Level Design",
      "Player Controls",
      "Audio & Polish",
      "itch.io Publishing"
    ],
    "software": [
      "Unreal Engine 5",
      "Blueprints",
      "Blender",
      "itch.io"
    ],
    "syllabusModules": [
      {
        "moduleNumber": 1,
        "title": "Foundations & Workspace Setup",
        "description": "Interface navigation, project configuration, and essential tools setup.",
        "lessonsCount": 3,
        "topics": [
          "Tool setup and shortcuts",
          "Core fundamentals",
          "First hands-on project"
        ]
      },
      {
        "moduleNumber": 2,
        "title": "Core Mechanics & Production Workflows",
        "description": "Step-by-step implementation of practical techniques and creative pipelines.",
        "lessonsCount": 4,
        "topics": [
          "Practical technique breakdown",
          "Asset integration",
          "Refining project output"
        ]
      },
      {
        "moduleNumber": 3,
        "title": "Polish, Effects & Optimization",
        "description": "Elevating visual and functional quality with professional details.",
        "lessonsCount": 3,
        "topics": [
          "Visual polish & shaders",
          "Performance optimization",
          "Error fixing & iteration"
        ]
      },
      {
        "moduleNumber": 4,
        "title": "Final Capstone & Portfolio Publishing",
        "description": "Completing client-ready project and exporting for showcase.",
        "lessonsCount": 3,
        "topics": [
          "Final project review",
          "Exporting client deliverables",
          "Portfolio & social showcase"
        ]
      }
    ],
    "iconName": "Gamepad2",
    "thumbnailUrl": "https://live.staticflickr.com/65535/55268459232_7e9a01edc9_b.jpg"
  },
  {
    "id": "unreal-engine-ai-foundations-build-playable-mini-games-from-scratch",
    "category": "Game Development",
    "title": "Unreal Engine + AI Foundations: Build Playable Mini-Games from Scratch",
    "tagline": "Beginner Tier Full CourseTitle: Unreal Engine + AI Foundations: Build Playable Mini-Games from ScratchDescription:Over 4–6 weeks, turn your game ideas...",
    "description": "Over 4–6 weeks, turn your game ideas into real interactive experiences. This beginner-friendly tier teaches you Unreal Engine 5 fundamentals while using free AI tools to speed up asset creation. By the end, you will have 3–4 complete mini-scenes and one fully playable small game (a stylized sci-fi exploration experience with basic interactions). Perfect for complete beginners—no prior coding or 3D experience needed. Live sessions + recorded lessons + project feedback.",
    "level": "Beginner",
    "instructor": "Ajisefini Yusuf",
    "instructorRole": "Lead 3D & AI Instructor",
    "duration": "2-4 Weeks",
    "chaptersCount": 4,
    "totalHours": "24 Hours",
    "price": "₦30,000",
    "priceUSD": "$20",
    "rating": "4.9",
    "enrolledCount": 80,
    "prerequisites": [
      "Basic computer literacy",
      "Interest in creative technology"
    ],
    "skillsLearned": [
      "Game Mechanics",
      "Level Design",
      "Player Controls",
      "Audio & Polish",
      "itch.io Publishing"
    ],
    "software": [
      "Unreal Engine 5",
      "Blueprints",
      "Blender",
      "itch.io"
    ],
    "syllabusModules": [
      {
        "moduleNumber": 1,
        "title": "Foundations & Workspace Setup",
        "description": "Interface navigation, project configuration, and essential tools setup.",
        "lessonsCount": 3,
        "topics": [
          "Tool setup and shortcuts",
          "Core fundamentals",
          "First hands-on project"
        ]
      },
      {
        "moduleNumber": 2,
        "title": "Core Mechanics & Production Workflows",
        "description": "Step-by-step implementation of practical techniques and creative pipelines.",
        "lessonsCount": 4,
        "topics": [
          "Practical technique breakdown",
          "Asset integration",
          "Refining project output"
        ]
      },
      {
        "moduleNumber": 3,
        "title": "Polish, Effects & Optimization",
        "description": "Elevating visual and functional quality with professional details.",
        "lessonsCount": 3,
        "topics": [
          "Visual polish & shaders",
          "Performance optimization",
          "Error fixing & iteration"
        ]
      },
      {
        "moduleNumber": 4,
        "title": "Final Capstone & Portfolio Publishing",
        "description": "Completing client-ready project and exporting for showcase.",
        "lessonsCount": 3,
        "topics": [
          "Final project review",
          "Exporting client deliverables",
          "Portfolio & social showcase"
        ]
      }
    ],
    "iconName": "Gamepad2",
    "thumbnailUrl": "https://live.staticflickr.com/65535/55269769455_8cce449017_b.jpg"
  },
  {
    "id": "unreal-engine-ai-game-mechanics-build-engaging-playable-games",
    "category": "Game Development",
    "title": "Unreal Engine + AI Game Mechanics: Build Engaging Playable Games",
    "tagline": "Intermediate Tier Full CourseTitle: Unreal Engine + AI Game Mechanics: Build Engaging Playable GamesDescription:In this 6-week intermediate course, yo...",
    "description": "In this 6-week intermediate course, you’ll level up from basic scenes to real game mechanics. Learn to design fun gameplay loops, add enemies, create UI systems, and use AI tools to rapidly prototype and polish your projects. By the end, you’ll complete a cohesive small game (e.g., a sci-fi “Survival Runner” or “Mystery Exploration Game” with combat/collection elements) that feels professional and is ready for game jams or portfolio showcases. Live sessions focus on hands-on building with recorded lessons for review.",
    "level": "Intermediate",
    "instructor": "Ajisefini Yusuf",
    "instructorRole": "Lead 3D & AI Instructor",
    "duration": "4 Weeks",
    "chaptersCount": 4,
    "totalHours": "24 Hours",
    "price": "₦20,000",
    "priceUSD": "$13",
    "rating": "4.9",
    "enrolledCount": 60,
    "prerequisites": [
      "Completion of beginner module or foundational experience"
    ],
    "skillsLearned": [
      "Game Mechanics",
      "Level Design",
      "Player Controls",
      "Audio & Polish",
      "itch.io Publishing"
    ],
    "software": [
      "Unreal Engine 5",
      "Blueprints",
      "Blender",
      "itch.io"
    ],
    "syllabusModules": [
      {
        "moduleNumber": 1,
        "title": "Foundations & Workspace Setup",
        "description": "Interface navigation, project configuration, and essential tools setup.",
        "lessonsCount": 3,
        "topics": [
          "Tool setup and shortcuts",
          "Core fundamentals",
          "First hands-on project"
        ]
      },
      {
        "moduleNumber": 2,
        "title": "Core Mechanics & Production Workflows",
        "description": "Step-by-step implementation of practical techniques and creative pipelines.",
        "lessonsCount": 4,
        "topics": [
          "Practical technique breakdown",
          "Asset integration",
          "Refining project output"
        ]
      },
      {
        "moduleNumber": 3,
        "title": "Polish, Effects & Optimization",
        "description": "Elevating visual and functional quality with professional details.",
        "lessonsCount": 3,
        "topics": [
          "Visual polish & shaders",
          "Performance optimization",
          "Error fixing & iteration"
        ]
      },
      {
        "moduleNumber": 4,
        "title": "Final Capstone & Portfolio Publishing",
        "description": "Completing client-ready project and exporting for showcase.",
        "lessonsCount": 3,
        "topics": [
          "Final project review",
          "Exporting client deliverables",
          "Portfolio & social showcase"
        ]
      }
    ],
    "iconName": "Gamepad2",
    "thumbnailUrl": "https://live.staticflickr.com/65535/55269372696_db24704ee8_b.jpg"
  },
  {
    "id": "unreal-engine-ai-professional-production-build-polished-releasable-games",
    "category": "Game Development",
    "title": "Unreal Engine + AI Professional Production: Build Polished Releasable Games",
    "tagline": "Advanced Tier Full CourseTitle: Unreal Engine + AI Professional Production: Build Polished Releasable GamesDescription:This advanced 6-week tier trans...",
    "description": "This advanced 6-week tier transforms you into a capable indie game developer. Master high-end Unreal Engine 5 features, integrate advanced AI systems, optimize for performance, and prepare games for public release. You will complete a polished, portfolio-worthy small game (e.g., a complete sci-fi “Roguelike Survivor” or “Narrative Exploration Adventure” with multiple systems working together). Emphasis on professional workflows, visual excellence, and publish-ready results. Live sessions are highly technical and feedback-focused.",
    "level": "Advance",
    "instructor": "Ajisefini Yusuf",
    "instructorRole": "Lead 3D & AI Instructor",
    "duration": "6 Weeks",
    "chaptersCount": 4,
    "totalHours": "24 Hours",
    "price": "₦10,000",
    "priceUSD": "$10",
    "rating": "4.9",
    "enrolledCount": 80,
    "prerequisites": [
      "Completion of beginner module or foundational experience"
    ],
    "skillsLearned": [
      "Game Mechanics",
      "Level Design",
      "Player Controls",
      "Audio & Polish",
      "itch.io Publishing"
    ],
    "software": [
      "Unreal Engine 5",
      "Blueprints",
      "Blender",
      "itch.io"
    ],
    "syllabusModules": [
      {
        "moduleNumber": 1,
        "title": "Foundations & Workspace Setup",
        "description": "Interface navigation, project configuration, and essential tools setup.",
        "lessonsCount": 3,
        "topics": [
          "Tool setup and shortcuts",
          "Core fundamentals",
          "First hands-on project"
        ]
      },
      {
        "moduleNumber": 2,
        "title": "Core Mechanics & Production Workflows",
        "description": "Step-by-step implementation of practical techniques and creative pipelines.",
        "lessonsCount": 4,
        "topics": [
          "Practical technique breakdown",
          "Asset integration",
          "Refining project output"
        ]
      },
      {
        "moduleNumber": 3,
        "title": "Polish, Effects & Optimization",
        "description": "Elevating visual and functional quality with professional details.",
        "lessonsCount": 3,
        "topics": [
          "Visual polish & shaders",
          "Performance optimization",
          "Error fixing & iteration"
        ]
      },
      {
        "moduleNumber": 4,
        "title": "Final Capstone & Portfolio Publishing",
        "description": "Completing client-ready project and exporting for showcase.",
        "lessonsCount": 3,
        "topics": [
          "Final project review",
          "Exporting client deliverables",
          "Portfolio & social showcase"
        ]
      }
    ],
    "iconName": "Gamepad2",
    "thumbnailUrl": "https://live.staticflickr.com/65535/55269372986_042d362ed0_b.jpg"
  }
];

export const ACADEMY_CAREER_TRACKS: AcademyCareerTrack[] = [
  {
    "id": "bundle-unity-mastery",
    "title": "Complete Unity Game Development Career Track",
    "tagline": "From First Playable Game to AI Combat, 3D Worlds & Multiplayer Publishing",
    "description": "The complete 3-tier Unity pathway taking you from beginner game loops to polished multiplayer games published on itch.io.",
    "coursesIncluded": [
      "Build Your First Ready to Play Game with Unity",
      "Building Engaging Games with Unity – AI, Combat & Polish",
      "Professional Unity Development – Multiplayer, Systems & Publishing"
    ],
    "totalHours": "72+ Hours of Guided Instruction",
    "originalPrice": "₦60,000",
    "originalPriceUSD": "$40",
    "bundlePrice": "₦48,000",
    "bundlePriceUSD": "$32",
    "discountPercentage": 20,
    "careerOutcomes": [
      "Unity Game Developer",
      "Gameplay & Systems Programmer",
      "Indie Game Studio Founder",
      "Published Portfolio on itch.io & Steam"
    ]
  },
  {
    "id": "bundle-unreal-ai",
    "title": "Unreal Engine 5 & AI Game Creation Track",
    "tagline": "Build Next-Gen 3D Games with UE5, Lumen, Blueprints & AI Generative Workflows",
    "description": "Comprehensive multi-level Unreal Engine 5 production program combining AI asset workflows, dynamic combat systems, and publishable releases.",
    "coursesIncluded": [
      "Build Your First Unreal Engine Game Scene with AI in Just",
      "Unreal Engine + AI Foundations: Build Playable Mini-Games from Scratch",
      "Unreal Engine + AI Game Mechanics: Build Engaging Playable Games",
      "Unreal Engine + AI Professional Production: Build Polished Releasable Games"
    ],
    "totalHours": "80+ Hours of Guided Instruction",
    "originalPrice": "₦60,000",
    "originalPriceUSD": "$40",
    "bundlePrice": "₦48,000",
    "bundlePriceUSD": "$32",
    "discountPercentage": 20,
    "careerOutcomes": [
      "Unreal Engine Technical Artist",
      "AI-Assisted Game Designer",
      "Virtual World Creator",
      "Bravework Studio Certification"
    ]
  },
  {
    "id": "bundle-ui-ux-mastery",
    "title": "AI-Powered UI/UX Design Career Track",
    "tagline": "Master Fast AI Prompting, Figma Design Systems & Enterprise Strategy",
    "description": "Go from rapid AI wireframing to advanced scalable design systems and high-converting client interactive prototypes in Figma.",
    "coursesIncluded": [
      "AI-Powered UI/UX Foundations: From Prompt to Clickable Prototype",
      "AI-Powered UI/UX Mastery: Build Scalable Design Systems & Workflows",
      "AI-Powered UI/UX Professional: Enterprise Systems, Strategy & Leadership"
    ],
    "totalHours": "64+ Hours of Guided Instruction",
    "originalPrice": "₦45,000",
    "originalPriceUSD": "$30",
    "bundlePrice": "₦36,000",
    "bundlePriceUSD": "$24",
    "discountPercentage": 20,
    "careerOutcomes": [
      "Lead UI/UX Product Designer",
      "Design Systems Architect",
      "AI Interaction Designer",
      "Figma Prototype Specialist"
    ]
  },
  {
    "id": "bundle-web-fullstack-ai",
    "title": "AI-Augmented Full-Stack Web Development Track",
    "tagline": "Build & Deploy Live Portfolios, Dynamic Web Apps & Production SaaS with AI",
    "description": "Complete full-stack development curriculum leveraging AI coding assistants, React, Next.js 15, TypeScript, Supabase, and PostgreSQL.",
    "coursesIncluded": [
      "AI-Powered Web Launch: Build & Deploy Your First Website",
      "AI-Assisted Dynamic Apps: Build Full-Stack Applications Fast",
      "AI-Augmented Full-Stack Mastery: Production-Ready SaaS & Scalable Apps"
    ],
    "totalHours": "75+ Hours of Guided Instruction",
    "originalPrice": "₦75,000",
    "originalPriceUSD": "$50",
    "bundlePrice": "₦60,000",
    "bundlePriceUSD": "$40",
    "discountPercentage": 20,
    "careerOutcomes": [
      "Full-Stack Web Developer",
      "AI-Augmented Software Engineer",
      "SaaS Product Founder",
      "Freelance Web Consultant"
    ]
  },
  {
    "id": "bundle-agentic-ai-productivity",
    "title": "Private Agentic AI & Autonomous Productivity Track",
    "tagline": "Master Free Local Models (Ollama, Hugging Face), Multi-Agent Teams & RAG",
    "description": "Run 100% private, offline AI assistants on your laptop. Scale from basic local chat to multi-agent business automation and private enterprise RAG.",
    "coursesIncluded": [
      "Build Your First Private Productivity Assistant",
      "Build Agentic AI Assistants: Master Free Local Tools for Autonomous Productivity",
      "Enterprise Agentic AI: Scale Free Local Systems for Business Productivity"
    ],
    "totalHours": "60+ Hours of Guided Instruction",
    "originalPrice": "₦45,000",
    "originalPriceUSD": "$30",
    "bundlePrice": "₦36,000",
    "bundlePriceUSD": "$24",
    "discountPercentage": 20,
    "careerOutcomes": [
      "Autonomous AI Solutions Architect",
      "Enterprise Automation Consultant",
      "Private AI Systems Engineer",
      "Executive Productivity Specialist"
    ]
  },
  {
    "id": "bundle-ai-3d-pipeline",
    "title": "AI + 3D Visual Creation & Production Track",
    "tagline": "Combine Text Prompts, Blender Geometry & Procedural Shaders for Rapid 3D",
    "description": "Master prompt-to-3D workflows, clean mesh retopology in Blender, procedural materials, studio lighting, and client turntable animation.",
    "coursesIncluded": [
      "AI + 3D Foundations: Build Your First Professional-Grade Assets",
      "AI + 3D Workflow Pro: Complex Assets & Efficient Pipelines",
      "AI + 3D Mastery: Production Pipelines & Creative Direction"
    ],
    "totalHours": "70+ Hours of Guided Instruction",
    "originalPrice": "₦45,000",
    "originalPriceUSD": "$30",
    "bundlePrice": "₦36,000",
    "bundlePriceUSD": "$24",
    "discountPercentage": 20,
    "careerOutcomes": [
      "3D Concept & Asset Artist",
      "AI-Augmented 3D Generalist",
      "Commercial Product Visualizer",
      "Creative Studio Lead"
    ]
  },
  {
    "id": "bundle-computer-fundamentals",
    "title": "Complete Computer Fundamentals & Digital Edge Track",
    "tagline": "From Zero to Confident: Typing, File Management, Budgeting, Presentations & Safety",
    "description": "A patient, beginner-friendly 3-stage program designed to give complete digital confidence for work, school, and small business management.",
    "coursesIncluded": [
      "From Zero to Confident: Master Computer Basics",
      "Daily Productivity & Practical Tools",
      "Creativity, Data & Professional Edge"
    ],
    "totalHours": "36+ Hours of Guided Instruction",
    "originalPrice": "₦15,000",
    "originalPriceUSD": "$10",
    "bundlePrice": "₦12,000",
    "bundlePriceUSD": "$8",
    "discountPercentage": 20,
    "careerOutcomes": [
      "Confident Digital Computer Operator",
      "Administrative & Office Assistant",
      "Small Business Records Manager",
      "Digital Literacy Certificate"
    ]
  },
  {
    "id": "bundle-3d-fashion-engineering",
    "title": "3D Specialized Industry Mastery (Fashion & Engineering)",
    "tagline": "Master Blender for Tailoring Ankara Garments & Animated Engineering Tender Visuals",
    "description": "Specialized masterclass track covering digital fashion prototyping, cloth physics, and precise mechanical engineering animations for contract tenders.",
    "coursesIncluded": [
      "Win Your Next Tender in 2 Hours: 3D Visualization for Engineers with Blender",
      "3D Engineering Mastery Bootcamp: Win More Tenders with Blender",
      "From Sketch to Screen: Create a Stunning 3D Ankara Dress in Just 2 Hours",
      "3D Fashion Visualization for Designers"
    ],
    "totalHours": "48+ Hours of Guided Instruction",
    "originalPrice": "₦100,000",
    "originalPriceUSD": "$68",
    "bundlePrice": "₦75,000",
    "bundlePriceUSD": "$50",
    "discountPercentage": 25,
    "careerOutcomes": [
      "3D Fashion Visualizer",
      "Engineering Visualization Consultant",
      "Tender Proposal 3D Specialist",
      "Tryotek & Bravework Portfolio Award"
    ]
  }
];

export const ACADEMY_ALUMNI_SHOWCASE: AcademyAlumniProject[] = [
  {
    id: "alum-1",
    studentName: "Kelechi Eze",
    projectTitle: "Neo-Lagos 2085 Cyberpunk Cinematic",
    courseName: "Unreal Engine + AI Professional Production",
    year: "2025",
    description:
      "Created an award-winning real-time futuristic Lagos cityscape featuring custom modular architecture, Lumen neon lighting, and rainy atmosphere.",
    tools: ["Unreal Engine 5", "Blender", "DaVinci Resolve"],
    achievement: "Hired as Technical Environment Artist at Global CGI Studio",
  },
  {
    id: "alum-2",
    studentName: "Fatima Aliyu",
    projectTitle: "African Ankara 3D Garment Collection",
    courseName: "3D Fashion Visualization for Designers",
    year: "2025",
    description:
      "Built production-ready 3D Ankara fashion lookbooks, featuring custom cloth dynamics, dramatic runway lighting, and client 360-degree animations.",
    tools: ["Blender", "Cloth Simulation", "EEVEE Next"],
    achievement: "Featured at Digital Fashion Innovation Showcase",
  },
  {
    id: "alum-3",
    studentName: "Samuel Adeleke",
    projectTitle: "Logistics SaaS & AI Agent System",
    courseName: "AI-Augmented Full-Stack Mastery",
    year: "2026",
    description:
      "Engineered an offline-first fleet tracking mobile app and responsive web dashboard with automated Paystack invoicing and route optimization.",
    tools: ["React Native", "Next.js", "TypeScript", "PostgreSQL", "Ollama"],
    achievement: "Raised seed funding for local logistics platform",
  },
];

export function cleanSanitizedString(val: any): string {
  if (!val || typeof val !== "string") return "";
  return val.replace(/^["'\\\s]+|["'\\\s]+$/g, "").trim();
}

export function cleanSanitizedUrl(url: any): string | undefined {
  if (!url || typeof url !== "string") return undefined;
  const match = url.match(/https?:\/\/[^\s"'\\<>]+/);
  return match ? match[0] : undefined;
}

export function normalizeBackendCourse(raw: any): AcademyCourseDefinition {
  const koboPrice = Number(raw.price_in_kobo || raw.price || 0);
  const nairaPrice = koboPrice >= 1000 ? Math.round(koboPrice / 100) : koboPrice;
  const formattedNgn = nairaPrice === 0 ? "Free" : `₦${nairaPrice.toLocaleString()}`;
  const usdPrice = nairaPrice === 0 ? "Free" : `$${Math.max(10, Math.round(nairaPrice / 1500))}`;

  const rawTitle = cleanSanitizedString(raw.title || "Academy Masterclass");
  const rawCat = cleanSanitizedString(raw.category || "Creative Technology");
  const rawDesc = cleanSanitizedString(raw.description || "Industry-ready curriculum mentored by active creative directors.");
  const rawExcerpt = cleanSanitizedString(raw.excerpt || "");
  const rawLevelStr = cleanSanitizedString(raw.level || "Beginner");
  const level: "Beginner" | "Intermediate" | "Advance" =
    rawLevelStr === "Intermediate" || rawLevelStr === "Advance" ? rawLevelStr : "Beginner";

  let iconName: AcademyIconName = "GraduationCap";
  const catLower = rawCat.toLowerCase();
  const titleLower = rawTitle.toLowerCase();
  if (catLower.includes("3d") || titleLower.includes("blender") || titleLower.includes("maya")) {
    iconName = "Sparkles";
  } else if (catLower.includes("game") || titleLower.includes("unreal") || titleLower.includes("unity")) {
    iconName = "Gamepad2";
  } else if (catLower.includes("vfx") || titleLower.includes("houdini") || titleLower.includes("nuke")) {
    iconName = "Tv";
  } else if (catLower.includes("ai") || titleLower.includes("assistant") || titleLower.includes("agentic")) {
    iconName = "Bot";
  } else if (catLower.includes("ui") || catLower.includes("ux") || titleLower.includes("ui") || titleLower.includes("ux")) {
    iconName = "Layers";
  } else if (catLower.includes("web") || catLower.includes("code") || catLower.includes("software") || titleLower.includes("full-stack")) {
    iconName = "Code";
  } else if (catLower.includes("computer") || titleLower.includes("computer")) {
    iconName = "BookOpen";
  }

  let software: string[] = [];
  if (Array.isArray(raw.software)) {
    software = raw.software.map((s: any) => cleanSanitizedString(typeof s === "string" ? s : s.name || String(s)));
  } else if (Array.isArray(raw.tools)) {
    software = raw.tools.map((t: any) => cleanSanitizedString(typeof t === "string" ? t : t.name || String(t)));
  }

  let skillsLearned: string[] = [];
  if (Array.isArray(raw.tags)) {
    skillsLearned = raw.tags.map((t: any) => cleanSanitizedString(typeof t === "string" ? t : t.tag_name || String(t)));
  }

  if (software.length === 0) {
    if (titleLower.includes("unity")) software = ["Unity 6", "Visual Studio", "C#", "itch.io"];
    else if (titleLower.includes("unreal")) software = ["Unreal Engine 5", "Blueprints", "Blender"];
    else if (catLower.includes("3d")) software = ["Blender 4.3", "EEVEE Next", "Cycles"];
    else if (catLower.includes("ui") || catLower.includes("ux")) software = ["Figma", "Google Stitch", "Google Gemini"];
    else if (catLower.includes("ai")) software = ["Ollama", "Hugging Face", "Jan.ai", "LangGraph"];
    else if (catLower.includes("software") || catLower.includes("web")) software = ["VS Code", "React", "Next.js", "PostgreSQL", "Vercel"];
    else if (catLower.includes("computer")) software = ["Windows 11 / Linux", "LibreOffice", "OBS Studio", "GIMP"];
    else software = ["Industry Pipeline Tools"];
  }

  if (skillsLearned.length === 0) {
    if (catLower.includes("game")) skillsLearned = ["Game Mechanics", "Level Design", "Player Controls", "Audio & Polish", "Publishing"];
    else if (catLower.includes("3d")) skillsLearned = ["3D Modeling", "Material Shading", "Lighting & Cameras", "Turntable Animation", "CAD / Client Export"];
    else if (catLower.includes("ui") || catLower.includes("ux")) skillsLearned = ["AI Prompt to UI", "Figma Prototyping", "Design Systems", "User Flow Architecture", "Developer Handoff"];
    else if (catLower.includes("ai")) skillsLearned = ["Local Model Inference", "Prompt Engineering", "Autonomous Agent Workflows", "RAG Knowledge Bases", "Offline Privacy"];
    else if (catLower.includes("software") || catLower.includes("web")) skillsLearned = ["Modern Web Architecture", "AI-Pair Programming", "Dynamic App Logic", "Database Integration", "Cloud Deployment"];
    else if (catLower.includes("computer")) skillsLearned = ["Desktop Organization", "File Management", "Document Typing & Formatting", "Spreadsheet Budgeting", "Safe Browsing"];
    else skillsLearned = ["Core Workflows", "Production Pipeline", "Industry Portfolio"];
  }

  let instructorName = "Bravework Faculty";
  if (raw.firstName || raw.lastName) {
    instructorName = `${cleanSanitizedString(raw.firstName || "")} ${cleanSanitizedString(raw.lastName || "")}`.trim();
  } else if (raw.instructor) {
    instructorName = cleanSanitizedString(raw.instructor);
  }

  const syllabusModules: AcademySyllabusModule[] =
    Array.isArray(raw.syllabusModules) && raw.syllabusModules.length > 0
      ? raw.syllabusModules
      : [
          {
            moduleNumber: 1,
            title: "Fundamentals & Workspace Setup",
            description: "Interface navigation, project configuration, and essential tools setup.",
            lessonsCount: 3,
            topics: ["Tool setup and shortcuts", "Core fundamentals", "First hands-on project"],
          },
          {
            moduleNumber: 2,
            title: "Core Mechanics & Production Workflows",
            description: "Step-by-step implementation of practical techniques and creative pipelines.",
            lessonsCount: 4,
            topics: ["Practical technique breakdown", "Asset integration", "Refining project output"],
          },
          {
            moduleNumber: 3,
            title: "Polish, Effects & Optimization",
            description: "Elevating visual and functional quality with professional details.",
            lessonsCount: 3,
            topics: ["Visual polish & shaders", "Performance optimization", "Error fixing & iteration"],
          },
          {
            moduleNumber: 4,
            title: "Final Capstone & Portfolio Publishing",
            description: "Completing client-ready project and exporting for showcase.",
            lessonsCount: 3,
            topics: ["Final project review", "Exporting client deliverables", "Portfolio & social showcase"],
          },
        ];

  let childCourseIds: (string | number)[] = [];
  if (Array.isArray(raw.childCourseIds)) {
    childCourseIds = raw.childCourseIds;
  } else if (typeof raw.childCourseIds === "string") {
    try {
      const parsed = JSON.parse(raw.childCourseIds);
      if (Array.isArray(parsed)) childCourseIds = parsed;
    } catch {
      // Ignored
    }
  }

  return {
    id: String(raw.id || raw.course_id || "course"),
    category: rawCat,
    title: rawTitle,
    tagline: rawExcerpt || (level ? `${level} Track` : "Comprehensive Masterclass"),
    description: rawDesc,
    level,
    instructor: instructorName,
    instructorRole: cleanSanitizedString(raw.bio || raw.instructorRole || "Lead Instructor & Mentor"),
    duration: cleanSanitizedString(raw.duration || (level === "Advance" ? "6 Weeks" : level === "Intermediate" ? "4 Weeks" : "2-4 Weeks")),
    chaptersCount: raw.chaptersCount || syllabusModules.length,
    totalHours: raw.totalHours || (raw.duration && raw.duration.includes("2 Hours") ? "2 Hours" : "24 Hours"),
    price: formattedNgn,
    priceUSD: usdPrice,
    rating: String(raw.rating || "4.9"),
    enrolledCount: Number(raw.enrollmentCount || raw.enrolledCount || 65),
    prerequisites: Array.isArray(raw.prerequisites)
      ? raw.prerequisites
      : level === "Beginner"
      ? ["Basic computer literacy", "Interest in creative technology"]
      : ["Completion of beginner module or foundational experience"],
    skillsLearned,
    software,
    syllabusModules,
    iconName,
    childCourseIds,
    thumbnailUrl: cleanSanitizedUrl(raw.thumbnailUrl || raw.thumbnail_url),
    isForKids: Boolean(raw.isForKids || raw.is_for_kids || false),
  };
}

export function composeBundlesFromCourses(
  courses: AcademyCourseDefinition[],
  rawBackendCourses?: any[]
): AcademyBundleDefinition[] {
  const rawMap = new Map<string, any>();
  if (Array.isArray(rawBackendCourses)) {
    rawBackendCourses.forEach((rc) => {
      rawMap.set(String(rc.id || rc.course_id), rc);
    });
  }

  const courseMap = new Map<string, AcademyCourseDefinition>();
  courses.forEach((c) => {
    courseMap.set(String(c.id), c);
  });

  const composedBundles: AcademyBundleDefinition[] = [];

  courses.forEach((course) => {
    const raw = rawMap.get(String(course.id));
    const childIds: (string | number)[] =
      course.childCourseIds || (raw && raw.childCourseIds) || [];

    if (Array.isArray(childIds) && childIds.length > 0) {
      const getDescendants = (id: string | number): AcademyCourseDefinition[] => {
        const directRaw = rawMap.get(String(id));
        const directCourse = courseMap.get(String(id));
        const subChildren: (string | number)[] =
          (directCourse && directCourse.childCourseIds) ||
          (directRaw && directRaw.childCourseIds) ||
          [];

        const results: AcademyCourseDefinition[] = [];
        if (directCourse) {
          results.push(directCourse);
        }

        subChildren.forEach((subId) => {
          const nested = getDescendants(subId);
          nested.forEach((item) => {
            if (!results.some((existing) => existing.id === item.id)) {
              results.push(item);
            }
          });
        });

        return results;
      };

      const descendantCourses: AcademyCourseDefinition[] = [];
      childIds.forEach((cId) => {
        const nested = getDescendants(cId);
        nested.forEach((item) => {
          if (!descendantCourses.some((existing) => existing.id === item.id)) {
            descendantCourses.push(item);
          }
        });
      });

      if (descendantCourses.length > 0) {
        const bundleCourses = [course, ...descendantCourses];

        const originalPriceNumber = bundleCourses.reduce((sum, c) => {
          const num = parseInt(c.price.replace(/[^\d]/g, ""), 10) || 0;
          return sum + num;
        }, 0);

        const discountPercentage =
          bundleCourses.length === 2 ? 10 : bundleCourses.length >= 3 ? 20 : 0;
        const discountedPriceNumber = Math.round(
          originalPriceNumber * (1 - discountPercentage / 100)
        );

        const originalUsdNumber = Math.round(originalPriceNumber / 1500);
        const discountedUsdNumber = Math.round(discountedPriceNumber / 1500);

        composedBundles.push({
          id: `bundle-${course.id}`,
          courseId: course.id,
          title: `Complete ${course.title} Path`,
          tagline: `Includes ${bundleCourses.length} Comprehensive Masterclass Modules`,
          description: `All-in-one mastery path combining ${bundleCourses.map((b) => b.title).join(", ")}.`,
          coursesIncluded: bundleCourses.map((b) => b.title),
          totalHours: `${bundleCourses.length * 24} Hours`,
          originalPrice: originalPriceNumber === 0 ? "Free" : `₦${originalPriceNumber.toLocaleString()}`,
          originalPriceUSD: originalUsdNumber === 0 ? "Free" : `$${originalUsdNumber}`,
          bundlePrice: discountedPriceNumber === 0 ? "Free" : `₦${discountedPriceNumber.toLocaleString()}`,
          bundlePriceUSD: discountedUsdNumber === 0 ? "Free" : `$${discountedUsdNumber}`,
          discountPercentage,
          careerOutcomes: [
            `Senior ${course.category} Specialist`,
            "Production Pipeline Master",
            "Certified Industry Portfolio",
          ],
          bundleCourses,
        });
      }
    }
  });

  if (composedBundles.length > 0) {
    return composedBundles;
  }

  // Fallback to preset catalog tracks
  return ACADEMY_CAREER_TRACKS;
}

export function filterAcademyCourses(
  courses: AcademyCourseDefinition[],
  searchQuery: string = "",
  category: string = "All",
  level: string = "All",
  audience: "adult" | "kids" | "all" = "all"
): AcademyCourseDefinition[] {
  const query = searchQuery.trim().toLowerCase();
  return courses.filter((c) => {
    if (audience === "adult" && c.isForKids) return false;
    if (audience === "kids" && !c.isForKids) return false;

    const matchesCategory =
      category === "All" || c.category.toLowerCase() === category.toLowerCase();
    const matchesLevel =
      level === "All" || c.level.toLowerCase() === level.toLowerCase();

    if (!matchesCategory || !matchesLevel) return false;
    if (!query) return true;

    return (
      c.title.toLowerCase().includes(query) ||
      c.tagline.toLowerCase().includes(query) ||
      c.description.toLowerCase().includes(query) ||
      c.instructor.toLowerCase().includes(query) ||
      c.category.toLowerCase().includes(query) ||
      (c.software && c.software.some((s) => s.toLowerCase().includes(query))) ||
      (c.skillsLearned && c.skillsLearned.some((sk) => sk.toLowerCase().includes(query)))
    );
  });
}

export function filterAcademyBundles(
  bundles: AcademyBundleDefinition[],
  searchQuery: string = "",
  category: string = "All"
): AcademyBundleDefinition[] {
  const query = searchQuery.trim().toLowerCase();
  return bundles.filter((b) => {
    let matchesCategory = category === "All";
    if (!matchesCategory) {
      const catLower = category.toLowerCase();
      matchesCategory =
        b.title.toLowerCase().includes(catLower) ||
        b.tagline.toLowerCase().includes(catLower) ||
        b.description.toLowerCase().includes(catLower) ||
        (b.bundleCourses &&
          b.bundleCourses.some((bc) =>
            bc.category.toLowerCase().includes(catLower)
          )) ||
        (b.coursesIncluded &&
          b.coursesIncluded.some((c) => c.toLowerCase().includes(catLower)));
    }

    if (!matchesCategory) return false;
    if (!query) return true;

    return (
      b.title.toLowerCase().includes(query) ||
      b.tagline.toLowerCase().includes(query) ||
      b.description.toLowerCase().includes(query) ||
      (b.coursesIncluded &&
        b.coursesIncluded.some((c) => c.toLowerCase().includes(query))) ||
      (b.careerOutcomes &&
        b.careerOutcomes.some((co) => co.toLowerCase().includes(query)))
    );
  });
}
