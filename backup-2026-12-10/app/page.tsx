import { about, commitments, company, nav, process, product, services } from "@/lib/content";

function Wordmark() {
  return (
    <a href="#top" className="wordmark" aria-label="Falcro Groups home">
      <img src="/falcro-mark.png" alt="" width={46} height={40} />
      <span>
        <strong>FALCRO</strong>
        <em>GROUPS</em>
      </span>
    </a>
  );
}

export default function Home() {
  const mail = `mailto:${company.email}?subject=${encodeURIComponent("Project enquiry for Falcro Groups")}`;
  return (
    <>
      <header className="site-header">
        <div className="wrap header-inner">
          <Wordmark />
          <nav aria-label="Main">
            {nav.map((n) => (
              <a key={n.href} href={n.href}>
                {n.label}
              </a>
            ))}
            <a className="btn btn-small" href="#contact">
              Start a project
            </a>
          </nav>
        </div>
      </header>

      <main id="top">
        {/* HERO */}
        <section className="hero">
          <div className="wrap hero-grid">
            <div>
              <p className="eyebrow">Technology &amp; innovation group</p>
              <h1>
                <span>Speed of a Falcon.</span>
                <span className="bronze">Vision of a Crow.</span>
              </h1>
              <p className="lead">
                We design and build websites, apps, admin panels and ERP systems for growing businesses, and we create
                our own smart products for the real world.
              </p>
              <div className="cta-row">
                <a className="btn" href="#contact">
                  Start a project
                </a>
                <a className="link-arrow" href="#services">
                  See what we build
                </a>
              </div>
            </div>
            <div className="hero-mark" aria-hidden="true">
              <div className="ring" />
              <img src="/falcro-mark.png" alt="" width={510} height={440} />
            </div>
          </div>
          <div className="wrap hero-strip">
            <span>Websites</span>
            <span>Apps</span>
            <span>Admin panels</span>
            <span>ERP</span>
            <span>AI &amp; automation</span>
            <span>Design</span>
          </div>
        </section>

        {/* NAME STORY */}
        <section className="story">
          <div className="wrap story-grid">
            <div className="story-card">
              <p className="story-syll">Fal</p>
              <h3>from the falcon</h3>
              <p>Speed. We move quickly from idea to working software, in short cycles you can see.</p>
            </div>
            <div className="story-plus">+</div>
            <div className="story-card">
              <p className="story-syll">Cro</p>
              <h3>from the crow</h3>
              <p>Intelligence. We think before we build, and choose the simplest thing that truly works.</p>
            </div>
            <p className="story-line">
              {company.promise} <span>{company.philosophy}</span>
            </p>
          </div>
        </section>

        {/* SERVICES */}
        <section id="services" className="services dark">
          <div className="wrap">
            <div className="section-head">
              <p className="eyebrow">Services</p>
              <h2>Software that runs your business, built to fit it.</h2>
            </div>
            <div className="service-grid">
              {services.map((s) => (
                <article key={s.no} className="service">
                  <span className="service-no">{s.no}</span>
                  <h3>{s.title}</h3>
                  <p>{s.body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* PRODUCT */}
        <section id="products" className="product">
          <div className="wrap product-grid">
            <div>
              <p className="eyebrow">{product.kicker}</p>
              <h2>{product.name}</h2>
              <p className="lead">{product.summary}</p>
              <ul className="product-points">
                {product.points.map((p) => (
                  <li key={p.title}>
                    <h3>{p.title}</h3>
                    <p>{p.body}</p>
                  </li>
                ))}
              </ul>
            </div>
            <div className="capsule-card" aria-hidden="true">
              <div className="capsule">
                <div className="capsule-body">
                  <span className="pulse" />
                </div>
              </div>
              <div className="states">
                <span className="state s-normal">Normal</span>
                <span className="state s-watch">Watch</span>
                <span className="state s-alert">Alert</span>
              </div>
              <p className="capsule-note">Possible insect activity · Temperature · Humidity</p>
            </div>
          </div>
        </section>

        {/* APPROACH */}
        <section id="approach" className="approach">
          <div className="wrap">
            <div className="section-head">
              <p className="eyebrow">How we work</p>
              <h2>Fast, but never careless.</h2>
            </div>
            <ol className="process">
              {process.map((p, i) => (
                <li key={p.step}>
                  <span className="process-no">{String(i + 1).padStart(2, "0")}</span>
                  <h3>{p.step}</h3>
                  <p>{p.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ABOUT */}
        <section id="about" className="about">
          <div className="wrap about-grid">
            <div>
              <p className="eyebrow">About Falcro</p>
              <h2>A small team with a long view.</h2>
              <p className="lead">{about.story}</p>
              <div className="vm">
                <div>
                  <h3>Vision</h3>
                  <p>{about.vision}</p>
                </div>
                <div>
                  <h3>Mission</h3>
                  <p>{about.mission}</p>
                </div>
              </div>
            </div>
            <ul className="commitments">
              {commitments.map((c, i) => (
                <li key={c.title}>
                  <span>{String(i + 1).padStart(2, "0")}</span>
                  <div>
                    <h3>{c.title}</h3>
                    <p>{c.body}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* CONTACT */}
        <section id="contact" className="contact dark">
          <div className="wrap contact-inner">
            <p className="eyebrow">Contact</p>
            <h2>Have something to build?</h2>
            <p className="lead">Tell us a little about it and we will get back to you.</p>
            <div className="cta-row center">
              <a className="btn" href={mail}>
                Email us
              </a>
              {company.phone && (
                <a className="link-arrow light" href={`tel:${company.phone}`}>
                  {company.phone}
                </a>
              )}
            </div>
            <p className="contact-mail">{company.email}</p>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="wrap footer-inner">
          <Wordmark />
          <p>{company.tagline}</p>
          <p className="muted">
            © {new Date().getFullYear()} {company.name} · {company.location}
            {company.linkedin && (
              <>
                {" · "}
                <a href={company.linkedin}>LinkedIn</a>
              </>
            )}
          </p>
        </div>
      </footer>
    </>
  );
}
