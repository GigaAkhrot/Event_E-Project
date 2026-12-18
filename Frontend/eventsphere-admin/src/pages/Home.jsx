import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import "./pages.css";
import FloatingMessageWidget from "../components/FloatingMessageWidget"
import fashion from "../assets/fashion.jpg";
import tech from "../assets/tech.jpg";
import gaming from "../assets/gaming.jpg";
import auto from "../assets/auto.jpg";
import cosmicBg from "../assets/cosmic.jpg";

/* ---------- DEFAULT CONTENT ---------- */

// These values appear until the admin saves content in MongoDB.

const defaultContent = {
  heroEyebrow: "DISCOVER · CONNECT · EXPERIENCE",
  heroTitleFirst: "Where Industries",
  heroTitleSecond: "Meet Their",
  heroTitleHighlight: "Future.",
  heroDescription:
    "Discover exhibitions, connect with innovators, and experience opportunities beyond boundaries.",
  heroPrimaryText: "Explore Events",
  heroPrimaryLink: "/events",
  heroSecondaryText: "Become an Exhibitor",
  heroSecondaryLink: "/register",

  heroSlides: [
    { img: fashion, name: "Fashion & Design", glow: "#e11d48" },
    { img: tech, name: "Technology & AI", glow: "#22d3ee" },
    { img: gaming, name: "Gaming & Esports", glow: "#8b5cf6" },
    { img: auto, name: "Automotive", glow: "#3b82f6" },
  ],

  stats: [
    { end: 24, suffix: "+", label: "EXHIBITIONS" },
    { end: 350, suffix: "+", label: "EXHIBITORS" },
    { end: 12000, suffix: "+", label: "VISITORS" },
  ],

  featured: [
    {
      img: fashion,
      tag: "FASHION & DESIGN",
      title: "Couture & Culture Expo",
      info: "Mar 12–15, 2027 · Main Hall",
      from: "left",
    },
    {
      img: tech,
      tag: "TECHNOLOGY & AI",
      title: "FutureTech Summit",
      info: "Apr 02–05, 2027 · Hall B",
      from: "up",
    },
    {
      img: auto,
      tag: "AUTOMOTIVE",
      title: "AutoTech Expo",
      info: "May 20–23, 2027 · Hall A",
      from: "right",
    },
  ],

  ctaTitle: "Ready to be part of something bigger?",
  ctaDescription: "Discover your next opportunity with EventSphere.",
  ctaButtonText: "Explore Exhibitions",
  ctaAboutText: "About EventSphere →",
};

/* ---------- BACKGROUND BUBBLES ---------- */

const bubbles = [
  { s: 0.09, left: "2%", top: "20%", x: -0.12, y: -0.08, t: "9s", d: "0s" },
  { s: 0.06, left: "6%", top: "70%", x: -0.1, y: 0.1, t: "12s", d: "-4s" },
  { s: 0.13, left: "28%", top: "-2%", x: -0.04, y: -0.14, t: "14s", d: "-7s" },
  { s: 0.07, left: "22%", top: "90%", x: -0.05, y: 0.12, t: "10s", d: "-2s" },
  { s: 0.05, left: "-2%", top: "45%", x: -0.15, y: -0.02, t: "8s", d: "-5s" },
  { s: 0.1, left: "50%", top: "94%", x: 0.02, y: 0.1, t: "13s", d: "-9s" },
];

const homepageBubbles = [
  { left: "4%", size: 7, duration: "24s", delay: "-4s" },
  { left: "9%", size: 12, duration: "30s", delay: "-17s" },
  { left: "15%", size: 5, duration: "22s", delay: "-9s" },
  { left: "22%", size: 9, duration: "28s", delay: "-21s" },
  { left: "29%", size: 6, duration: "25s", delay: "-12s" },
  { left: "36%", size: 13, duration: "32s", delay: "-6s" },
  { left: "43%", size: 7, duration: "26s", delay: "-19s" },
  { left: "50%", size: 5, duration: "23s", delay: "-11s" },
  { left: "57%", size: 10, duration: "29s", delay: "-24s" },
  { left: "64%", size: 6, duration: "25s", delay: "-7s" },
  { left: "71%", size: 12, duration: "31s", delay: "-15s" },
  { left: "78%", size: 5, duration: "22s", delay: "-3s" },
  { left: "85%", size: 9, duration: "27s", delay: "-20s" },
  { left: "92%", size: 7, duration: "30s", delay: "-13s" },
];

