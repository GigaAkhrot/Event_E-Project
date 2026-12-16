import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";
import "./pages.css";
import tech from "../assets/tech.jpg";
import gaming from "../assets/gaming.jpg";
import health from "../assets/health.jpg";
import auto from "../assets/auto.jpg";
import fashion from "../assets/fashion.jpg";
import popculture from "../assets/popculture.jpg";
import cosmicBg from "../assets/cosmic.jpg";

const heroSlides = [
  {
    eyebrow: "THE EVENTSPHERE EXPERIENCE",
    title: "Where ideas meet opportunity.",
    description:
      "Discover exhibitions, connect with innovators and explore experiences that bring industries to life.",
    image: tech,
    number: "01",
  },
  {
    eyebrow: "A WORLD OF CREATIVITY",
    title: "Discover something extraordinary.",
    description:
      "From bold creative visions to the latest innovations, find the experiences that inspire you.",
    image: fashion,
    number: "02",
  },
  {
    eyebrow: "CONNECTIONS THAT MATTER",
    title: "Find your people. Find your next.",
    description:
      "Meet exhibitors, explore new possibilities and turn a simple visit into something meaningful.",
    image: gaming,
    number: "03",
  },
];

const ambientBubbles = [
  { left: "48%", size: 110, duration: "18s", delay: "-2s", spread: "-220px", kind: "mist" },
  { left: "51%", size: 135, duration: "21s", delay: "-9s", spread: "240px", kind: "mist" },
  { left: "49%", size: 95, duration: "19s", delay: "-14s", spread: "-110px", kind: "mist" },
  { left: "52%", size: 120, duration: "22s", delay: "-5s", spread: "130px", kind: "mist" },
  { left: "46%", size: 8, duration: "20s", delay: "-1s", spread: "-280px", kind: "spark" },
  { left: "48%", size: 12, duration: "24s", delay: "-7s", spread: "-190px", kind: "spark" },
  { left: "50%", size: 6, duration: "18s", delay: "-3s", spread: "-95px", kind: "spark" },
  { left: "50%", size: 14, duration: "26s", delay: "-12s", spread: "0px", kind: "spark" },
  { left: "51%", size: 7, duration: "19s", delay: "-6s", spread: "105px", kind: "spark" },
  { left: "53%", size: 11, duration: "23s", delay: "-15s", spread: "210px", kind: "spark" },
  { left: "54%", size: 9, duration: "21s", delay: "-10s", spread: "290px", kind: "spark" },
  { left: "47%", size: 10, duration: "25s", delay: "-17s", spread: "-240px", kind: "spark" },
  { left: "49%", size: 5, duration: "17s", delay: "-4s", spread: "-140px", kind: "spark" },
  { left: "52%", size: 13, duration: "27s", delay: "-19s", spread: "160px", kind: "spark" },
  { left: "53%", size: 6, duration: "18s", delay: "-8s", spread: "260px", kind: "spark" },
  { left: "45%", size: 9, duration: "22s", delay: "-13s", spread: "-320px", kind: "spark" },
  { left: "55%", size: 8, duration: "21s", delay: "-11s", spread: "320px", kind: "spark" },
  { left: "48%", size: 15, duration: "28s", delay: "-21s", spread: "-65px", kind: "spark" },
  { left: "51%", size: 10, duration: "23s", delay: "-16s", spread: "75px", kind: "spark" },
  { left: "50%", size: 7, duration: "20s", delay: "-2s", spread: "-35px", kind: "spark" },
];



