import Image from "next/image";
import { MetricsGrid } from "./components/metrics";
import { Navbar } from "./components/navbar";
import { Reveal } from "./components/reveal";

const experience = [
  {
    company: "Qualtrics",
    title: "Technical Success Manager",
    date: "May 2023 - Dec 2025",
    highlights: [
      "Managed enterprise accounts worth $4M-$5M ACV while owning both TAM and CSM responsibilities.",
      "Designed advanced API and custom technical solutions that improved feature adoption by 40%.",
      "Recovered at-risk accounts through structured technical recovery plans and executive alignment.",
      "Delivered strategic platform guidance that improved customer sentiment and long-term retention.",
    ],
  },
  {
    company: "Perficient",
    title: "Consultant",
    date: "Feb 2021 - Feb 2023",
    highlights: [
      "Developed React applications focused on performance, maintainability, and business workflows.",
      "Implemented RBAC systems and secure entitlement patterns across enterprise applications.",
      "Built Salesforce and MuleSoft integrations for cross-platform data and process automation.",
      "Collaborated with product and business teams to translate requirements into pragmatic releases.",
    ],
  },
  {
    company: "Discover Financial Services",
    title: "Software Engineer Intern",
    date: "Jan 2020 - Aug 2020",
    highlights: [
      "Built a cryptocurrency tracking product with a React frontend and Spring Boot backend.",
      "Contributed SQL data models and service endpoints in an agile team environment.",
      "Supported SOAP-to-REST migration work to modernize and simplify internal platform integrations.",
    ],
  },
];

const skillGroups = [
  {
    title: "Technical",
    items: ["React", "JavaScript", "TypeScript", "Node.js", "SQL", "Java", "Spring Boot", "Python", "AWS"],
  },
  {
    title: "Customer Success",
    items: [
      "Account Management",
      "Stakeholder Management",
      "Client Enablement",
      "Product Strategy",
      "Technical Consulting",
    ],
  },
  {
    title: "AI",
    items: ["OpenAI", "GPT", "Gemini", "Copilot", "Claude", "AI Use Case Identification", "Prompt Engineering"],
  },
];

const projects = [
  {
    title: "Enterprise Adoption Acceleration",
    type: "Customer Success + Technical Delivery",
    summary:
      "Built a technical adoption framework combining API enablement, strategic QBR narratives, and implementation guardrails that increased feature utilization and reduced churn risk.",
  },
  {
    title: "Integration-Led Product Rollout",
    type: "Technical Consulting",
    summary:
      "Designed Salesforce and MuleSoft integration streams that connected product data across teams, giving stakeholders cleaner reporting and faster go-to-market execution.",
  },
  {
    title: "Applied Product Engineering",
    type: "Software Engineering",
    summary:
      "Developed full-stack applications across React, Spring Boot, and SQL, with a focus on practical UX, stable architecture, and measurable user outcomes.",
  },
];

