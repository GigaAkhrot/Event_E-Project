import { useAlert } from "../../AlertContext";
import { useEffect, useState } from "react";
import { Save, ImagePlus, RotateCcw } from "lucide-react";
import { useThemeMode } from "./Adminsidebar";

import fashion from "../fashion.jpg";
import tech from "../tech.jpg";
import gaming from "../gaming.jpg";
import auto from "../auto.jpg";
import health from "../health.jpg";
import popculture from "../popculture.jpg";

// Default content for both pages
const pageDefaults = {
  home: {
    heroEyebrow: "WELCOME TO EVENTSPHERE",
    heroTitleFirst: "Discover",
    heroTitleSecond: "Something",
    heroTitleHighlight: "Extraordinary",
    heroDescription: "Explore exhibitions, discover new ideas and connect with the world around you.",
    heroPrimaryText: "Explore Exhibitions",
    heroPrimaryLink: "/events",
    heroSecondaryText: "Learn More",
    heroSecondaryLink: "/about",

    heroSlides: [
      { name: "Fashion & Design", img: fashion, glow: "#e11d48" },
      { name: "Technology & AI", img: tech, glow: "#22d3ee" },
      { name: "Gaming & Esports", img: gaming, glow: "#8b5cf6" },
      { name: "Automotive", img: auto, glow: "#3b82f6" }
    ],

    stats: [
      { end: 24, suffix: "+", label: "EXHIBITIONS" },
      { end: 350, suffix: "+", label: "EXHIBITORS" },
      { end: 12000, suffix: "+", label: "VISITORS" }
    ],

    featured: [
      {
        img: fashion,
        tag: "FASHION & DESIGN",
        title: "Couture & Culture Expo",
        info: "Mar 12–15, 2027 · Main Hall",
        from: "left"
      },
      {
        img: tech,
        tag: "TECHNOLOGY & AI",
        title: "Future Tech Expo",
        info: "Coming soon",
        from: "right"
      },
      {
        img: auto,
        tag: "AUTOMOTIVE",
        title: "Auto Innovation Expo",
        info: "Coming soon",
        from: "left"
      }
    ],

    ctaTitle: "Ready to be part of something bigger?",
    ctaDescription: "Discover your next opportunity with EventSphere.",
    ctaButtonText: "Explore Exhibitions",
    ctaAboutText: "Learn More"
  },

  about: {
    introEyebrow: "A LITTLE ABOUT US",
    introTitle: "More than an exhibition.",
    introHighlight: "A place to discover.",
    introDescription: "EventSphere brings people, ideas and industries together. From emerging technology to creative worlds, discover exhibitions that inspire curiosity, spark connections and open new possibilities.",

    industryEyebrow: "EXPLORE BY INDUSTRY",
    industryTitle: "Find your kind of extraordinary",
    industryDescription: "Whatever catches your curiosity, there's a world waiting for you to explore.",

    industries: [
      {
        name: "Fashion & Design",
        description: "Where bold ideas meet beautiful design.",
        image: fashion,
        hoverImage: fashion
      },
      {
        name: "Technology & AI",
        description: "Tomorrow starts with an idea.",
        image: tech,
        hoverImage: tech
      },
      {
        name: "Automotive",
        description: "For the love of everything that moves.",
        image: auto,
        hoverImage: auto
      },
      {
        name: "Gaming & Esports",
        description: "Enter worlds beyond the ordinary.",
        image: gaming,
        hoverImage: gaming
      },
      {
        name: "Health & MedTech",
        description: "Big discoveries, brighter possibilities.",
        image: health,
        hoverImage: health
      },
      {
        name: "Books, Manga & Pop Culture",
        description: "Celebrate art, imagination and community.",
        image: popculture,
        hoverImage: popculture
      }
    ],

    howEyebrow: "HOW IT WORKS",
    howTitle: "Your experience, made simple",
    howDescription: "Getting started is easy. Here's how to make the most of your EventSphere experience.",

    steps: [
      {
        number: "01",
        title: "Discover",
        description: "Browse exhibitions and find something that catches your interest."
      },
      {
        number: "02",
        title: "Register",
        description: "Choose an exhibition and reserve your place in a few clicks."
      },
      {
        number: "03",
        title: "Explore",
        description: "Visit the exhibition, explore booths and discover new ideas."
      },
      {
        number: "04",
        title: "Connect",
        description: "Meet exhibitors, exchange ideas and build new connections."
      }
    ],

    endingEyebrow: "YOUR NEXT EXPERIENCE STARTS HERE",
    endingTitle: "There's a world waiting for you.",
    endingDescription: "Find something exciting. Meet your people. Step inside.",
    endingButton: "Explore exhibitions →"
  }
};

