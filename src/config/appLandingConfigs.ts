export type PhoneScreenType = 'editor' | 'ai' | 'preview';

export interface AppLanguageItem {
  name: string;
  extension: string;
  snippet: string;
  featured?: boolean;
}

export interface AppStepItem {
  number: string;
  title: string;
  description: string;
  screenLabel: string;
  screenType: PhoneScreenType;
  /**
   * Swap this empty string with your own screenshot path or URL
   * (e.g. "/screenshots/editor.png" or "https://...") to replace the built-in IDE screen.
   */
  screenshotUrl: string;
}

export interface AppBenefitItem {
  number: string;
  title: string;
  summary: string;
  detail: string;
  accentMetric: string;
}

export interface AppTrustStat {
  value: string;
  label: string;
}

export interface AppFaqItem {
  question: string;
  answer: string;
}

export interface AppLandingConfig {
  slug: string;
  appName: string;
  maker: string;
  tagline: string;
  promise: string;
  audience: string;
  /**
   * Replace this URL with your direct APK link or Play Store URL anytime.
   */
  downloadUrl: string;
  primaryCtaLabel: string;
  navCtaLabel: string;
  platformNote: string;
  coverImage: string;
  theme: {
    background: string;
    surface: string;
    accentBlue: string;
    accentIndigo: string;
  };
  hero: {
    headline: string;
    subline: string;
  };
  problem: {
    heading: string;
    intro: string;
    painPoints: {
      number: string;
      title: string;
      description: string;
    }[];
  };
  transformation: {
    heading: string;
    beforeLabel: string;
    beforeTitle: string;
    beforePoints: string[];
    afterLabel: string;
    afterTitle: string;
    afterPoints: string[];
  };
  steps: AppStepItem[];
  benefits: AppBenefitItem[];
  languages: AppLanguageItem[];
  trust: {
    heading: string;
    makerStatement: string;
    stats: AppTrustStat[];
  };
  faqs: AppFaqItem[];
  finalCta: {
    heading: string;
    subline: string;
  };
}

/**
 * ============================================================================
 * SINGLE TOP-LEVEL APP CONFIGURATION — CODEVERSE AI
 * Edit values in this object (or duplicate it in APP_LANDING_REGISTRY below)
 * to launch a matching high-converting landing page for any future app.
 * ============================================================================
 */