/* ---------- HELPERS ---------- */

function getGlowColor(src, onDone) {
  const img = new Image();
  img.crossOrigin = "anonymous";

  img.onload = () => {
    try {
      const size = 40;
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;

      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0, size, size);

      const pixels = ctx.getImageData(0, 0, size, size).data;

      let r = 0;
      let g = 0;
      let b = 0;
      let total = 0;

      for (let i = 0; i < pixels.length; i += 4) {
        const max = Math.max(pixels[i], pixels[i + 1], pixels[i + 2]);
        const min = Math.min(pixels[i], pixels[i + 1], pixels[i + 2]);
        const weight = (max - min) * (max - min) + 1;

        r += pixels[i] * weight;
        g += pixels[i + 1] * weight;
        b += pixels[i + 2] * weight;
        total += weight;
      }

      r = r / total;
      g = g / total;
      b = b / total;

      const boost = 255 / Math.max(r, g, b, 1);

      onDone(
        "rgb(" +
          Math.round(r * boost) +
          ", " +
          Math.round(g * boost) +
          ", " +
          Math.round(b * boost) +
          ")"
      );
    } catch (error) {
      // Keep the original glow colour if the image cannot be read.
    }
  };

  img.src = src;
}

// Scroll reveal
function Reveal({ children, from = "up", delay = 0 }) {
  const ref = useRef(null);
  const [show, setShow] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShow(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={"reveal from-" + from + (show ? " show" : "")}
      style={{ transitionDelay: delay + "ms" }}
    >
      {children}
    </div>
  );
}

// Number counter
function Counter({ end, suffix }) {
  const [value, setValue] = useState(0);
  const ref = useRef(null);

  useEffect(() => {
    let started = false;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started) {
          started = true;

          const duration = 1800;
          const startTime = performance.now();

          const tick = (now) => {
            const progress = Math.min((now - startTime) / duration, 1);
            setValue(Math.floor(progress * end));

            if (progress < 1) requestAnimationFrame(tick);
          };

          requestAnimationFrame(tick);
        }
      },
      { threshold: 0.4 }
    );

    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [end]);

  return (
    <span ref={ref}>
      {value.toLocaleString()}
      {suffix}
    </span>
  );
}

/* ---------- HOME PAGE ---------- */

