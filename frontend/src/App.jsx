import { useState } from 'react'
import {
  Recycle,
  ScanSearch,
  Store,
  Leaf,
  ArrowRight,
  Upload,
  Sparkles,
  Menu
} from 'lucide-react'
import './App.css'

function App() {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <div className="app">
      <nav className="navbar">
        <div className="logo">
          <Recycle size={30} />
          <span>SecondLife <b>AI</b></span>
        </div>

        <button className="menu-button" onClick={() => setMenuOpen(!menuOpen)}>
          <Menu />
        </button>

        <div className={`nav-links ${menuOpen ? 'show' : ''}`}>
          <a href="#home">Home</a>
          <a href="#features">Features</a>
          <a href="#about">About</a>
          <button className="nav-btn">Get Started</button>
        </div>
      </nav>

      <main>
        <section className="hero" id="home">
          <div className="hero-content">
            <div className="tag">
              <Sparkles size={15} /> AI FOR A SUSTAINABLE FUTURE
            </div>

            <h1>
              Don't Waste It.<br />
              <span>Reimagine It.</span>
            </h1>

            <p>
              Turn unwanted objects into valuable resources.
              Let Artificial Intelligence discover smarter ways
              to reuse, recycle and recover materials.
            </p>

            <div className="hero-actions">
              <button className="primary-btn">
                Explore Platform <ArrowRight size={18} />
              </button>
              <button className="secondary-btn">
                Learn More
              </button>
            </div>
          </div>

          <div className="hero-visual">
            <div className="visual-circle">
              <Recycle size={110} strokeWidth={1.2} />
              <span className="floating-icon icon-one"><Leaf /></span>
              <span className="floating-icon icon-two"><Sparkles /></span>
            </div>
            <div className="visual-caption">
              <span className="pulse"></span>
              Giving resources a second life
            </div>
          </div>
        </section>

        <section className="features" id="features">
          <div className="section-heading">
            <span>OUR PLATFORM</span>
            <h2>One Platform. Endless Possibilities.</h2>
            <p>Technology that makes reuse smarter and easier.</p>
          </div>

          <div className="feature-grid">
            <Feature
              icon={<ScanSearch />}
              title="AI Object Scanner"
              description="Upload an object image and let AI identify its likely category and reuse potential."
            />
            <Feature
              icon={<Store />}
              title="Reuse Marketplace"
              description="Discover useful items shared by others and give them another purpose."
            />
            <Feature
              icon={<Leaf />}
              title="Impact Dashboard"
              description="Track completed reuse activities and their estimated environmental impact."
            />
          </div>
        </section>

        <section className="about" id="about">
          <div>
            <span className="about-tag">WHY SECOND LIFE AI?</span>
            <h2>A smarter future starts with what we already have.</h2>
            <p>
              We connect AI technology with circular economy principles
              to reduce waste and make better use of existing resources.
            </p>
          </div>
          <div className="about-icon">
            <Upload size={54} />
            <h3>Reuse. Recover. Reimagine.</h3>
          </div>
        </section>
      </main>

      <footer>
        <div className="logo">
          <Recycle size={23} />
          <span>SecondLife <b>AI</b></span>
        </div>
        <p>Building a sustainable tomorrow, one object at a time.</p>
        <p>© 2026 SecondLife AI. All rights reserved.</p>
      </footer>
    </div>
  )
}

function Feature({ icon, title, description }) {
  return (
    <div className="feature-card">
      <div className="feature-icon">{icon}</div>
      <h3>{title}</h3>
      <p>{description}</p>
      <ArrowRight className="feature-arrow" size={20} />
    </div>
  )
}

export default App