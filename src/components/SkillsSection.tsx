import { useState } from 'react'

export interface TechItem {
  name: string
  icon?: string
  monogram?: string
}

export interface TechCategory {
  id: string
  title: string
  filterLabel: string
  span: 'wide' | 'narrow' | 'full'
  items: TechItem[]
}

const TECH_CATEGORIES: TechCategory[] = [
  {
    id: 'frontend',
    title: 'Frontend',
    filterLabel: 'Frontend',
    span: 'wide',
    items: [
      { name: 'JavaScript', icon: '/tech/js.png' },
      { name: 'TypeScript', icon: '/tech/typescript.svg' },
      { name: 'React', icon: '/tech/react.png' },
      { name: 'Next.js', icon: '/tech/next.webp' },
      { name: 'Redux Toolkit', icon: '/tech/reduxtoolkit.svg' },
      { name: 'Tailwind CSS', icon: '/tech/tailwind.png' },
      { name: 'Bootstrap', icon: '/tech/bootstrap.svg' },
      { name: 'GSAP', icon: '/tech/gsap.png' },
    ],
  },
  {
    id: 'backend',
    title: 'Backend & real-time',
    filterLabel: 'Backend & real-time',
    span: 'narrow',
    items: [
      { name: 'Node.js', icon: '/tech/node.png' },
      { name: 'Express.js', icon: '/tech/express.png' },
      { name: 'Socket.io', icon: '/tech/socketio.svg' },
      { name: 'Firebase', icon: '/tech/firebase.svg' },
    ],
  },
  {
    id: 'database',
    title: 'Database & ORM',
    filterLabel: 'Database & ORM',
    span: 'narrow',
    items: [
      { name: 'MongoDB', icon: '/tech/mongodb.svg' },
      { name: 'Mongoose', icon: '/tech/mongoose.svg' },
      { name: 'MySQL', icon: '/tech/mysql.svg' },
    ],
  },
  {
    id: 'devops',
    title: 'DevOps & cloud',
    filterLabel: 'DevOps & cloud',
    span: 'wide',
    items: [
      { name: 'Docker', icon: '/tech/docker.svg' },
      { name: 'GitHub Actions', icon: '/tech/githubactions.svg' },
      { name: 'AWS', icon: '/tech/aws.webp' },
      { name: 'Nginx', icon: '/tech/nginx.svg' },
      { name: 'Linux', icon: '/tech/linux.svg' },
    ],
  },
  {
    id: 'languages',
    title: 'Languages & CS foundations',
    filterLabel: 'Languages & DSA',
    span: 'full',
    items: [
      { name: 'C', monogram: 'C' },
      { name: 'C++', monogram: 'C++' },
      { name: 'Python', monogram: 'Py' },
      { name: 'Java', monogram: 'Jv' },
      { name: 'Data Structures & Algorithms', monogram: 'DSA' },
    ],
  },
  {
    id: 'tools',
    title: 'AI, testing & tools',
    filterLabel: 'AI, testing & tools',
    span: 'full',
    items: [
      { name: 'Gemini AI', icon: '/tech/geminiai.svg' },
      { name: 'Jest', icon: '/tech/jest.svg' },
      { name: 'Zod', icon: '/tech/zod.svg' },
      { name: 'Stripe', icon: '/tech/stripe.svg' },
      { name: 'Cloudinary', icon: '/tech/cloudinary.svg' },
      { name: 'Git', icon: '/tech/git.png' },
      { name: 'Postman', icon: '/tech/postman-icon.svg' },
      { name: 'Figma', icon: '/tech/figma.png' },
    ],
  },
]

export default function SkillsSection() {
  const [activeFilter, setActiveFilter] = useState<string>('all')

  const visible =
    activeFilter === 'all'
      ? TECH_CATEGORIES
      : TECH_CATEGORIES.filter((cat) => cat.id === activeFilter)

  return (
    <section
      className="band band--contrast-soft skills-section"
      id="skills"
      aria-labelledby="skills-title"
    >
      <div className="section-inner">
        <div className="section-heading section-heading--compact" data-scroll-reveal>
          <p className="section-eyebrow">Toolkit</p>
          <h2 id="skills-title">
            What I <span className="heading-serif-accent">reach</span> for.
          </h2>
          <p className="section-description">
            These are the languages, frameworks, and tools I work with.
          </p>
        </div>

        <div
          className="skill-filter-bar"
          role="group"
          aria-label="Filter technologies by category"
          data-scroll-reveal
        >
          <button
            type="button"
            className={`skill-filter-pill${activeFilter === 'all' ? ' is-active' : ''}`}
            aria-pressed={activeFilter === 'all'}
            onClick={() => setActiveFilter('all')}
          >
            All categories
          </button>
          {TECH_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              className={`skill-filter-pill${activeFilter === cat.id ? ' is-active' : ''}`}
              aria-pressed={activeFilter === cat.id}
              onClick={() => setActiveFilter(cat.id)}
            >
              {cat.filterLabel}
            </button>
          ))}
        </div>

        <div className="bento-skills-grid">
          {visible.map((cat) => (
            <article
              key={cat.id}
              className={`bento-card${
                activeFilter === 'all' ? ` bento-card--${cat.span}` : ' bento-card--full'
              }`}
            >
              <span className="bento-card__glow" aria-hidden="true" />
              <div className="bento-card__head">
                <h3>{cat.title}</h3>
                <span className="bento-card__count">
                  {String(cat.items.length).padStart(2, '0')} tools
                </span>
              </div>

              <div className={`bento-tools bento-tools--${cat.span}`}>
                {cat.items.map((tech) => (
                  <div className="tech-tile" key={tech.name}>
                    <div className="tech-tile__icon" aria-hidden="true">
                      {tech.icon ? (
                        <img src={tech.icon} alt="" loading="lazy" />
                      ) : (
                        <span className="tech-tile__monogram">{tech.monogram}</span>
                      )}
                    </div>
                    <span className="tech-tile__name">{tech.name}</span>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
