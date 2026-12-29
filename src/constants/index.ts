export const siteMeta = {
  name: 'Nitin Pandey',
  firstName: 'Nitin',
  lastName: 'Pandey',
  email: 'nitinpandey5532@gmail.com',
  location: 'VIT Vellore',
  role: 'B.Tech CSE student',
  year: '2026',
  resumePath: '/resume.pdf',
} as const

export const portfolioData = {
  name: siteMeta.name,
  introReveal: {
    accessibleTitle: siteMeta.name,
    skipLabel: 'Skip intro',
    editionLabel: `Portfolio ${siteMeta.year}`,
  },
  kicker: 'B.Tech CSE student · VIT Vellore',
  heroTitle: ['Curious by', 'nature.'],
  intro:
    'I’m Nitin, a computer science student building full-stack web apps, developer tools, and visual CS utilities.',
  caption: 'Scroll down for projects, coursework, and notes.',
  hero: {
    modelLabel: 'Interactive 3D robotic arm',
    nameModeLabel: 'NITIN letters',
    blocksModeLabel: 'Stack blocks game',
    restackLabel: 'Restack',
    nameHint: 'Move your cursor to guide the arm, or switch to the blocks game.',
    blocksHint: 'Watch the arm stack the blocks — click Restack to play again.',
  },
  menuOpenLabel: 'Open navigation menu',
  menuCloseLabel: 'Close navigation menu',
  navigationLabel: 'Main navigation',
  homeLabel: 'Nitin Pandey, home',
  themeToggle: {
    toDark: 'Switch to dark mode',
    toLight: 'Switch to light mode',
  },
  sceneLoaderLabel: 'Loading interactive 3D arm',
  projectsAction: 'View projects',
  aboutAction: 'About me',
  contactAction: 'Get in touch',
  scrollAction: 'Scroll down',
  scrollLabel: 'Scroll to the about section',
  footerAction: 'Back to top',
  footer: 'Nitin Pandey.',
  socialLinksLabel: 'Social links',
  socialLinks: [
    { label: 'GitHub', href: 'https://github.com/pandeynitin-5532' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/nitin-pandey-40238931b/' },
    { label: 'LeetCode', href: 'https://leetcode.com/u/pandeynitin/' },
    { label: 'Email', href: `mailto:${siteMeta.email}` },
  ],
  navigation: [
    { id: 'home', label: 'Home' },
    { id: 'about', label: 'About' },
    { id: 'skills', label: 'Skills' },
    { id: 'projects', label: 'Projects' },
    { id: 'journey', label: 'Journey' },
  ],
  about: {
    eyebrow: 'About me',
    title: 'My path in computer science.',
    story: {
      lead: 'I’m a B.Tech CSE student who enjoys building full-stack web apps and developer tools while strengthening my foundations in data structures and algorithms.',
      entries: [
        { label: 'Current focus', value: 'HRMS' },
        { label: 'Education', value: 'B.Tech CSE · VIT Vellore' },
        { label: 'Looking ahead', value: 'Growing into a thoughtful, reliable software engineer.' },
      ],
    },
    resume: {
      buttonLabel: 'Download resume',
      downloadPath: siteMeta.resumePath,
    },
    portrait: {
      src: '/images/profile.png',
      alt: 'Nitin Pandey smiling outdoors with hills in the background',
      caption: 'Nitin Pandey · VIT Vellore',
    },
    cards: [
      {
        number: '01',
        title: 'Full-stack builder',
        description:
          'Building end-to-end web applications with MongoDB, Express, React, and Node.js.',
      },
      {
        number: '02',
        title: 'Programming & problem solving',
        description:
          'Writing solutions across C, C++, Python, and Java with a steady focus on data structures and algorithms.',
      },
    ],
  },
  skills: {
    eyebrow: 'Toolkit',
    title: 'What I work with.',
    description: 'Core languages, web technologies, and computer science foundations.',
    groups: [
      { name: 'Web Stack', items: ['MongoDB', 'Express', 'React', 'Node.js'] },
      { name: 'Languages', items: ['C', 'C++', 'Python', 'Java'] },
      { name: 'Foundations', items: ['Data Structures & Algorithms'] },
    ],
  },
  journey: {
    eyebrow: 'Timeline',
    title: 'The path so far.',
    entries: [
      {
        type: 'Education',
        title: 'B.Tech in Computer Science and Engineering',
        organization: 'VIT Vellore',
        description: 'Currently pursuing a degree in Computer Science and Engineering.',
        date: 'Current',
      },
    ],
  },
  projects: {
    eyebrow: 'Selected work',
    title: 'Projects.',
    description: 'Hands-on software projects — toggle between cards and index view, or inspect each flow.',
    filters: [
      { id: 'all', label: 'All' },
      { id: 'web', label: 'Web & software' },
      { id: 'team', label: 'Team project' },
    ],
    caseStudyLabel: 'Case study',
    quickFlowLabel: 'How it works',
    hideFlowLabel: 'Hide flow',
    backLabel: 'Back to projects',
    nextLabel: 'Next project',
    prevLabel: 'Previous project',
    notFoundTitle: 'Project not found',
    notFoundDescription: 'This case study does not exist in the project index.',
    projectLinksLabel: 'Project links',
    problemLabel: 'Problem',
    approachLabel: 'Approach',
    flowLabel: 'System flow',
    githubLabel: 'GitHub',
    items: [
      {
        number: '01',
        id: 'online-judge',
        name: 'Online Judge',
        cover: '/images/project-online-judge.jpg',
        coverAlt: 'Online Judge code editor and test verdict interface',
        category: 'web',
        categoryLabel: 'Web & software',
        date: 'May 2026',
        description:
          'Choose a problem, write and submit code, then receive a verdict after running against test cases.',
        tags: ['MERN'],
        github: 'https://github.com/pandeynitin-5532/Online-judge',
        caseStudy: {
          problem: 'Practising code needs quick, consistent feedback on submissions.',
          approach:
            'A MERN web platform where users select a problem, submit code, and inspect test verdicts.',
        },
        flow: [
          {
            label: 'Select problem',
            detail: 'Pick a coding problem and review its prompt and expected constraints.',
          },
          {
            label: 'Write & submit',
            detail: 'Draft your solution in the browser and send it to the judge service.',
          },
          {
            label: 'Run test cases',
            detail: 'Execute the submitted code against the problem test suite.',
          },
          {
            label: 'Return verdict',
            detail: 'Display the resulting verdict so you can iterate right away.',
          },
        ],
      },
      {
        number: '02',
        id: 'mini-git',
        name: 'Mini Git',
        cover: '/images/project-mini-git.jpg',
        coverAlt: 'Mini Git commit branch graph and visual diff summary',
        category: 'web',
        categoryLabel: 'Web & software',
        date: 'December 2026',
        description: 'Stage and commit changes, then generate AI output based on the saved diff.',
        tags: ['Version control', 'AI-powered'],
        github: 'https://github.com/pandeynitin-5532/semgit',
        caseStudy: {
          problem: 'Version control internals and diff workflows can feel like a black box.',
          approach:
            'A simplified Git-like system that pairs staging and commits with AI output generated from saved diffs.',
        },
        flow: [
          {
            label: 'Stage changes',
            detail: 'Select updated files to include in the next snapshot.',
          },
          {
            label: 'Commit snapshot',
            detail: 'Record the staged state inside the simplified repository history.',
          },
          {
            label: 'Extract diff',
            detail: 'Compare saved changes to inspect what was added, removed, or modified.',
          },
          {
            label: 'AI diff output',
            detail: 'Generate AI-assisted output directly from the saved commit diff.',
          },
        ],
      },
      {
        number: '03',
        id: 'subnetting-visualizer',
        name: 'Subnetting & IP Addressing Visualizer',
        cover: '/images/project-subnetting.jpg',
        coverAlt: 'Isometric diagram of hierarchical IP network subnet subdivision',
        category: 'team',
        categoryLabel: 'Team project',
        date: 'October 2026',
        description: 'Helps students see how an IP network is split into subnets.',
        tags: ['Networking', 'Team project'],
        github: 'https://github.com/pandeynitin-5532/subnetting',
        caseStudy: {
          problem: 'Subnet calculations and network boundaries are hard to picture from numbers alone.',
          approach:
            'A collaborative visual tool showing clearly how an IP network divides into subnets.',
        },
        flow: [
          {
            label: 'Input network',
            detail: 'Start with a base IP network block to inspect.',
          },
          {
            label: 'Split subnets',
            detail: 'Partition the address space into smaller subnets.',
          },
          {
            label: 'Visualize layout',
            detail: 'Present the divided ranges visually so students can grasp the structure.',
          },
        ],
      },
    ],
  },
  problemSolving: {
    eyebrow: 'Problem solving',
    title: 'One problem at a time.',
    description:
      'I practise data structures and algorithms on LeetCode and have solved around 250 problems.',
    solvedLabel: 'Problems solved',
    solvedCount: '≈250',
    platform: 'LeetCode profile',
    link: 'https://leetcode.com/u/pandeynitin/',
  },
  contact: {
    eyebrow: 'Contact',
    title: 'Let’s build something thoughtful.',
    subtitle: 'Have an idea, question, or internship opportunity? Send a note or email me directly.',
    email: siteMeta.email,
    copyEmailLabel: 'Copy email',
    copiedEmailLabel: 'Copied',
    form: {
      nameLabel: 'Name',
      namePlaceholder: 'Your name',
      emailLabel: 'Email',
      emailPlaceholder: 'you@example.com',
      subjectLabel: 'Subject',
      subjectPlaceholder: 'Collaboration or opportunity',
      messageLabel: 'Message',
      messagePlaceholder: 'Write a quick note…',
      submitLabel: 'Send message',
      sendingLabel: 'Sending…',
      successTitle: 'Message ready',
      successSent: 'Thanks for reaching out — your message has been delivered.',
      successFallback:
        'Your note is validated and ready. Open it in your email app to send right away.',
      openMailLabel: 'Open in email client',
      resetLabel: 'Send another',
      errorGeneric: 'Could not send right now. You can open it in your email client instead.',
    },
  },
} as const

export const portfolioLayout = portfolioData
