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


/* ---------- DEFAULT CONTENT ---------- */

const defaultContent = {
  introEyebrow: "WELCOME TO EVENTSPHERE",
  introTitle: "More than an exhibition.",
  introHighlight: "A world of possibilities.",
  introDescription:
    "Every great connection starts somewhere. EventSphere brings people, ideas and industries together through experiences that inspire curiosity, celebrate innovation and open doors to new possibilities.",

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
    },
    {
      number: "02",
      title: "Exhibitors",
      description:
        "Showcase your brand, present your work and connect with audiences looking for something new.",
    },
    {
      number: "03",
      title: "Organizers",
      description:
        "Bring exhibitions to life with tools to manage events, coordinate spaces and create memorable experiences.",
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
    "A great experience is only a few steps away. Here's how to get started.",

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
    "Find something exciting. Meet your people. Discover what comes next.",
  endingButton: "Explore exhibitions →",
};

/* ---------- CONTENT MERGER ---------- */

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

    console.log(industry.name, {
  image: industry.image,
  hoverImage: industry.hoverImage,
  hasMultipleImages,
});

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


const [activeSlide, setActiveSlide] = useState(0);

useEffect(() => {
  const timer = setInterval(() => {
    setActiveSlide((previous) => (previous + 1) % heroSlides.length);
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
  const audiences = content.audiences || [];

  return (
    <div
      className="home-page about-page"
      style={{ "--cosmic-bg": `url("${cosmicBg}")` }}
    >
      {/* GRAND INTRODUCTION */}
      
{/* CINEMATIC HERO */}
<section
  className="about-hero"
  style={{
    backgroundImage: `
      linear-gradient(90deg, rgba(8, 7, 18, 0.96) 0%, rgba(8, 7, 18, 0.72) 48%, rgba(8, 7, 18, 0.18) 100%),
      linear-gradient(0deg, rgba(8, 7, 18, 0.9), transparent 55%),
      url("${heroSlides[activeSlide].image}")
    `,
  }}
>
  <div className="about-hero-content" key={activeSlide}>
    <p className="section-eyebrow">
      {heroSlides[activeSlide].eyebrow}
    </p>

    <h1>
      {heroSlides[activeSlide].title}
    </h1>

    <p className="about-hero-description">
      {heroSlides[activeSlide].description}
    </p>

    <Link to="/events" className="about-hero-button">
      Explore exhibitions <span>→</span>
    </Link>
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


      {/* OUR STORY */}
      <section className="about-story">
        <Reveal from="left">
          <p className="section-eyebrow">{content.storyEyebrow}</p>
          <h2 className="section-title">{content.storyTitle}</h2>
        </Reveal>

        <div className="about-story-content">
          <Reveal from="left">
            <p>{content.storyDescription}</p>
          </Reveal>

          <Reveal from="right" delay={150}>
            <p>{content.storySecondDescription}</p>
          </Reveal>
        </div>
      </section>

      {/* MISSION AND VISION */}
      <section className="about-purpose">
        <Reveal from="up">
          <p className="section-eyebrow">{content.purposeEyebrow}</p>
          <h2 className="section-title">{content.purposeTitle}</h2>
        </Reveal>

        <div className="about-purpose-grid">
          <Reveal from="left" delay={100}>
            <div className="about-purpose-card">
              <span>01</span>
              <h3>{content.missionTitle}</h3>
              <p>{content.missionDescription}</p>
            </div>
          </Reveal>

          <Reveal from="right" delay={200}>
            <div className="about-purpose-card">
              <span>02</span>
              <h3>{content.visionTitle}</h3>
              <p>{content.visionDescription}</p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* WHO WE BRING TOGETHER */}
      <section className="about-people">
        <Reveal from="up">
          <p className="section-eyebrow">{content.peopleEyebrow}</p>
          <h2 className="section-title">{content.peopleTitle}</h2>
          <p className="about-section-text">
            {content.peopleDescription}
          </p>
        </Reveal>

        <div className="about-people-grid">
          {audiences.map((person, index) => (
            <Reveal
              key={person.number}
              from={index % 2 === 0 ? "left" : "right"}
              delay={index * 120}
            >
              <div className="about-people-card">
                <span>{person.number}</span>
                <h3>{person.title}</h3>
                <p>{person.description}</p>
              </div>
            </Reveal>
          ))}
        </div>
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

      {/* GRAND FINALE */}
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