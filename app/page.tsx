import Navbar from "./components/Navbar";

export default function Home() {
  return (
    <main className="site-shell">
      <Navbar />

      <section className="hero">
        <div className="hero-grid" />

        <div className="hero-copy">
          <div className="eyebrow">
            <span className="status-dot" />
            Building in public В· 001
          </div>

          <h1>
            Build something
            <span> worth belonging to.</span>
          </h1>

          <p className="hero-description">
            JKS is a digital community for people who create, compete,
            collaborate and push ideas forward.
          </p>

          <div className="hero-actions">
            <button className="primary-button">
              Enter community
              <span>в†’</span>
            </button>

            <button className="secondary-button">
              Explore the idea
            </button>
          </div>

          <div className="hero-meta">
            <div>
              <span className="meta-value">01</span>
              <span className="meta-label">Community</span>
            </div>

            <div>
              <span className="meta-value">в€ћ</span>
              <span className="meta-label">Possibilities</span>
            </div>

            <div>
              <span className="meta-value">24/7</span>
              <span className="meta-label">Building</span>
            </div>
          </div>
        </div>

        <div className="hero-orbit">
          <div className="orbit orbit-one" />
          <div className="orbit orbit-two" />
          <div className="orbit orbit-three" />

          <div className="core-card">
            <div className="core-label">JKS SYSTEM</div>

            <div className="core-logo">J</div>

            <div className="core-bottom">
              <span>Community / 001</span>
              <span>Live</span>
            </div>
          </div>

          <div className="floating-card card-top">
            <span className="floating-label">CURRENTLY</span>
            <strong>BUILDING</strong>
          </div>

          <div className="floating-card card-bottom">
            <span className="floating-label">NEXT</span>
            <strong>COMMUNITY</strong>
          </div>
        </div>
      </section>

      <section id="manifesto" className="manifesto">
        <div className="section-kicker">01 / MANIFESTO</div>

        <div className="manifesto-layout">
          <h2>
            Not another place
            <br />
            to <em>scroll.</em>
          </h2>

          <div className="manifesto-copy">
            <p>
              The internet gave everyone a voice. JKS is about giving that
              voice somewhere meaningful to go.
            </p>

            <p>
              Create something. Bring an idea. Challenge someone. Build a
              reputation. Find people moving in the same direction.
            </p>

            <a href="#community" className="text-link">
              See how it works <span>в†—</span>
            </a>
          </div>
        </div>
      </section>

      <section id="challenges" className="feature-section">
        <div className="section-kicker">02 / THE LOOP</div>

        <div className="feature-grid">
          <article className="feature-card feature-main">
            <div>
              <span className="feature-number">01</span>
              <h3>Create</h3>
              <p>
                Publish ideas, work, concepts and experiments. Your profile
                becomes a record of what you actually make.
              </p>
            </div>

            <span className="feature-arrow">в†—</span>
          </article>

          <article className="feature-card">
            <span className="feature-number">02</span>
            <h3>Challenge</h3>
            <p>
              Weekly challenges turn passive audiences into participants.
            </p>
          </article>

          <article className="feature-card">
            <span className="feature-number">03</span>
            <h3>Build reputation</h3>
            <p>
              Earn REP through contribution, consistency and community impact.
            </p>
          </article>

          <article className="feature-card feature-dark">
            <span className="feature-number">04</span>
            <h3>Belong</h3>
            <p>
              The goal is simple: find your people and build something bigger
              together.
            </p>
          </article>
        </div>
      </section>

      <section id="community" className="community-section">
        <div className="community-panel">
          <div>
            <div className="section-kicker">03 / COMMUNITY</div>
            <h2>
              The first members
              <br />
              are already <em>watching.</em>
            </h2>
          </div>

          <div className="community-right">
            <div className="live-line">
              <span className="status-dot" />
              SYSTEM STATUS
              <strong>BUILDING</strong>
            </div>

            <p>
              JKS will launch in stages. The first version is being built
              publicly, one feature at a time.
            </p>

            <button className="outline-button">
              Join the early access
              <span>в†’</span>
            </button>
          </div>
        </div>
      </section>

      <footer className="footer">
        <div className="brand footer-brand">
          <span className="brand-mark">J</span>
          <span>JKS</span>
        </div>

        <div className="footer-center">
          BUILD. CREATE. BELONG.
        </div>

        <div className="footer-right">001 / 2026</div>
      </footer>
    </main>
  );
}
