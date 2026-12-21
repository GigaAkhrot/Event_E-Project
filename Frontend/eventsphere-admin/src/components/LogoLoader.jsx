import React, { useState, useEffect } from "react";
import "./LogoLoader.css";

const STARFIELD = [
  { top: "14%", left: "18%", size: 3, delay: "0s", duration: "2.6s", sparkle: true },
  { top: "22%", left: "78%", size: 4, delay: "0.4s", duration: "2.2s", sparkle: true },
  { top: "68%", left: "15%", size: 3.5, delay: "0.8s", duration: "2.8s", sparkle: true },
  { top: "76%", left: "82%", size: 3, delay: "0.2s", duration: "2.4s", sparkle: true },
  { top: "32%", left: "26%", size: 2, delay: "1.1s", duration: "3.1s", sparkle: false },
  { top: "18%", left: "52%", size: 2.5, delay: "0.6s", duration: "2.5s", sparkle: false },
  { top: "48%", left: "12%", size: 2, delay: "1.4s", duration: "2.9s", sparkle: false },
  { top: "82%", left: "44%", size: 2.5, delay: "0.9s", duration: "2.7s", sparkle: false },
  { top: "55%", left: "88%", size: 2, delay: "0.3s", duration: "3.2s", sparkle: false },
  { top: "38%", left: "72%", size: 2, delay: "1.2s", duration: "2.4s", sparkle: false },
  { top: "62%", left: "32%", size: 2.5, delay: "0.5s", duration: "3.0s", sparkle: false },
  { top: "28%", left: "64%", size: 1.5, delay: "1.5s", duration: "2.6s", sparkle: false },
];

export default function LogoLoader({
  size = 120,
  fullScreen = true,
  visible = true,
  text = "Loading...",
}) {
  const [showText, setShowText] = useState(false);

  useEffect(() => {
    if (!visible) {
      setShowText(false);
      return;
    }

    const timer = setTimeout(() => {
      setShowText(true);
    }, 2000); // Only appears if loading lasts longer than 2 seconds

    return () => clearTimeout(timer);
  }, [visible]);

  return (
    <div
      className={`${fullScreen ? "logo-loader-fullscreen" : "logo-loader-inline"} ${
        visible ? "is-visible" : "is-hidden"
      }`}
    >
      {/* Twinkling Starfield Layer */}
      {fullScreen && (
        <div className="cosmic-starfield" aria-hidden="true">
          {STARFIELD.map((star, idx) => (
            <span
              key={idx}
              className={star.sparkle ? "bg-star bg-star-fourpoint" : "bg-star bg-star-dot"}
              style={{
                top: star.top,
                left: star.left,
                width: `${star.size * 3}px`,
                height: `${star.size * 3}px`,
                animationDelay: star.delay,
                animationDuration: star.duration,
              }}
            />
          ))}
        </div>
      )}

      <div className="logo-loader-content">
        <div className="logo-stage" style={{ width: size, height: size }}>
          <div className="cosmic-halo" />

          <svg
            width={size}
            height={size}
            viewBox="0 0 200 200"
            fill="none"
            xmlns="http://w3.org"
            className="cosmic-logo-svg"
            aria-label="Loading"
          >
            <defs>
              <linearGradient
                id="originalLavenderGrad"
                x1="28"
                y1="168"
                x2="172"
                y2="28"
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor="#8b68e8" />
                <stop offset="55%" stopColor="#b99eff" />
                <stop offset="100%" stopColor="#efe8ff" />
              </linearGradient>

              <linearGradient
                id="trailBeamGrad"
                x1="24"
                y1="166"
                x2="154"
                y2="44"
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor="#8b68e8" stopOpacity="0.15" />
                <stop offset="60%" stopColor="#c6b0ff" stopOpacity="0.95" />
                <stop offset="100%" stopColor="#ffffff" stopOpacity="1" />
              </linearGradient>
            </defs>

            {/* 1. Original Lavender Crescent / Globe Arc */}
            <path
              className="logo-crescent"
              d="M 33 122 C 30 70, 86 35, 134 56 C 166 70, 165 122, 126 150 C 102 167, 74 170, 56 164 C 82 166, 114 152, 130 126 C 148 96, 134 66, 102 64 C 70 62, 42 88, 33 122 Z"
              fill="url(#originalLavenderGrad)"
            />

            {/* 2. Smooth Shooting Diagonal Line */}
            <path
              className="logo-trail"
              d="M 24 166 L 154 44"
              stroke="url(#trailBeamGrad)"
              strokeWidth="3.8"
              strokeLinecap="round"
            />

            {/* 3. Luminous Four-Pointed Star */}
            <path
              className="logo-star"
              d="M 158 22 C 158 34, 162 38, 174 38 C 162 38, 158 42, 158 54 C 158 42, 154 38, 142 38 C 154 38, 158 34, 158 22 Z"
              fill="#f4eeff"
            />
          </svg>
        </div>

        {/* Delayed label that fades in smoothly after 2 seconds */}
        {fullScreen && (
          <p className={`loader-delayed-text ${showText ? "text-visible" : ""}`}>
            {text}
          </p>
        )}
      </div>
    </div>
  );
}