export const CODEVERSE_AI_CONFIG: AppLandingConfig = {
  slug: 'codeverse-ai',
  appName: 'CodeVerse AI',
  maker: 'Nexora Lab',
  tagline: 'Your Code. Your AI. Your Universe.',
  promise:
    'Turn your phone into a full coding studio, so you can learn, build, and fix code anywhere, with no laptop needed.',
  audience: 'Built for students, self-taught learners, and developers coding on the move.',
  downloadUrl: 'https://codeverseai.netlify.app/',
  primaryCtaLabel: 'Start coding on my phone',
  navCtaLabel: 'Start coding',
  platformNote: 'Free Android App · Android 8.0+ · Ready in seconds',
  coverImage: '/src/assets/images/build_codeverse_ai_1796335860293.jpg',
  theme: {
    background: '#0B0D12',
    surface: '#121622',
    accentBlue: '#3B82F6',
    accentIndigo: '#4F46E5',
  },
  hero: {
    headline: "Your laptop is at home. Your next big idea can't wait.",
    subline:
      'Turn your phone into a full coding studio, so you can learn, build, and fix code anywhere, with no laptop needed.',
  },
  problem: {
    heading: 'Great ideas rarely show up when you are sitting at a desk.',
    intro:
      'Whether an assignment is due on the bus or an idea hits at midnight, traditional dev setups get in the way before you write a single line.',
    painPoints: [
      {
        number: '01.',
        title: 'No laptop within reach',
        description:
          'You have 20 spare minutes between classes or on a commute, but your editor, compilers, and projects are stuck at home.',
      },
      {
        number: '02.',
        title: 'Painful compiler and SDK setup',
        description:
          'Installing toolchains, fixing PATH errors, and configuring runtimes burns hours before beginners ever run Hello World.',
      },
      {
        number: '03.',
        title: 'Getting stuck on errors kills momentum',
        description:
          'One cryptic stack trace with nobody to explain why it failed turns curiosity into closing the screen and walking away.',
      },
    ],
  },
  transformation: {
    heading: 'Before: stuck. After: shipping code from your phone.',
    beforeLabel: 'Before CodeVerse AI',
    beforeTitle: 'Waiting for a desk, fighting errors alone',
    beforePoints: [
      'Ideas fade before you get back to your laptop',
      'Hours lost configuring Kotlin, Python, and C++ compilers',
      'Searching five browser tabs just to decode one syntax error',
      'No way to test HTML5 layouts without a desktop browser setup',
    ],
    afterLabel: 'With CodeVerse AI',
    afterTitle: 'Open your phone, write, ask Gemini, and run',
    afterPoints: [
      'Code in 16+ languages immediately from anywhere',
      'Zero compiler setup—tap Run and see real output in seconds',
      'Real-time Gemini AI explains bugs and suggests clean fixes on the spot',
      'Live HTML5 web preview renders your UI updates as you type',
    ],
  },
  steps: [
    {
      number: '01.',
      title: 'Write in your pocket studio',
      description:
        'Pick from 16+ languages—including Kotlin, Python, C++, and HTML5—with clean syntax highlighting and touch-friendly shortcuts.',
      screenLabel: 'Code Editor',
      screenType: 'editor',
      screenshotUrl: '',
    },
    {
      number: '02.',
      title: 'Ask Gemini AI when stuck',
      description:
        'Highlight an error or ask a plain-English question. Your built-in Gemini mentor explains the cause and gives you a working fix in seconds.',
      screenLabel: 'Gemini AI Mentor',
      screenType: 'ai',
      screenshotUrl: '',
    },
    {
      number: '03.',
      title: 'Run and preview live',
      description:
        'Execute code instantly or watch your HTML5, CSS, and JavaScript website come alive in a real-time preview pane as you type.',
      screenLabel: 'Live HTML5 Preview',
      screenType: 'preview',
      screenshotUrl: '',
    },
  ],
  benefits: [
    {
      number: '01.',
      title: '16+ languages, ready in your pocket',
      summary: 'Write, compile, and run Kotlin, Python, C++, JavaScript, and more with zero setup.',
      detail:
        'Switch between university assignments, backend scripts, and web prototypes in one lightweight Android studio—no local toolchains required.',
      accentMetric: '16+ Runtimes',
    },
    {
      number: '02.',
      title: 'Real-time Gemini AI debugging mentor',
      summary: 'Get unstuck in seconds instead of losing an evening to cryptic error messages.',
      detail:
        'Gemini reads your active file context, explains what broke in clear human language, and walks you through the fix so you actually learn as you ship.',
      accentMetric: 'Instant Debugging',
    },
    {
      number: '03.',
      title: 'Live HTML5 web preview as you type',
      summary: 'See your webpage update in real time without switching apps or deploying.',
      detail:
        'Edit HTML, CSS, and interactive JavaScript directly on your phone and inspect the rendered result immediately inside the studio.',
      accentMetric: 'Real-Time Render',
    },
  ],
  languages: [
    {
      name: 'Kotlin',
      extension: 'Main.kt',
      snippet: 'fun main() = println("Shipping Kotlin from my pocket")',
      featured: true,
    },
    {
      name: 'Python',
      extension: 'solve.py',
      snippet: 'scores = [92, 98, 100]; print(f"Avg: {sum(scores)/len(scores):.1f}")',
      featured: true,
    },
    {
      name: 'C++',
      extension: 'main.cpp',
      snippet: 'std::cout << "Compiled at native speed" << std::endl;',
      featured: true,
    },
    {
      name: 'HTML5',
      extension: 'index.html',
      snippet: '<section class="hero"><h1>Live in Preview</h1></section>',
      featured: true,
    },
    {
      name: 'CSS3',
      extension: 'styles.css',
      snippet: '.card { background: #121622; border: 1px solid #26314d; }',
    },
    {
      name: 'JavaScript',
      extension: 'app.js',
      snippet: 'const ready = (name) => `Hello, ${name}`; console.log(ready("Universe"));',
    },
    {
      name: 'TypeScript',
      extension: 'index.ts',
      snippet: 'type Build = { id: string; ready: boolean };',
    },
    {
      name: 'Java',
      extension: 'App.java',
      snippet: 'System.out.println("CodeVerse AI Studio Ready");',
    },
    {
      name: 'C',
      extension: 'main.c',
      snippet: 'printf("Zero local compiler setup needed\\n");',
    },
    {
      name: 'C#',
      extension: 'Program.cs',
      snippet: 'Console.WriteLine("Running .NET on Android");',
    },
    {
      name: 'Go',
      extension: 'main.go',
      snippet: 'fmt.Println("Fast goroutines from anywhere")',
    },
    {
      name: 'Rust',
      extension: 'main.rs',
      snippet: 'println!("Memory-safe builds in your pocket");',
    },
    {
      name: 'PHP',
      extension: 'index.php',
      snippet: '<?php echo "Dynamic scripts ready instantly"; ?>',
    },
    {
      name: 'Swift',
      extension: 'main.swift',
      snippet: 'let studio = "CodeVerse AI"; print(studio)',
    },
    {
      name: 'SQL',
      extension: 'query.sql',
      snippet: 'SELECT project, status FROM builds WHERE shipped = true;',
    },
    {
      name: 'Dart',
      extension: 'main.dart',
      snippet: 'void main() => print("Clean Dart execution");',
    },
    {
      name: 'Bash',
      extension: 'run.sh',
      snippet: 'echo "Automation scripts tested on the go"',
    },
  ],
  trust: {
    heading: 'Built by Nexora Lab',
    makerStatement:
      'Crafted independently by Nexora Lab for learners and builders who refuse to let hardware limits pause their curiosity. Clean interface, thoughtful performance, and zero bloat.',
    stats: [
      { value: '16+', label: 'Supported Languages' },
      { value: '4.9 / 5', label: 'Early Tester Rating' },
      { value: '10,000+', label: 'Mobile Code Runs' },
    ],
  },
  faqs: [
    {
      question: 'Is CodeVerse AI free to use?',
      answer:
        'Yes. You can download CodeVerse AI and start writing code, using the live HTML5 web preview, and getting unstuck with Gemini AI for free with no paywall blocking you from getting started.',
    },
    {
      question: 'Does it work offline?',
      answer:
        'You can open projects, write and edit your files, and use the local HTML5 web preview offline anytime. Cloud compilation for certain languages and real-time Gemini AI mentoring require an active internet connection.',
    },
    {
      question: 'Which Android versions are supported?',
      answer:
        'CodeVerse AI runs smoothly on Android 8.0 (Oreo) and newer, optimized for both compact phones and larger Android tablets.',
    },
    {
      question: 'Is it safe to install?',
      answer:
        'Yes. Every official build is signed and published directly by Nexora Lab via the official download page, requesting only standard permissions needed to save your code files locally.',
    },
  ],
  finalCta: {
    heading: 'Your pocket is now a coding studio.',
    subline:
      'Install CodeVerse AI on Android, open your first file in seconds, and build whenever inspiration shows up.',
  },
};

