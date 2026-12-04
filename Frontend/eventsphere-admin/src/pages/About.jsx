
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

/* ---------- DEFAULT CONTENT ---------- */

const defaultContent = {
  introEyebrow: "A LITTLE ABOUT US",
  introTitle: "More than an exhibition.",
  introHighlight: "A place to discover.",
  introDescription:
    "EventSphere brings people, ideas and industries together. From emerging technology to creative worlds, discover exhibitions that inspire curiosity, spark connections and open new possibilities.",

  industryEyebrow: "EXPLORE BY INDUSTRY",
  industryTitle: "Find your kind of extraordinary",
  industryDescription:
    "Whatever catches your curiosity, there's a world waiting for you to explore.",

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
  endingDescription: "Find something exciting. Meet your people. Step inside.",
  endingButton: "Explore exhibitions →",
};

/* ---------- CONTENT MERGER ---------- */

function mergeContent(defaults, saved, fieldName = "") {
  if (Array.isArray(defaults)) {
    if (!Array.isArray(saved)) {
      return defaults;
    }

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

/* ---------- SCROLL REVEAL ---------- */

function Reveal({ children, from = "up", delay = 0 }) {
  const ref = useRef(null);
  const [show, setShow] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        setShow(entry.isIntersecting);
      },
      { threshold: 0.15 }
    );

    if (ref.current) {
      observer.observe(ref.current);
    }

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

/* ---------- INDUSTRY IMAGE GALLERY ---------- */

function IndustryGallery({ industry }) {
  const [currentImage, setCurrentImage] = useState(0);
  const [paused, setPaused] = useState(false);

  const images = [
    industry.image,
    industry.hoverImage || industry.image,
  ].filter(Boolean);

  const hasMultipleImages =
    images.length > 1 && images[0] !== images[1];

  useEffect(() => {
    if (paused || !hasMultipleImages) return;

    const interval = setInterval(() => {
      setCurrentImage((previous) =>
        (previous + 1) % images.length
      );
    }, 3500);

    return () => clearInterval(interval);
  }, [paused, hasMultipleImages, images.length]);

  const showPrevious = (event) => {
    event.preventDefault();
    event.stopPropagation();

    setCurrentImage((previous) =>
      (previous - 1 + images.length) % images.length
    );
  };

  const showNext = (event) => {
    event.preventDefault();
    event.stopPropagation();

    setCurrentImage((previous) =>
      (previous + 1) % images.length
    );
  };

  return (
    <div
      className="industry-gallery"
            onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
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
            <ChevronLeft size={21} />
          </button>

          <button
            type="button"
            className="industry-gallery-arrow industry-gallery-next"
            onClick={showNext}
            aria-label={`Next ${industry.name} image`}
          >
            <ChevronRight size={21} />
          </button>

          <div className="industry-gallery-dots">
            {images.map((image, index) => (
              <button
                key={index}
                type="button"
                className={`industry-gallery-dot ${
                  currentImage === index ? "active" : ""
                }`}
                onClick={(event) => {
                  event.preventDefault();
                  event.stopPropagation();
                  setCurrentImage(index);
                }}
                aria-label={`Show image ${index + 1}`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

/* ---------- ABOUT PAGE ---------- */

function About() {
  const [content, setContent] = useState(defaultContent);

  // Get About content from MongoDB
  useEffect(() => {
    const getAboutContent = async () => {
      try {
        const response = await fetch("http://localhost:5000/pages/about");

        if (!response.ok) return;

        const data = await response.json();

        if (data.success && data.pageContent) {
          setContent(
            mergeContent(defaultContent, data.pageContent.content)
          );
        }
      } catch (error) {
        console.log("Using default About content");
      }
    };

    getAboutContent();
  }, []);

  const industries = content.industries || [];
  const steps = content.steps || [];

  return (
    <div
      className="home-page about-page"
      style={{ "--cosmic-bg": `url("${cosmicBg}")` }}
    >
      {/* ABOUT INTRO */}
      <section className="about-intro">
        <Reveal from="up">
          <p className="section-eyebrow">{content.introEyebrow}</p>

          <h1 className="about-intro-title">
            {content.introTitle}
            <br />
            <span>{content.introHighlight}</span>
          </h1>

          <p className="about-intro-text">{content.introDescription}</p>
        </Reveal>
      </section>

      {/* EXPLORE BY INDUSTRY */}
      <section className="about-industries">
        <Reveal from="left">
          <p className="section-eyebrow">{content.industryEyebrow}</p>

          <h2 className="section-title">{content.industryTitle}</h2>

          <p className="about-section-text">
            {content.industryDescription}
          </p>
        </Reveal>

        <div className="industry-list">
          {industries.map((industry, index) => (
            <Reveal
              key={industry.name}
              from={index % 2 === 0 ? "left" : "right"}
              delay={100}
            >
              <div
                className={`industry-row ${
                  index % 2 !== 0 ? "industry-reverse" : ""
                }`}
              >
                <IndustryGallery industry={industry} />

                <div className="industry-info">
                  <p className="industry-number">
                    {String(index + 1).padStart(2, "0")}
                  </p>

                  <h3>{industry.name}</h3>

                  <p>{industry.description}</p>

                  <Link to="/events" className="industry-link">
                    Explore exhibitions <span>→</span>
                  </Link>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="about-how">
        <Reveal from="right">
          <p className="section-eyebrow">{content.howEyebrow}</p>

          <h2 className="section-title">{content.howTitle}</h2>

          <p className="about-section-text">{content.howDescription}</p>
        </Reveal>

        <div className="steps">
          {steps.map((step, index) => (
            <Reveal key={step.number} from="up" delay={index * 120}>
              <div className="step">
                <p className="step-num">{step.number}</p>
                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* FINAL INVITATION */}
      <section className="about-ending">
        <Reveal from="up">
          <p className="section-eyebrow">{content.endingEyebrow}</p>

          <h2>{content.endingTitle}</h2>

          <p>{content.endingDescription}</p>

          <Link to="/events" className="about-ending-link">
            {content.endingButton}
          </Link>
        </Reveal>
      </section>
    </div>
  );
}

export default About;