// Make a separate copy
function copyContent(content) {
  return JSON.parse(JSON.stringify(content));
}

// Merge saved content without losing original default images
function mergeContent(defaults, saved, fieldName = "") {
  if (Array.isArray(defaults)) {
    if (!Array.isArray(saved)) {
      return copyContent(defaults);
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
    ["image", "hoverImage", "img"].includes(fieldName) &&
    (saved === "" || saved === null)
  ) {
    return defaults;
  }

  return saved ?? defaults;
}

// Update a value inside nested objects or arrays
function updateAtPath(object, path, value) {
  const updated = copyContent(object);
  let current = updated;

  for (let i = 0; i < path.length - 1; i++) {
    current = current[path[i]];
  }

  current[path[path.length - 1]] = value;
  return updated;
}

// Convert uploaded images into Base64
function readImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// Display editable fields
function ContentFields({ data, path = [], onChange, isDark }) {
  const textColor = isDark ? "#f8fafc" : "#0f172a";
  const inputBg = isDark ? "#1e293b" : "#ffffff";
  const borderColor = isDark ? "#475569" : "#cbd5e1";

  if (Array.isArray(data)) {
    return (
      <div className="d-flex flex-column gap-3">
        {data.map((item, index) => (
          <div
            key={index}
            className="p-3 rounded-3"
            style={{
              background: isDark ? "#172033" : "#f1f5f9",
              border: `1px solid ${borderColor}`
            }}
          >
            <h6 className="fw-bold mb-3" style={{ color: textColor }}>
              {`Item ${index + 1}`}
            </h6>

            <ContentFields
              data={item}
              path={[...path, index]}
              onChange={onChange}
              isDark={isDark}
            />
          </div>
        ))}
      </div>
    );
  }

  if (data && typeof data === "object") {
    return (
      <div className="d-flex flex-column gap-3">
        {Object.entries(data).map(([key, value]) => (
          <div key={key}>
            <ContentFields
              data={value}
              path={[...path, key]}
              onChange={onChange}
              isDark={isDark}
            />
          </div>
        ))}
      </div>
    );
  }

  const fieldName = String(path[path.length - 1] || "");

  const label = fieldName
    .replace(/([A-Z])/g, " $1")
    .replace(/^./, (letter) => letter.toUpperCase());

  const isImage = ["img", "image", "hoverImage"].includes(fieldName);
  const isNumber = typeof data === "number";

  const isColor =
    fieldName.toLowerCase().includes("color") ||
    fieldName.toLowerCase() === "glow";

  const inputStyle = {
    background: inputBg,
    color: textColor,
    border: `1px solid ${borderColor}`
  };

  const changeValue = (value) => {
    onChange(path, value);
  };

  const handleImage = async (event) => {
    const file = event.target.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
     showAlert("Please choose an image file.", "error");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      showAlert("Please choose an image smaller than 2 MB.", "warning");
      event.target.value = "";
      return;
    }

    try {
      const base64 = await readImage(file);
      changeValue(base64);
    } catch (error) {
      showAlert("Could not read this image.", "error");
    }
  };

  if (isImage) {
    return (
      <div className="mb-2">
        <label className="form-label fw-semibold" style={{ color: textColor }}>
          {label}
        </label>

        {data && (
          <img
            src={data}
            alt="Preview"
            style={{
              width: "100%",
              maxWidth: "220px",
              height: "120px",
              objectFit: "cover",
              display: "block",
              borderRadius: "10px",
              marginBottom: "10px"
            }}
          />
        )}

        <label
          className="btn btn-sm"
          style={{
            background: isDark ? "#334155" : "#e2e8f0",
            color: textColor
          }}
        >
          <ImagePlus size={15} className="me-2" />
          Choose Image

          <input
            type="file"
            accept="image/*"
            hidden
            onChange={handleImage}
            key={path.join("-")}
        />
        </label>

        {data && (
          <button
            type="button"
            className="btn btn-sm btn-outline-danger ms-2"
            onClick={() => changeValue("")}
          >
            Remove
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="mb-2">
      <label className="form-label fw-semibold" style={{ color: textColor }}>
        {label}
      </label>

      {isColor ? (
        <div className="d-flex align-items-center gap-2">
          <input
            type="color"
            className="form-control form-control-color"
            value={data || "#000000"}
            onChange={(e) => changeValue(e.target.value)}
          />

          <span style={{ color: textColor }}>{data}</span>
        </div>
      ) : (
        <input
          type={isNumber ? "number" : "text"}
          className="form-control"
          style={inputStyle}
          value={data ?? ""}
          onChange={(e) =>
            changeValue(isNumber ? Number(e.target.value) : e.target.value)
          }
        />
      )}
    </div>
  );
}

export default function PageEditor() {
  const { isDark } = useThemeMode();

  const [page, setPage] = useState("home");
  const [content, setContent] = useState(copyContent(pageDefaults.home));
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const textColor = isDark ? "#f8fafc" : "#0f172a";
  const mutedColor = isDark ? "#94a3b8" : "#64748b";
  const cardBg = isDark ? "#0f172a" : "#ffffff";
  const borderColor = isDark ? "#334155" : "#e2e8f0";

  // Load selected page content
  useEffect(() => {
    const getPageContent = async () => {
      setLoading(true);
      setMessage("");
      setContent(copyContent(pageDefaults[page]));

      try {
        const response = await fetch(
          `http://localhost:5000/pages/${page}`
        );

        if (response.status === 404) {
          return;
        }

        const data = await response.json();

        if (data.success && data.pageContent?.content) {
          setContent(
            mergeContent(
              pageDefaults[page],
              data.pageContent.content
            )
          );
        }
      } catch (error) {
        setMessage(
          "Could not connect to the backend. Check that your server is running."
        );
      } finally {
        setLoading(false);
      }
    };

    getPageContent();
  }, [page]);

  // Change a field
  const handleChange = (path, value) => {
    setContent((previous) => updateAtPath(previous, path, value));
  };

  // Save content to MongoDB
  const handleSave = async () => {
    const token = localStorage.getItem("token");

    if (!token) {
      setMessage("Please log in as an admin before saving.");
      return;
    }

    setSaving(true);
    setMessage("");

    try {
      const response = await fetch(
        `http://localhost:5000/pages/${page}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ content })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not save page content.");
      }

      setMessage("Changes saved successfully!");
    } catch (error) {
      setMessage(error.message || "Something went wrong.");
    } finally {
      setSaving(false);
    }
  };

  // Restore default values
  const handleReset = () => {
    const confirmReset = window.confirm(
      "Restore the original default content in this editor? Save to apply it to the website."
    );

    if (confirmReset) {
      setContent(copyContent(pageDefaults[page]));
      setMessage("Defaults restored in the editor. Remember to save.");
    }
  };

  return (
    <div style={{ color: textColor }}>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h2 className="fw-bold mb-1">Page Editor</h2>
          <p className="mb-0" style={{ color: mutedColor }}>
            Manage the content displayed on your EventSphere website.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-outline-secondary"
          onClick={handleReset}
        >
          <RotateCcw size={16} className="me-2" />
          Restore Defaults
        </button>
      </div>

      <div
        className="p-3 rounded-3 mb-4"
        style={{
          background: cardBg,
          border: `1px solid ${borderColor}`
        }}
      >
        <label className="form-label fw-semibold">Choose a page</label>

        <select
          className="form-select"
          style={{
            maxWidth: "300px",
            background: isDark ? "#1e293b" : "#ffffff",
            color: textColor,
            borderColor
          }}
          value={page}
          onChange={(e) => setPage(e.target.value)}
        >
          <option value="home">Home Page</option>
          <option value="about">About Page</option>
        </select>
      </div>

      {message && (
        <div
          className="alert"
          role="status"
          style={{
            background: isDark ? "#1e293b" : "#f1f5f9",
            color: textColor,
            border: `1px solid ${borderColor}`
          }}
        >
          {message}
        </div>
      )}

      {loading ? (
        <p style={{ color: mutedColor }}>Loading page content...</p>
      ) : (
        <div
          className="p-3 p-md-4 rounded-3"
          style={{
            background: cardBg,
            border: `1px solid ${borderColor}`
          }}
        >
          <ContentFields
            data={content}
            onChange={handleChange}
            isDark={isDark}
          />

          <hr style={{ borderColor, margin: "28px 0" }} />

          <div className="d-flex justify-content-end">
            <button
              type="button"
              className="btn btn-primary px-4"
              onClick={handleSave}
              disabled={saving || loading}
            >
              <Save size={16} className="me-2" />
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
