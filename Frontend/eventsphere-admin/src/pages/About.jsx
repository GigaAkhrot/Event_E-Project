
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import "./pages.css";

import tech from "../assets/tech.jpg";
import gaming from "../assets/gaming.jpg";
import health from "../assets/health.jpg";
import auto from "../assets/auto.jpg";
import fashion from "../assets/fashion.jpg";
import popculture from "../assets/popculture.jpg";
import cosmicBg from "../assets/cosmic.jpg";



const industries = [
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
];



const steps = [
  {
    number: "01",
    title: "Discover",
    description: "Browse exhibitions and find something that catches your interest.",
  },
  {
    number: "02",
    title: "Register",
    description: "Choose an exhibition and reserve your place in a few clicks.",
  },
  {
    number: "03",
    title: "Explore",
    description: "Visit the exhibition, explore booths and discover new ideas.",
  },
  {
    number: "04",
    title: "Connect",
    description: "Meet exhibitors, exchange ideas and build new connections.",
  },
];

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

function About() {
  return (
    <div
      className="home-page about-page"
      style={{ "--cosmic-bg": `url("${cosmicBg}")` }}
    >
      {/* ABOUT INTRO */}
      <section className="about-intro">
        <Reveal from="up">
          <p className="section-eyebrow">A LITTLE ABOUT US</p>

          <h1 className="about-intro-title">
            More than an exhibition.
            <br />
            <span>A place to discover.</span>
          </h1>

          <p className="about-intro-text">
            EventSphere brings people, ideas and industries together.
            From emerging technology to creative worlds, discover
            exhibitions that inspire curiosity, spark connections and
            open new possibilities.
          </p>
        </Reveal>
      </section>

      {/* EXPLORE BY INDUSTRY */}
      <section className="about-industries">
        <Reveal from="left">
          <p className="section-eyebrow">EXPLORE BY INDUSTRY</p>
          <h2 className="section-title">Find your kind of extraordinary</h2>
          <p className="about-section-text">
            Whatever catches your curiosity, there's a world waiting
            for you to explore.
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
                <Link to="/events" className="industry-image-wrap">
                  <img
                    src={industry.image}
                    alt={industry.name}
                    className="industry-image-main"
                  />

                  <img
                    src={industry.hoverImage}
                    alt=""
                    className="industry-image-hover"
                  />
                </Link>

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
          <p className="section-eyebrow">HOW IT WORKS</p>
          <h2 className="section-title">Your experience, made simple</h2>
          <p className="about-section-text">
            Getting started is easy. Here's how to make the most of
            your EventSphere experience.
          </p>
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
          <p className="section-eyebrow">YOUR NEXT EXPERIENCE STARTS HERE</p>
          <h2>There's a world waiting for you.</h2>
          <p>Find something exciting. Meet your people. Step inside.</p>

          <Link to="/events" className="about-ending-link">
            Explore exhibitions →
          </Link>
        </Reveal>
      </section>
    </div>
  );
}

export default About;
