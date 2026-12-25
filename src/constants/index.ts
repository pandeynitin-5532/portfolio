export const portfolioLayout = {
  name: 'Nitin Pandey',
  introReveal: {
    accessibleTitle: 'Nitin Pandey',
    skipLabel: 'Skip introduction',
  },
  kicker: 'B.Tech CSE student · VIT Vellore',
  heroTitle: ['Curious by', 'nature.'],
  intro:
    'I’m Nitin, a computer science student exploring the space where thoughtful engineering meets ideas worth building.',
  caption: 'A portfolio in progress — more of the journey, just below.',
  hero: {
    modelLabel: 'Interactive wireframe model',
    dragHint: 'Drag the model to rotate it. Use the controls to unfold, rotate, or reset it.',
    controlsLabel: 'Wireframe model controls',
    partsLabel: 'Model parts',
    unfoldLabel: 'Unfold model',
    foldLabel: 'Fold model',
    rotateLeftLabel: 'Rotate left',
    rotateRightLabel: 'Rotate right',
    resetLabel: 'Reset model',
    parts: {
      frame: 'Frame',
      core: 'Core',
      panelA: 'Panel A',
      panelB: 'Panel B',
    },
  },
  menuOpenLabel: 'Open navigation menu',
  menuCloseLabel: 'Close navigation menu',
  navigationLabel: 'Main navigation',
  homeLabel: 'Nitin Pandey, home',
  skillsSceneLabel: 'Floating cobalt wireframe forms representing the skills toolkit',
  sceneLoaderLabel: 'Loading the 3D scene',
  snow: {
    title: 'Snowfall',
    toggleOn: 'Turn snowfall off',
    toggleOff: 'Turn snowfall on',
    adjustLabel: 'Adjust snowfall',
    amount: 'Amount',
    speed: 'Speed',
    wind: 'Wind',
    amountUnit: '%',
    speedUnit: '×',
    windLeft: 'Left',
    windStill: 'Still',
    windRight: 'Right',
  },
  projectsAction: 'Explore my work',
  aboutAction: 'A little about me',
  contactAction: 'Say hello',
  scrollAction: 'Scroll to explore',
  scrollLabel: 'Scroll to the about section',
  footerAction: 'Back to the stars',
  footer: 'Designed for long nights and bright ideas.',
  socialLinksLabel: 'Social links',
  socialLinks: [
    { label: 'GitHub', href: 'https://github.com/pandeynitin-5532' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/nitin-pandey-40238931b/' },
    { label: 'Email', href: 'mailto:nitinpandey5532@gmail.com' },
  ],
  navigation: [
    { id: 'home', label: 'Home' },
    { id: 'about', label: 'About' },
    { id: 'projects', label: 'Projects' },
    { id: 'journey', label: 'Journey' },
    { id: 'contact', label: 'Contact' },
  ],
  about: {
    eyebrow: 'A little about me',
    title: 'My path in computer science.',
    story: {
      lead: 'I’m a B.Tech CSE student who enjoys building full-stack apps and developer tools, and practising data structures and algorithms.', // DRAFT: verify
      entries: [
        { label: 'Current focus', value: 'HRMS' },
        { label: 'Looking ahead', value: 'I want to become a successful software engineer.' },
      ],
    },
    resume: {
      buttonLabel: 'Download resume',
      downloadPath: '/resume.pdf',
    },
    portrait: {
      src: '/images/profile.png',
      alt: 'Portrait of Nitin Pandey rendered as blueprint line art.',
      caption: 'Portrait study · blueprint line art',
      loadingLabel: 'Rendering the portrait as line art.',
      errorLabel: 'Portrait unavailable.', // DRAFT: verify
    },
    cards: [
      {
        number: '01',
        title: 'Full-stack builder',
        description: 'Working with MongoDB, Express, React, and Node.js to build across the web stack.',
        icon: '</>',
      },
      {
        number: '02',
        title: 'Programming & problem solving',
        description: 'C, C++, Python, and Java; data structures and algorithms.',
        icon: '{ }',
      },
    ],
  },
  skills: {
    eyebrow: 'Tools of the trade',
    title: 'A growing toolkit.',
    description: 'Technologies and languages I’m learning and working with.',
    groups: [
      { name: 'Web', items: ['MongoDB', 'Express', 'React', 'Node.js'] },
      { name: 'Languages', items: ['C', 'C++', 'Python', 'Java'] },
      { name: 'Foundations', items: ['Data Structures & Algorithms'] },
    ],
  },
  journey: {
    eyebrow: 'Education & project timeline',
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
    eyebrow: 'Selected projects',
    title: 'Project index.',
    description: 'A few projects I’ve explored—each one a chance to learn something new.',
    filters: [
      { id: 'all', label: 'All projects' },
      { id: 'web', label: 'Web & software' },
      { id: 'team', label: 'Team project' },
    ],
    caseStudyLabel: 'Open case study',
    backLabel: 'Back to project index',
    notFoundTitle: 'Project not found',
    notFoundDescription: 'This case study is not in the project index.',
    projectLinksLabel: 'Project links',
    problemLabel: 'Problem',
    approachLabel: 'Approach',
    githubLabel: 'GitHub',
    items: [
      {
        number: '01',
        id: 'online-judge',
        name: 'Online Judge',
        category: 'web',
        categoryLabel: 'Web & software',
        date: 'May 2026',
        description: 'Choose a problem, write and submit code, then get a verdict after it runs against test cases.',
        tags: ['MERN'],
        github: 'https://github.com/pandeynitin-5532/Online-judge',
        caseStudy: {
          problem: 'Practising code needs quick, consistent feedback on submissions.', // DRAFT: verify
          approach: 'A web platform where users submit code and get a result.', // DRAFT: verify
        },
      },
      {
        number: '02',
        id: 'mini-git',
        name: 'Mini Git',
        category: 'web',
        categoryLabel: 'Web & software',
        date: 'December 2026',
        description: 'Stage and commit changes, then get AI output based on the saved diff.',
        tags: ['Version control', 'AI-powered'],
        github: 'https://github.com/pandeynitin-5532/semgit',
        caseStudy: {
          problem: 'Version control can feel like a black box.', // DRAFT: verify
          approach: 'A simplified Git-like system with AI-powered features.', // DRAFT: verify
        },
      },
      {
        number: '03',
        id: 'subnetting-visualizer',
        name: 'Subnetting & IP Addressing Visualizer',
        category: 'team',
        categoryLabel: 'Team project',
        date: 'October 2026',
        description: 'Helps students see how an IP network is split into subnets.',
        tags: ['Networking', 'Team project'],
        github: 'https://github.com/pandeynitin-5532/subnetting',
        caseStudy: {
          problem: 'Subnet calculations are hard to picture.', // DRAFT: verify
          approach: 'A visual tool showing how an IP network divides into subnets.', // DRAFT: verify
        },
      },
    ],
  },
  problemSolving: {
    eyebrow: 'Problem solving',
    title: 'One problem at a time.',
    description:
      'I practice data structures and algorithms on LeetCode and have solved around 250 problems.',
    solvedLabel: 'Problems solved',
    solvedCount: '≈250',
    platform: 'LeetCode',
    link: 'https://leetcode.com/u/pandeynitin/',
  },
} as const