const defaultContent = {
  storyEyebrow: "OUR STORY",
  storyTitle: "Where ideas find their people.",
  storyDescription:
    "We believe exhibitions should be more than places to walk through. They should be places where curiosity leads to discovery, conversations become connections and ideas find room to grow.",
  storySecondDescription:
    "EventSphere was created to bring that experience closer to everyone. By connecting attendees, exhibitors and organizers through one platform, we make discovering and participating in exhibitions simpler, more engaging and more meaningful.",
  purposeEyebrow: "WHAT DRIVES US",
  purposeTitle: "Built around possibilities.",
  missionTitle: "Our Mission",
  missionDescription:
    "To make exhibitions easier to discover, access and experience by bringing people, businesses and ideas together through a connected digital platform.",
  visionTitle: "Our Vision",
  visionDescription:
    "To create a world where every exhibition becomes an opportunity to discover something new, build meaningful connections and move great ideas forward.",
  peopleEyebrow: "ONE PLATFORM. MANY POSSIBILITIES.",
  peopleTitle: "There's a place for everyone.",
  peopleDescription:
    "Whether you're here to discover, showcase or organize, EventSphere helps you make the most of every opportunity.",
  audiences: [
    {
      number: "01",
      title: "Attendees",
      description:
        "Discover exhibitions that match your interests, explore new ideas and meet the people behind the things you love.",
      ctaText: "Browse Exhibitions",
      ctaLink: "/events",
    },
    {
      number: "02",
      title: "Exhibitors",
      description:
        "Showcase your brand, present your work and connect with audiences looking for something new.",
      ctaText: "Become an Exhibitor",
      ctaLink: "/register",
    },
    {
      number: "03",
      title: "Organizers",
      description:
        "Bring exhibitions to life with tools to manage events, coordinate spaces and create memorable experiences.",
      ctaText: "Explore Platform",
      ctaLink: "/events",
    },
  ],
  industryEyebrow: "EXPLORE BY INDUSTRY",
  industryTitle: "Find your kind of extraordinary",
  industryDescription:
    "From creative expression to tomorrow's technology, explore the industries bringing fresh ideas to life.",
  industries: [
    {
      name: "Fashion & Design",
      description:
        "Where bold ideas meet beautiful design. Discover fresh styles, emerging designers and creativity that refuses to stand still.",
      image: fashion,
      hoverImage: fashion,
    },
    {
      name: "Technology & AI",
      description:
        "Tomorrow starts with an idea. Step into the latest innovations, clever inventions and technology changing the way we live.",
      image: tech,
      hoverImage: tech,
    },
    {
      name: "Automotive",
      description:
        "For the love of everything that moves. Explore incredible machines, clever engineering and the future of mobility.",
      image: auto,
      hoverImage: auto,
    },
    {
      name: "Gaming & Esports",
      description:
        "Enter worlds beyond the ordinary. From competitive esports to unforgettable games, there's always something new to play.",
      image: gaming,
      hoverImage: gaming,
    },
    {
      name: "Health & MedTech",
      description:
        "Big discoveries, brighter possibilities. Explore the science and technology shaping the future of healthcare.",
      image: health,
      hoverImage: health,
    },
    {
      name: "Books, Manga & Pop Culture",
      description:
        "For the stories, characters and worlds we can't get enough of. Celebrate art, imagination and the communities around them.",
      image: popculture,
      hoverImage: popculture,
    },
  ],
  howEyebrow: "HOW IT WORKS",
  howTitle: "Your experience, made simple",
  howDescription:
    "Getting started is easy. Here's how to make the most of your EventSphere experience.",
  steps: [
    {
      number: "01",
      title: "Discover",
      description:
        "Browse exhibitions and find something that catches your interest.",
    },
    {
      number: "02",
      title: "Register",
      description:
        "Choose an exhibition and reserve your place in a few clicks.",
    },
    {
      number: "03",
      title: "Explore",
      description:
        "Visit the exhibition, explore booths and discover new ideas.",
    },
    {
      number: "04",
      title: "Connect",
      description:
        "Meet exhibitors, exchange ideas and build new connections.",
    },
  ],
  endingEyebrow: "YOUR NEXT EXPERIENCE STARTS HERE",
  endingTitle: "There's a world waiting for you.",
  endingDescription:
    "Find something exciting. Meet your people. Step inside.",
  endingButton: "Explore exhibitions →",
};

function mergeContent(defaults, saved, fieldName = "") {
  if (Array.isArray(defaults)) {
    if (!Array.isArray(saved)) return defaults;
    return defaults.map((item, index) =>
      mergeContent(item, saved[index] ?? item)
    );
  }
  if (defaults && typeof defaults === "object") {
    const result = { ...defaults };
    if (saved && typeof saved === "object") {
      Object.keys(defaults).forEach((key) => {
        if (key in saved) {
          result[key] = mergeContent(defaults[key], saved[key], key);
        }
      });
    }
    return result;
  }
  if (
    ["image", "hoverImage"].includes(fieldName) &&
    (saved === "" || saved === null)
  ) {
    return defaults;
  }
  return saved ?? defaults;
}