function Home() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [content, setContent] = useState(defaultContent);

  // Get Home content from MongoDB
  useEffect(() => {
    const getHomeContent = async () => {
      try {
        const response = await fetch("http://localhost:5000/pages/home");

        if (!response.ok) return;

        const data = await response.json();

        if (data.success && data.pageContent) {
          setContent((previous) => ({
            ...previous,
            ...data.pageContent.content,
          }));
        }
      } catch (error) {
        console.log("Using default Home content");
      }
    };

    getHomeContent();
  }, []);

  const slides = content.heroSlides || [];
  const stats = content.stats || [];
  const featured = content.featured || [];

  const [glows, setGlows] = useState(
    defaultContent.heroSlides.map((slide) => slide.glow)
  );

  // Pick glow colours from the current hero images
  useEffect(() => {
    slides.forEach((slide, index) => {
      if (!slide.img) return;

      getGlowColor(slide.img, (color) => {
        setGlows((previous) => {
          const copy = [...previous];
          copy[index] = color;
          return copy;
        });
      });
    });
  }, [slides]);

  // Change the hero photo every 4.5 seconds
  useEffect(() => {
    if (paused || slides.length === 0) return;

    const timer = setInterval(() => {
      setActive((previous) => (previous + 1) % slides.length);
    }, 4500);

    return () => clearInterval(timer);
  }, [paused, slides.length]);

  // Keep the active slide within range if the admin changes the slides
  useEffect(() => {
    if (active >= slides.length) {
      setActive(0);
    }
  }, [active, slides.length]);

  return (
    <div className="home-page" style={{ "--cosmic-bg": `url("${cosmicBg}")` }}>

      {/* HOMEPAGE BACKGROUND BUBBLES */}
      <div className="homepage-bubbles" aria-hidden="true">
        {homepageBubbles.map((bubble, index) => (
          <span
            key={index}
            style={{
              "--bubble-left": bubble.left,
              "--bubble-size": bubble.size + "px",
              "--bubble-duration": bubble.duration,
              "--bubble-delay": bubble.delay,
            }}
          />
        ))}
      </div>

      {/* HERO */}
      <section
        className="hero-section"
        style={{ "--glow": glows[active] || slides[active]?.glow }}
      >
        <div className="hero-glow"></div>

        <div className="hero-content">
          <p className="hero-eyebrow">{content.heroEyebrow}</p>

          <h1>
            {content.heroTitleFirst}
            <br />
            {content.heroTitleSecond} <span>{content.heroTitleHighlight}</span>
          </h1>

          <p className="hero-description">{content.heroDescription}</p>

          <div className="hero-buttons">
            <Link to={content.heroPrimaryLink} className="btn-dark">
              {content.heroPrimaryText}
            </Link>

            <Link to={content.heroSecondaryLink} className="btn-ghost">
              {content.heroSecondaryText}
            </Link>
          </div>
        </div>

        <div
          className="hero-ring"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          {bubbles.map((b, index) => (
            <span
              key={index}
              className="bubble"
              style={{
                "--s": b.s,
                left: b.left,
                top: b.top,
                "--x": "calc(var(--ring) * " + b.x + ")",
                "--y": "calc(var(--ring) * " + b.y + ")",
                "--t": b.t,
                "--d": b.d,
              }}
            ></span>
          ))}

          <div className="ring-orbit">
            <span className="ring-dot"></span>
          </div>

          <div className="ring-dashed"></div>

          <div className="ring-photo">
            {slides.map((slide, index) => (
              <img
                key={index}
                src={slide.img}
                alt={slide.name}
                className={index === active ? "active" : ""}
              />
            ))}
          </div>

          <p className="ring-label">{slides[active]?.name}</p>
        </div>
      </section>

      {/* STATS */}
      <section className="stats-strip">
        {stats.map((item) => (
          <div className="stat" key={item.label}>
            <strong>
              <Counter end={Number(item.end)} suffix={item.suffix} />
            </strong>
            <p>{item.label}</p>
          </div>
        ))}
      </section>

      {/* FEATURED EXHIBITIONS */}
      <section className="section">
        <Reveal from="left">
          <p className="section-eyebrow">FEATURED EXHIBITIONS</p>
          <h2 className="section-title">Happening soon</h2>
        </Reveal>

        <div className="card-grid">
          {featured.map((item, index) => (
            <Reveal
              key={item.title}
              from={item.from || "up"}
              delay={index * 150}
            >
              <div className="event-card">
                <div className="card-img">
                  <img src={item.img} alt={item.title} />
                </div>

                <div className="card-body">
                  <p className="card-tag">{item.tag}</p>
                  <h3>{item.title}</h3>
                  <p className="card-info">{item.info}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* FINAL INVITATION */}
      <section className="cta-section">
        <div className="cta-inner">
          <Reveal from="up">
            <h2>{content.ctaTitle}</h2>
            <p>{content.ctaDescription}</p>

            <div className="cta-buttons">
              <Link to="/events" className="btn-dark">
                {content.ctaButtonText}
              </Link>

              <Link to="/about" className="btn-ghost">
                {content.ctaAboutText}
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
<FloatingMessageWidget />
    </div>
  );
}

export default Home;