export default function Home() {
  return (
    <>
      <Navbar />
      <main className="pb-20">
        <section id="home" className="relative overflow-hidden pt-28 pb-12 sm:pt-32 sm:pb-16">
          <div className="container-shell">
            <div className="grid items-start gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:gap-10">
              <Reveal>
                <p className="section-label">Technical Success Manager</p>
                <h1 className="mt-6 text-balance text-4xl font-semibold leading-tight text-white sm:text-5xl lg:text-6xl">
                  Bridging technology, customers, and product into outcomes that executives can trust.
                </h1>
                <p className="mt-6 max-w-2xl text-lg leading-relaxed text-slate-300">
                  I am Abdallah, a Technical Success Manager and former software engineer who helps organizations solve
                  deep technical challenges while moving customer and business goals forward.
                </p>
                <div className="mt-9 flex flex-wrap gap-3">
                  <a
                    href="#contact"
                    className="rounded-full bg-cyan-300 px-6 py-3 text-sm font-semibold text-slate-950 transition-transform hover:-translate-y-0.5"
                  >
                    Let&apos;s Work Together
                  </a>
                  <a
                    href="#volleyball-app"
                    className="rounded-full border border-white/25 bg-white/5 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/10"
                  >
                    View Featured Product
                  </a>
                </div>
                <div className="mt-6 flex flex-wrap gap-6 text-sm text-slate-300">
                  <span>Technical Success Manager</span>
                  <span>Product Builder</span>
                  <span>Former Software Engineer</span>
                </div>
              </Reveal>

              <Reveal delay={0.15} className="relative">
                <div className="absolute -inset-5 rounded-[2rem] bg-gradient-to-br from-cyan-300/20 via-sky-400/10 to-transparent blur-2xl" />
                <div className="relative mx-auto w-full max-w-[390px] overflow-hidden rounded-[2rem] border border-white/15 bg-slate-900/70 p-3 shadow-2xl shadow-black/35">
                  <Image
                    src="/images/headshot.jpeg"
                    alt="Professional headshot of Abdallah"
                    width={900}
                    height={1200}
                    priority
                    className="h-auto w-full rounded-[1.4rem] object-cover"
                  />
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        <section id="about" className="pt-16 sm:pt-20" aria-labelledby="about-heading">
          <div className="container-shell">
            <Reveal>
              <p className="section-label">About</p>
              <h2 id="about-heading" className="section-title mt-4 text-white">
                From writing code to leading technical relationships.
              </h2>
              <p className="mt-6 max-w-3xl text-slate-300">
                My path started in software engineering, where I learned to build reliable systems and think in
                architecture. Consulting taught me how to navigate cross-functional complexity and communicate with
                clarity. In technical success, I combine both: I can dive into APIs and implementation details in one
                meeting, then align strategy with executives in the next.
              </p>
              <p className="mt-4 max-w-3xl text-slate-300">
                I am most effective at the intersection of product, customer outcomes, and technical depth. I lead with
                ownership, structured thinking, and a startup-minded bias toward action.
              </p>
            </Reveal>
          </div>
        </section>

        <section id="experience" className="pt-24 sm:pt-28" aria-labelledby="experience-heading">
          <div className="container-shell">
            <Reveal>
              <p className="section-label">Experience</p>
              <h2 id="experience-heading" className="section-title mt-4 text-white">
                Timeline of engineering, consulting, and customer leadership.
              </h2>
            </Reveal>

            <div className="relative mt-10 space-y-6 before:absolute before:top-0 before:bottom-0 before:left-4 before:w-px before:bg-gradient-to-b before:from-cyan-300/70 before:to-transparent sm:before:left-7">
              {experience.map((role, index) => (
                <Reveal key={role.company} delay={index * 0.08}>
                  <article className="relative rounded-2xl border border-white/10 bg-slate-900/60 p-6 pl-10 shadow-lg shadow-black/20 sm:pl-14">
                    <span className="absolute top-7 left-[0.76rem] h-2.5 w-2.5 rounded-full bg-cyan-300 shadow-[0_0_0_6px_rgba(45,212,191,0.2)] sm:left-[1.52rem]" />
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <h3 className="text-xl font-semibold text-white">{role.title}</h3>
                        <p className="mt-1 text-cyan-100">{role.company}</p>
                      </div>
                      <p className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-semibold tracking-wide text-slate-200 uppercase">
                        {role.date}
                      </p>
                    </div>
                    <ul className="mt-5 space-y-2 text-slate-300">
                      {role.highlights.map((highlight) => (
                        <li key={highlight} className="flex gap-2">
                          <span className="mt-2 h-1.5 w-1.5 flex-none rounded-full bg-sky-300" />
                          <span>{highlight}</span>
                        </li>
                      ))}
                    </ul>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section className="pt-24 sm:pt-28" aria-label="Performance metrics">
          <div className="container-shell">
            <Reveal>
              <p className="section-label">Metrics</p>
              <h2 className="section-title mt-4 text-white">Impact measured in outcomes.</h2>
            </Reveal>
            <Reveal className="mt-8">
              <MetricsGrid />
            </Reveal>
          </div>
        </section>

        <section id="volleyball-app" className="pt-24 sm:pt-28" aria-labelledby="volleyball-heading">
          <div className="container-shell">
            <Reveal>
              <p className="section-label">Featured Product</p>
              <h2 id="volleyball-heading" className="section-title mt-4 text-white">
                Chicago Volleyball Ranking App
              </h2>
              <p className="mt-5 max-w-3xl text-slate-300">
                A startup-grade mobile platform for player discovery, trusted skill rankings, recruiting support, and
                competitive opportunity discovery. Built to bring transparency, momentum, and stronger team formation
                to local volleyball communities.
              </p>
            </Reveal>

            <div className="mt-8 grid gap-5 lg:grid-cols-[1.05fr_0.95fr]">
              <Reveal>
                <article className="rounded-2xl border border-white/10 bg-slate-900/65 p-6 shadow-xl shadow-black/25">
                  <h3 className="text-xl font-semibold text-white">Product Case Study</h3>
                  <div className="mt-5 grid gap-4 sm:grid-cols-2">
                    <div className="rounded-xl border border-white/10 bg-white/5 p-4">
                      <p className="text-xs font-semibold tracking-wide text-cyan-100 uppercase">Problem</p>
                      <p className="mt-2 text-sm text-slate-300">
                        Players lacked reliable visibility into talent, rankings, teammate fit, and local tournament
                        opportunities.
                      </p>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-white/5 p-4">
                      <p className="text-xs font-semibold tracking-wide text-cyan-100 uppercase">Solution</p>
                      <p className="mt-2 text-sm text-slate-300">
                        A mobile-first ecosystem with trusted player profiles, rankings, messaging, recruiting tools, and
                        opportunity feeds.
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 rounded-xl border border-white/10 bg-white/5 p-4">
                    <p className="text-xs font-semibold tracking-wide text-cyan-100 uppercase">Tech Stack</p>
                    <p className="mt-2 text-sm text-slate-300">
                      Flutter, Firebase, Authentication, Cloud Functions, notifications, messaging flows, and community
                      ranking algorithms.
                    </p>
                  </div>
                </article>
              </Reveal>

              <Reveal delay={0.08}>
                <article className="rounded-2xl border border-white/10 bg-slate-900/65 p-6 shadow-xl shadow-black/25">
                  <h3 className="text-xl font-semibold text-white">Architecture Snapshot</h3>
                  <div className="mt-4 space-y-3">
                    {[
                      "Mobile App (Flutter)",
                      "Auth + Identity",
                      "Ranking Engine",
                      "Messaging + Notifications",
                      "Cloud Data + Analytics",
                    ].map((layer, index) => (
                      <div
                        key={layer}
                        className="rounded-lg border border-white/10 bg-gradient-to-r from-cyan-300/10 to-sky-400/5 px-4 py-3 text-sm text-slate-100"
                        style={{ marginLeft: `${index * 8}px` }}
                      >
                        {layer}
                      </div>
                    ))}
                  </div>
                  <p className="mt-4 text-sm text-slate-300">
                    Designed as a scalable community product where trust signals and rankings remain central to every
                    interaction.
                  </p>
                </article>
              </Reveal>
            </div>
          </div>
        </section>

        <section id="projects" className="pt-24 sm:pt-28" aria-labelledby="projects-heading">
          <div className="container-shell">
            <Reveal>
              <p className="section-label">Projects</p>
              <h2 id="projects-heading" className="section-title mt-4 text-white">
                Work across software, consulting, and customer outcomes.
              </h2>
            </Reveal>

            <div className="mt-8 grid gap-4 md:grid-cols-3">
              {projects.map((project, index) => (
                <Reveal key={project.title} delay={index * 0.08}>
                  <article className="h-full rounded-2xl border border-white/10 bg-slate-900/60 p-6 shadow-lg shadow-black/20 transition-transform hover:-translate-y-1">
                    <p className="text-xs font-semibold tracking-[0.16em] text-cyan-100 uppercase">{project.type}</p>
                    <h3 className="mt-3 text-xl font-semibold text-white">{project.title}</h3>
                    <p className="mt-3 text-sm leading-relaxed text-slate-300">{project.summary}</p>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section className="pt-24 sm:pt-28" aria-labelledby="skills-heading">
          <div className="container-shell">
            <Reveal>
              <p className="section-label">Skills</p>
              <h2 id="skills-heading" className="section-title mt-4 text-white">
                Technical depth, customer fluency, product judgment.
              </h2>
            </Reveal>
            <div className="mt-8 grid gap-4 md:grid-cols-3">
              {skillGroups.map((group, index) => (
                <Reveal key={group.title} delay={index * 0.08}>
                  <article className="rounded-2xl border border-white/10 bg-slate-900/60 p-6 shadow-lg shadow-black/20">
                    <h3 className="text-xl font-semibold text-white">{group.title}</h3>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {group.items.map((skill) => (
                        <span
                          key={skill}
                          className="rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-100"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section className="pt-24 sm:pt-28" aria-labelledby="outside-work-heading">
          <div className="container-shell">
            <Reveal>
              <p className="section-label">Outside Work</p>
              <h2 id="outside-work-heading" className="section-title mt-4 text-white">
                Competitive by nature, curious by default.
              </h2>
              <p className="mt-5 max-w-3xl text-slate-300">
                Outside of work, I stay close to communities that sharpen both mindset and execution: competitive
                volleyball, product building, and continuous learning around technology and AI. I enjoy environments
                where collaboration, feedback, and momentum create real progress.
              </p>
            </Reveal>
          </div>
        </section>

        <section id="contact" className="pt-24 sm:pt-28" aria-labelledby="contact-heading">
          <div className="container-shell">
            <Reveal>
              <div className="rounded-3xl border border-cyan-200/20 bg-gradient-to-br from-cyan-300/15 via-sky-400/10 to-slate-900/60 p-8 shadow-2xl shadow-black/30 sm:p-10">
                <p className="section-label">Contact</p>
                <h2 id="contact-heading" className="section-title mt-4 text-white">
                  Building your next technical success story?
                </h2>
                <p className="mt-5 max-w-2xl text-slate-200">
                  I am open to opportunities with teams that value technical depth, customer trust, and product-minded
                  execution.
                </p>
                <div className="mt-7 flex flex-wrap gap-3">
                  <a
                    href="mailto:abdallahalishah@yahoo.com"
                    className="rounded-full bg-cyan-300 px-5 py-3 text-sm font-semibold text-slate-950 transition-transform hover:-translate-y-0.5"
                  >
                    abdallahalishah@yahoo.com
                  </a>
                  <a
                    href="https://linkedin.com/in/abdallah-alishah"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-full border border-white/20 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/20"
                  >
                    LinkedIn
                  </a>
                  <a
                    href="/Abdallah-Resume.pdf"
                    download
                    className="rounded-full border border-white/20 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/20"
                  >
                    Resume Download
                  </a>
                </div>
              </div>
            </Reveal>
          </div>
        </section>
      </main>
    </>
  );
}
