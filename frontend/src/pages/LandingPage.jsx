export default function LandingPage() {
  return (
    <section className="landing-wrap">
      <div className="landing-copy">
        <p className="eyebrow">A place to meet your next collaborator</p>
        <h1>Good work starts with a good connection.</h1>
        <p className="landing-lede">
          Find developers, share what you're building, and make meaningful
          connections with people who understand the work.
        </p>
        <div className="landing-actions">
          <a className="button button-primary" href="/signup">
            Join Developer Network
          </a>
          <a className="text-link" href="/feed">
            Explore developers <span aria-hidden="true">&rarr;</span>
          </a>
        </div>
        <div className="landing-note">
          <span className="note-dot"></span> Built for thoughtful, useful
          conversations between developers.
        </div>
      </div>
      <div className="landing-art" aria-hidden="true">
        <div className="art-window">
          <div className="art-window-top">
            <span></span>
            <span></span>
            <span></span>
            <div></div>
          </div>
          <div className="art-card art-card-one">
            <i>AM</i>
            <div>
              <b>Alex Morgan</b>
              <small>Frontend developer</small>
            </div>
            <em>Connected</em>
          </div>
          <div className="art-card art-card-two">
            <i>JL</i>
            <div>
              <b>Jordan Lee</b>
              <small>Building with React</small>
            </div>
            <span className="art-plus">+</span>
          </div>
          <div className="art-lines">
            <span></span>
            <span></span>
            <span></span>
          </div>
        </div>
        <div className="art-badge">
          <span>+</span> Make something together
        </div>
      </div>
      <div className="feature-row">
        <div>
          <span className="feature-number">01</span>
          <h2>Find your people</h2>
          <p>Browse developer profiles and discover shared interests.</p>
        </div>
        <div>
          <span className="feature-number">02</span>
          <h2>Build your network</h2>
          <p>Send and review connection requests in one place.</p>
        </div>
        <div>
          <span className="feature-number">03</span>
          <h2>Keep the conversation going</h2>
          <p>Talk directly with your accepted connections.</p>
        </div>
      </div>
    </section>
  );
}