/**
 * Registry of all dedicated app landing pages hosted inside NexoraFly.
 * Add new entries here to launch reusable pages for your future apps.
 */
export const APP_LANDING_REGISTRY: Record<string, AppLandingConfig> = {
  [CODEVERSE_AI_CONFIG.slug]: CODEVERSE_AI_CONFIG,
};

export function getAppLandingConfig(slug: string): AppLandingConfig | null {
  return APP_LANDING_REGISTRY[slug.toLowerCase()] || null;
}

/**
 * Resolves whether a NexoraFly catalog build corresponds to a dedicated full-page
 * App Landing experience inside NexoraFly.
 */
export function findAppLandingSlugForBuild(build: {
  id?: string;
  title?: string;
  liveUrl?: string;
}): string | null {
  const titleLower = (build.title || '').trim().toLowerCase();
  const idLower = (build.id || '').trim().toLowerCase();
  const urlLower = (build.liveUrl || '').trim().toLowerCase();

  for (const config of Object.values(APP_LANDING_REGISTRY)) {
    const slug = config.slug.toLowerCase();
    const appName = config.appName.toLowerCase();
    const dlUrl = config.downloadUrl.toLowerCase().replace(/\/+$/, '');
    if (
      idLower.includes(slug) ||
      titleLower === appName ||
      titleLower.includes(appName) ||
      (dlUrl && urlLower.replace(/\/+$/, '') === dlUrl)
    ) {
      return config.slug;
    }
  }
  return null;
}