function Reveal({ children, from = "up", delay = 0 }) {
  const ref = useRef(null);
  const [show, setShow] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => setShow(entry.isIntersecting),
      { threshold: 0.14 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`reveal from-${from} ${show ? "show" : ""}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

function IndustryShowcaseRow({ industry, index }) {
  const [currentImage, setCurrentImage] = useState(0);
  const [paused, setPaused] = useState(false);

  const isReversed = index % 2 !== 0;
  const images = [
    industry.image,
    industry.hoverImage || industry.image,
  ].filter(Boolean);
  const hasMultipleImages = images.length > 1 && images[0] !== images[1];

  useEffect(() => {
    if (paused || !hasMultipleImages) return;
    const interval = setInterval(() => {
      setCurrentImage((prev) => (prev + 1) % images.length);
    }, 3500);
    return () => clearInterval(interval);
  }, [paused, hasMultipleImages, images.length]);

  const showPrevious = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setCurrentImage((prev) => (prev - 1 + images.length) % images.length);
  };

  const showNext = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setCurrentImage((prev) => (prev + 1) % images.length);
  };

  return (
    <div
      className={`industry-row border-trace-card ${
        isReversed ? "industry-reverse" : ""
      }`}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="industry-gallery">
        <Link to="/events" className="industry-image-wrap">
          <img
            src={images[currentImage] || industry.image}
            alt={industry.name}
            className="industry-gallery-image"
          />
        </Link>
        {hasMultipleImages && (
          <>
            <button
              type="button"
              className="industry-gallery-arrow industry-gallery-prev"
              onClick={showPrevious}
              aria-label={`Previous ${industry.name} image`}
            >
              <ChevronLeft size={20} />
            </button>
            <button
              type="button"
              className="industry-gallery-arrow industry-gallery-next"
              onClick={showNext}
              aria-label={`Next ${industry.name} image`}
            >
              <ChevronRight size={20} />
            </button>
            <div className="industry-gallery-dots">
              {images.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  className={`industry-gallery-dot ${
                    currentImage === idx ? "active" : ""
                  }`}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setCurrentImage(idx);
                  }}
                  aria-label={`Show image ${idx + 1}`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      <div className="industry-info">
        <p className="industry-number float-word float-1">
          {String(index + 1).padStart(2, "0")}
        </p>
        <h3 className="float-word float-2">{industry.name}</h3>
        <p className="industry-desc float-word float-3">
          {industry.description}
        </p>
        <Link to="/events" className="industry-link float-word float-4">
          Explore exhibitions <span>→</span>
        </Link>
      </div>
    </div>
  );
}

function About() {
  const [content, setContent] = useState(defaultContent);
  const [activeSlide, setActiveSlide] = useState(0);
  const [activeAudience, setActiveAudience] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % heroSlides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const getAboutContent = async () => {
      try {
        const response = await fetch("http://localhost:5000/pages/about");
        if (!response.ok) return;
        const data = await response.json();
        if (data.success && data.pageContent) {
          setContent(mergeContent(defaultContent, data.pageContent.content));
        }
      } catch {
        console.log("Using default About content");
      }
    };
    getAboutContent();
  }, []);

  const industries = content.industries || [];
  const steps = content.steps || [];
  const audiences = content.audiences || [];
  const currentRole = audiences[activeAudience] || audiences[0];

    return (
    <div
      className="home-page about-page"
      style={{ "--cosmic-bg": `url("${cosmicBg}")` }}
    >
      <div className="homepage-bubbles footer-fountain" aria-hidden="true">
        {(ambientBubbles || []).map((bubble, index) => (
          <span
            key={index}
            className={`bubble-${bubble.kind || "spark"}`}
            style={{
              "--bubble-left": bubble.left || "50%",
              "--bubble-size": `${bubble.size || 8}px`,
              "--bubble-duration": bubble.duration || "22s",
              "--bubble-delay": bubble.delay || "0s",
              "--spread-x": bubble.spread || "0px",
            }}
          />
        ))}
      </div>

      {/* HERO */}

      <section
        className="about-hero"
        style={{
          backgroundImage: `
            linear-gradient(90deg, rgba(10, 10, 20, 0.96) 0%, rgba(10, 10, 20, 0.72) 50%, rgba(10, 10, 20, 0.25) 100%),
            linear-gradient(0deg, rgba(10, 10, 20, 0.94), transparent 55%),
            url("${heroSlides[activeSlide].image}")
          `,
        }}
      >
        <div className="about-hero-glow" />
        <div className="about-hero-content" key={activeSlide}>
          <p className="hero-eyebrow">{heroSlides[activeSlide].eyebrow}</p>
          <h1>{heroSlides[activeSlide].title}</h1>
          <p className="hero-description">
            {heroSlides[activeSlide].description}
          </p>
          <div className="hero-buttons">
            <Link to="/events" className="btn-dark btn-gold-accent">
              Explore exhibitions →
            </Link>
            <Link to="/register" className="btn-ghost">
              Become an Exhibitor
            </Link>
          </div>
        </div>

        <div className="about-hero-controls">
          <span className="about-hero-count">
            {heroSlides[activeSlide].number}
            <span> / 03</span>
          </span>
          <div className="about-hero-dots">
            {heroSlides.map((slide, index) => (
              <button
                key={slide.number}
                type="button"
                className={activeSlide === index ? "active" : ""}
                onClick={() => setActiveSlide(index)}
                aria-label={`Show slide ${index + 1}`}
              />
            ))}
          </div>
          <div className="about-hero-arrows">
            <button
              type="button"
              onClick={() =>
                setActiveSlide(
                  (activeSlide - 1 + heroSlides.length) % heroSlides.length
                )
              }
              aria-label="Previous slide"
            >
              <ChevronLeft size={20} />
            </button>
            <button
              type="button"
              onClick={() =>
                setActiveSlide((activeSlide + 1) % heroSlides.length)
              }
              aria-label="Next slide"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </div>
      </section>

      {/* STORY & PURPOSE */}
      <section className="about-manifesto">
        <div className="about-manifesto-grid">
          <div className="about-manifesto-sticky">
            <Reveal from="left">
              <p className="section-eyebrow">{content.storyEyebrow}</p>
              <h2 className="section-title">{content.storyTitle}</h2>
              <div className="about-accent-line" />
            </Reveal>
          </div>

          <div className="about-manifesto-cards">
            <Reveal from="up">
              <div className="about-glass-card border-trace-card">
                <p className="about-lead-text">{content.storyDescription}</p>
                <p className="about-sub-text">
                  {content.storySecondDescription}
                </p>
              </div>
            </Reveal>

            <div className="about-purpose-pair">
              <Reveal from="up" delay={100}>
                <div className="about-glass-card border-trace-card">
                  <span className="card-index">01 · PURPOSE</span>
                  <h3>{content.missionTitle}</h3>
                  <p>{content.missionDescription}</p>
                </div>
              </Reveal>
              <Reveal from="up" delay={200}>
                <div className="about-glass-card border-trace-card">
                  <span className="card-index">02 · FUTURE</span>
                  <h3>{content.visionTitle}</h3>
                  <p>{content.visionDescription}</p>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* AUDIENCE ROLE SWITCHER */}
      <section className="about-roles">
        <Reveal from="left">
          <p className="section-eyebrow">{content.peopleEyebrow}</p>
          <h2 className="section-title">{content.peopleTitle}</h2>
          <p className="about-section-text">{content.peopleDescription}</p>
        </Reveal>

        <div className="about-role-switcher">
          <div className="about-role-tabs">
            {audiences.map((person, index) => (
              <button
                key={person.number}
                type="button"
                className={`about-role-tab border-trace-card ${
                  activeAudience === index ? "active" : ""
                }`}
                onClick={() => setActiveAudience(index)}
              >
                <span>{person.number}</span>
                <strong>{person.title}</strong>
              </button>
            ))}
          </div>

          {currentRole && (
            <div
              className="about-role-stage border-trace-card"
              key={activeAudience}
            >
              <div className="about-role-badge">{currentRole.number}</div>
              <div className="about-role-body">
                <h3>Built for {currentRole.title}</h3>
                <p>{currentRole.description}</p>
                <Link
                  to={currentRole.ctaLink || "/events"}
                  className="btn-dark btn-gold-accent"
                >
                  {currentRole.ctaText || "Explore Exhibitions"} →
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* EXPLORE BY INDUSTRY */}
      <section className="about-industries">
        <Reveal from="left">
          <p className="section-eyebrow">{content.industryEyebrow}</p>
          <h2 className="section-title">{content.industryTitle}</h2>
          <p className="about-section-text">{content.industryDescription}</p>
        </Reveal>

        <div className="industry-list">
          {industries.map((industry, index) => (
            <Reveal
              key={industry.name}
              from={index % 2 === 0 ? "left" : "right"}
              delay={index * 60}
            >
              <IndustryShowcaseRow industry={industry} index={index} />
            </Reveal>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="about-how">
        <Reveal from="left">
          <p className="section-eyebrow">{content.howEyebrow}</p>
          <h2 className="section-title">{content.howTitle}</h2>
          <p className="about-section-text">{content.howDescription}</p>
        </Reveal>

        <div className="steps">
          {steps.map((step, index) => (
            <Reveal key={step.number} from="up" delay={index * 120}>
              <div className="step border-trace-card">
                <p className="step-num">{step.number}</p>
                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* FINAL INVITATION */}
      <section className="cta-section about-ending-portal">
        <div className="cta-inner">
          <Reveal from="up">
            <p className="section-eyebrow">{content.endingEyebrow}</p>
            <h2>{content.endingTitle}</h2>
            <p>{content.endingDescription}</p>
            <div className="cta-buttons">
              <Link to="/events" className="btn-dark btn-gold-accent">
                {content.endingButton}
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}

export default About;

