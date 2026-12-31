import { Hero } from './components/Hero.js'
import { McpSection } from './components/McpSection.js'
import { AgentsSection, ContactFooter, ProjectsSection, SkillsSection, WorkSection } from './components/Sections.js'
import { CONTACT } from './profile/data.js'

export function App() {
  return (
    <>
      <main>
        <div className="blue">
          <div className="in">
            <header>
              <b>
                <i className="cham" />
                {CONTACT.name}
              </b>
              <nav>
                <a href="#agents">Agents</a>
                <a href="#work">Work</a>
                <a href="#projects">Projects</a>
                <a href="#contact">Contact</a>
              </nav>
            </header>
            <Hero />
          </div>
        </div>
        <AgentsSection />
        <McpSection />
        <WorkSection />
        <ProjectsSection />
        <SkillsSection />
      </main>
      <ContactFooter />
    </>
  )
}
