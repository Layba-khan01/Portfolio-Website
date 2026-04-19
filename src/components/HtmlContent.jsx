import { Scroll } from '@react-three/drei';
import { FaGithub, FaLinkedin, FaTwitter, FaInstagram, FaEnvelope, FaPhone, FaFile } from 'react-icons/fa';

export default function HtmlContent() {
  return (
    <Scroll html style={{ width: '100vw' }}>
      
      {/* 1. Hero Section */}
      <div className="section" id="hero">
        <div className="section-content" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
          {/* Note: Character is rendered via WebGL in the center. Name is behind character via z-index if possible, but 3D canvas is absolute. 
              Actually, drawing the text in 3D might be better for "behind character", or we can just use position static and hope standard 3D depth handles it if we use Drei's Html instead of Scroll html.
              But standard requirement: "name must appear behind the character". We can achieve this by having the name in the background using traditional HTML with a lower z-index than the WebGL canvas, BUT ScrollControls HTML overlays are rendered *on top* of the canvas. 
              Let's put the name text inside the 3D scene later using Drei's Text! Here we will just keep HTML empty for Hero or provide supportive elements. */}
          <h1 className="gradient-text" style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', zIndex: -1, whiteSpace: 'nowrap', fontSize: '10vw', opacity: 0.8 }}>
            LAYBA KHAN
          </h1>
        </div>
      </div>

      {/* 2. About Section */}
      <div className="section" id="about">
        <div className="section-content" style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', paddingLeft: '10%' }}>
          <h2 style={{ marginBottom: '1rem', color: 'var(--accent-teal)' }}>About Me</h2>
          <p style={{ maxWidth: '400px', fontSize: '1.2rem' }}>
            Hi, I'm Layba. A passionate developer blending creativity, design, and robust engineering to build hyper-realistic interactive experiences.
          </p>
          <a href="#" className="btn" style={{ marginTop: '2rem' }}>
            <FaFile size={18} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
            View Resume
          </a>
        </div>
      </div>

      {/* 3. Work Section */}
      <div className="section" id="work">
        <div className="section-content" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ flex: 1 }}>
            <h1 style={{ fontSize: '5rem', lineHeight: '1', color: 'var(--accent-coral)' }}>WHAT<br/>I DO</h1>
          </div>
          <div style={{ flex: 1, paddingLeft: '2rem' }}>
            <p style={{ fontSize: '1.4rem' }}>
              I craft immersive web applications, leveraging modern frontend technologies to deliver seamless, performant, and awe-inspiring digital journeys.
            </p>
          </div>
        </div>
      </div>

      {/* 4. Projects Section */}
      <div className="section" id="projects">
        <div className="section-content">
          <h2 style={{ marginBottom: '2rem' }}>My Projects</h2>
          <div className="flashcards-container">
            <div className="flashcard">
              <h3 style={{ color: 'var(--accent-purple)' }}>Project Alpha</h3>
              <p style={{ marginTop: '1rem' }}>A deep dive into 3D immersive web rendering for modern e-commerce.</p>
            </div>
            <div className="flashcard">
              <h3 style={{ color: 'var(--accent-teal)' }}>Project Beta</h3>
              <p style={{ marginTop: '1rem' }}>An enterprise dashboard built with React and advanced state management.</p>
            </div>
            <div className="flashcard">
              <h3 style={{ color: 'var(--accent-coral)' }}>Project Gamma</h3>
              <p style={{ marginTop: '1rem' }}>A hyper-realistic portfolio template for creative professionals.</p>
            </div>
          </div>
        </div>
      </div>

      {/* 5. Skills Section */}
      <div className="section" id="skills">
        <div className="section-content" style={{ textAlign: 'center' }}>
          <h2 style={{ color: 'var(--accent-purple)', marginBottom: '1rem' }}>My Techstack</h2>
          <p>Interact with the elements below...</p>
          {/* We will render the interactive ping pong balls in the 3D scene! */}
        </div>
      </div>

      {/* 6. GitHub Section */}
      <div className="section" id="github">
        <div className="section-content" style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center' }}>
          <div style={{ width: '45%', padding: '2rem', background: 'rgba(255,255,255,0.05)', borderRadius: '20px', backdropFilter: 'blur(10px)' }}>
            <h3 style={{ color: 'var(--accent-teal)', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <FaGithub /> GitHub Activity
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: '4px' }}>
              {Array.from({ length: 12 * 4 }).map((_, i) => (
                <div key={i} style={{ aspectRatio: '1', backgroundColor: `rgba(0, 242, 254, ${Math.random() * 0.8 + 0.1})`, borderRadius: '2px' }}></div>
              ))}
            </div>
            <p style={{ marginTop: '1rem', fontSize: '0.9rem' }}>Super-focused on shipping robust code.</p>
          </div>
        </div>
      </div>

      {/* 7. Contact Section */}
      <div className="section" id="contact">
        <div className="section-content" style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', height: '80%' }}>
          <h2 style={{ marginBottom: '2rem', fontSize: '4rem', color: 'var(--accent-coral)' }}>Let's Connect</h2>
          <div style={{ display: 'flex', gap: '2rem', marginBottom: '2rem' }}>
            <a href="mailto:hello@example.com" style={{ color: 'var(--text-color)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem', textDecoration: 'none' }}>
              <FaEnvelope size={32} />
              <span>Email</span>
            </a>
            <a href="tel:+1234567890" style={{ color: 'var(--text-color)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem', textDecoration: 'none' }}>
              <FaPhone size={32} />
              <span>Phone</span>
            </a>
          </div>
          <div style={{ display: 'flex', gap: '1.5rem' }}>
            <a href="#" style={{ color: 'var(--accent-teal)' }}><FaGithub size={28} /></a>
            <a href="#" style={{ color: 'var(--accent-purple)' }}><FaLinkedin size={28} /></a>
            <a href="#" style={{ color: 'var(--accent-teal)' }}><FaTwitter size={28} /></a>
            <a href="#" style={{ color: 'var(--accent-coral)' }}><FaInstagram size={28} /></a>
          </div>
        </div>
      </div>
      
    </Scroll>
  );
}
