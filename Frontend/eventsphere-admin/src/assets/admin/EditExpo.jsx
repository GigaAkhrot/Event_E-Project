import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import imageCompression from "browser-image-compression";
import {
  CalendarCog,
  ArrowLeft,
  Type,
  MapPin,
  Palette,
  Calendar,
  Flag,
  DoorOpen,
  FileText,
  Save,
  Search,
  Check,
  X,
  Sparkles,
  RefreshCw,
  ImagePlus,
} from "lucide-react";
import { useThemeMode } from "./Adminsidebar";

const API_URL = "http://localhost:5000/expos";

const QUICK_PK_SPOTS = [
  { label: "Karachi Expo Centre", lat: 24.9012, lng: 67.0764 },
  { label: "North Nazimabad, Karachi", lat: 24.9285, lng: 67.0326 },
  { label: "Clifton, Karachi", lat: 24.8138, lng: 67.0300 },
  { label: "Expo Centre Lahore", lat: 31.4715, lng: 74.2654 },
  { label: "Jinnah Convention Centre, ISB", lat: 33.7115, lng: 73.0956 },
];

function getTodayDateString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function buildSuggestedThemes(title) {
  const cleanTitle = title.trim();
  if (!cleanTitle) return [];

  const lower = cleanTitle.toLowerCase();

  if (/\b(book|books|literature|reading|author|publish|library)\b/.test(lower)) {
    return [
      "Books, Literature & Learning",
      "Reading Culture & Modern Publishing",
      "Knowledge, Authors & Creative Minds",
    ];
  }

  if (/\b(tech|technology|ai|software|it|digital|cyber|robot|code|startup)\b/.test(lower)) {
    return [
      "Future Tech, AI & Digital Innovation",
      "Smart Systems & Startup Ecosystem",
      "Next-Gen Computing & Automation",
    ];
  }

  if (/\b(fashion|bridal|textile|garment|apparel|lifestyle|beauty|jewel)\b/.test(lower)) {
    return [
      "Contemporary Style, Heritage & Design",
      "Modern Fashion & Lifestyle Showcase",
      "Artisan Craft & Seasonal Trends",
    ];
  }

  if (/\b(food|culinary|halal|agri|agriculture|organic|cafe|taste|chef)\b/.test(lower)) {
    return [
      "Culinary Arts, Taste & Hospitality",
      "Farm-to-Table & Modern Food Culture",
      "Flavors, Nutrition & Food Innovation",
    ];
  }

  if (/\b(property|real estate|housing|construction|build|interior|architecture)\b/.test(lower)) {
    return [
      "Smart Living, Architecture & Urban Growth",
      "Modern Real Estate & Sustainable Spaces",
      "Construction & Interior Excellence",
    ];
  }

  if (/\b(health|medical|pharma|hospital|wellness|fitness|dental)\b/.test(lower)) {
    return [
      "Healthcare Innovation & Holistic Wellness",
      "Modern Medicine & Preventive Care",
      "Healthy Living & Clinical Advances",
    ];
  }

  if (/\b(job|career|education|university|study|student|skill|training)\b/.test(lower)) {
    return [
      "Future Careers, Skills & Higher Education",
      "Youth Empowerment & Talent Growth",
      "Learning, Mentorship & Opportunity",
    ];
  }

  if (/\b(auto|car|motor|bike|ev|vehicle|transport)\b/.test(lower)) {
    return [
      "Next-Gen Mobility & Electric Vehicles",
      "Automotive Engineering & Performance",
      "Smart Transport & Road Innovation",
    ];
  }

  return [
    "Innovation, Growth & Industry Connect",
    "Modern Showcase & Collaborative Ideas",
    "Excellence, Networking & Discovery",
  ];
}

function buildSuggestedDescriptions(title, theme = "", location = "") {
  const cleanTitle = title.trim();
  if (!cleanTitle) return [];

  const lower = `${cleanTitle} ${theme}`.toLowerCase();
  const venueNote = location.trim() ? ` at ${location.trim()}` : "";
  const themeNote = theme.trim() ? ` centered around "${theme.trim()}"` : "";

  if (/\b(book|books|literature|reading|author|publish|library)\b/.test(lower)) {
    return [
      `${cleanTitle}${venueNote} brings together leading publishers, renowned authors, educators, and book lovers for book launches, live reading sessions, panel talks, and exclusive literary stalls.`,
      `Discover thousands of titles, academic resources, and interactive storytelling corners at ${cleanTitle}${venueNote}${themeNote}.`,
    ];
  }

  if (/\b(tech|technology|ai|software|it|digital|cyber|robot|code|startup)\b/.test(lower)) {
    return [
      `${cleanTitle}${venueNote} is a premier technology showcase${themeNote}, featuring live product demos, AI & software pavilions, startup pitch stages, and industry networking sessions.`,
      `Explore emerging digital solutions, hands-on innovation booths, and keynote talks from tech leaders at ${cleanTitle}${venueNote}.`,
    ];
  }

  if (/\b(fashion|bridal|textile|garment|apparel|lifestyle|beauty|jewel)\b/.test(lower)) {
    return [
      `${cleanTitle}${venueNote} showcases top designers, contemporary collections, textile exhibitors, and lifestyle brands${themeNote} with live runway previews and curated shopping pavilions.`,
      `Experience seasonal trends, artisan craftsmanship, and exclusive designer booths at ${cleanTitle}${venueNote}.`,
    ];
  }

  if (/\b(food|culinary|halal|agri|agriculture|organic|cafe|taste|chef)\b/.test(lower)) {
    return [
      `${cleanTitle}${venueNote} celebrates culinary innovation, food brands, live cooking demonstrations, and hospitality exhibitors${themeNote} for trade visitors and food enthusiasts.`,
      `Sample specialty products, meet food producers, and explore modern hospitality trends at ${cleanTitle}${venueNote}.`,
    ];
  }

  if (/\b(property|real estate|housing|construction|build|interior|architecture)\b/.test(lower)) {
    return [
      `${cleanTitle}${venueNote} connects top real estate developers, architects, builders, and investors${themeNote} with project showcases, consultation desks, and exclusive property offers.`,
      `Explore residential, commercial, and modern interior solutions under one roof at ${cleanTitle}${venueNote}.`,
    ];
  }

  if (/\b(health|medical|pharma|hospital|wellness|fitness|dental)\b/.test(lower)) {
    return [
      `${cleanTitle}${venueNote} highlights modern healthcare technologies, pharmaceutical exhibitors, wellness workshops, and expert medical panels${themeNote}.`,
      `Connect with healthcare innovators, diagnostic brands, and wellness specialists at ${cleanTitle}${venueNote}.`,
    ];
  }

  if (/\b(job|career|education|university|study|student|skill|training)\b/.test(lower)) {
    return [
      `${cleanTitle}${venueNote} connects students, graduates, universities, and top employers${themeNote} through career counseling, on-spot interviews, and skill-building workshops.`,
      `Explore higher education opportunities, scholarship guidance, and industry recruitment booths at ${cleanTitle}${venueNote}.`,
    ];
  }

  if (/\b(auto|car|motor|bike|ev|vehicle|transport)\b/.test(lower)) {
    return [
      `${cleanTitle}${venueNote} features next-generation vehicles, electric mobility showcases, auto accessories, and live test-drive zones${themeNote}.`,
      `Discover automotive innovations, custom builds, and leading mobility brands at ${cleanTitle}${venueNote}.`,
    ];
  }

  return [
    `${cleanTitle}${venueNote} is a flagship exhibition${themeNote} bringing together industry exhibitors, keynote speakers, live demonstrations, and networking opportunities for attendees and partners.`,
    `Join exhibitors, innovators, and visitors at ${cleanTitle}${venueNote}${themeNote} for interactive showcases, expert sessions, and business collaboration.`,
  ];
}

const getAnimStyle = (baseStyle, isHovered, isActive, hoverShadow) => ({
  ...baseStyle,
  backgroundPosition: isHovered ? "100% 50%" : "0% 50%",
  transform: isActive
    ? "translateY(0px) scale(0.97)"
    : isHovered
    ? "translateY(-2px) scale(1.02)"
    : "translateY(0px) scale(1)",
  boxShadow: isHovered ? hoverShadow : baseStyle.boxShadow,
});

function toDateInputValue(dateVal) {
  if (!dateVal) return "";
  const d = new Date(dateVal);
  if (Number.isNaN(d.getTime())) return "";
  return d.toISOString().split("T")[0];
}

function loadLeaflet() {
  return new Promise((resolve, reject) => {
    if (window.L) {
      resolve(window.L);
      return;
    }

    if (!document.getElementById("leaflet-css")) {
      const link = document.createElement("link");
      link.id = "leaflet-css";
      link.rel = "stylesheet";
      link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
      document.head.appendChild(link);
    }

    const existingScript = document.getElementById("leaflet-js");
    if (existingScript) {
      existingScript.addEventListener("load", () => resolve(window.L));
      return;
    }

    const script = document.createElement("script");
    script.id = "leaflet-js";
    script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
    script.async = true;
    script.onload = () => resolve(window.L);
    script.onerror = () => reject(new Error("Map library failed to load."));
    document.body.appendChild(script);
  });
}

export default function EditExpo() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isDark } = useThemeMode();
  const today = getTodayDateString();

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    location: "",
    theme: "",
    startDate: "",
    endDate: "",
    status: "Draft",
    registrationOpen: false,
    coverImage: "",
  });

  const [themeSuggestionIndex, setThemeSuggestionIndex] = useState(0);
  const [suggestionIndex, setSuggestionIndex] = useState(0);

  const [fetching, setFetching] = useState(true);
  const [compressing, setCompressing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [hoveredKey, setHoveredKey] = useState(null);
  const [activeKey, setActiveKey] = useState(null);

  const [showMapModal, setShowMapModal] = useState(false);
  const [mapSearch, setMapSearch] = useState("");
  const [mapSearching, setMapSearching] = useState(false);
  const [mapError, setMapError] = useState("");
  const [pickedAddress, setPickedAddress] = useState("");
  const [pickedCoords, setPickedCoords] = useState({ lat: 24.9012, lng: 67.0764 });
  const [fetchingAddress, setFetchingAddress] = useState(false);

  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markerRef = useRef(null);

  const pageBg = isDark ? "#0b1120" : "#ffffff";
  const cardBg = isDark ? "#0f172a" : "#ffffff";
  const borderCol = isDark ? "#334155" : "#e2e8f0";
  const textMain = isDark ? "#f8fafc" : "#0f172a";
  const textSub = isDark ? "#94a3b8" : "#64748b";

  const suggestedThemes = buildSuggestedThemes(formData.title);
  const currentThemeSuggestion =
    suggestedThemes.length > 0
      ? suggestedThemes[themeSuggestionIndex % suggestedThemes.length]
      : "";

  const handleApplyThemeSuggestion = () => {
    if (!currentThemeSuggestion) return;
    setFormData((prev) => ({ ...prev, theme: currentThemeSuggestion }));
  };

  const handleNextThemeSuggestion = () => {
    setThemeSuggestionIndex((prev) => prev + 1);
  };

  const suggestedDescriptions = buildSuggestedDescriptions(
    formData.title,
    formData.theme,
    formData.location
  );
  const currentSuggestion =
    suggestedDescriptions.length > 0
      ? suggestedDescriptions[suggestionIndex % suggestedDescriptions.length]
      : "";

  const handleApplySuggestion = () => {
    if (!currentSuggestion) return;
    setFormData((prev) => ({ ...prev, description: currentSuggestion }));
  };

  const handleNextSuggestion = () => {
    setSuggestionIndex((prev) => prev + 1);
  };

  useEffect(() => {
    const fetchExpo = async () => {
      setFetching(true);
      setError("");
      try {
        const res = await fetch(`${API_URL}/${id}`);
        const data = await res.json();

        if (!res.ok || !data.success || !data.expo) {
          setError(data.message || "Expo nahi mila.");
        } else {
          setFormData({
            title: data.expo.title || "",
            description: data.expo.description || "",
            location: data.expo.location || "",
            theme: data.expo.theme || "",
            startDate: toDateInputValue(data.expo.startDate),
            endDate: toDateInputValue(data.expo.endDate),
            status: data.expo.status || "Draft",
            registrationOpen: Boolean(data.expo.registrationOpen),
            coverImage: data.expo.coverImage || "",
          });
        }
      } catch (err) {
        setError("Server se connect nahi ho saka. Backend check karein.");
      } finally {
        setFetching(false);
      }
    };

    if (id) fetchExpo();
  }, [id]);

  const reverseGeocode = async (lat, lng) => {
    setFetchingAddress(true);
    setMapError("");
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&accept-language=en&lat=${lat}&lon=${lng}`
      );
      const data = await res.json();
      if (data?.display_name) {
        setPickedAddress(data.display_name);
      } else {
        setPickedAddress(`${lat.toFixed(5)}, ${lng.toFixed(5)}`);
      }
    } catch {
      setPickedAddress(`${lat.toFixed(5)}, ${lng.toFixed(5)}`);
    } finally {
      setFetchingAddress(false);
    }
  };

  useEffect(() => {
    if (!showMapModal) return;

    let cancelled = false;
    setMapError("");

    loadLeaflet()
      .then((L) => {
        if (cancelled || !mapContainerRef.current) return;

        if (mapInstanceRef.current) {
          mapInstanceRef.current.remove();
          mapInstanceRef.current = null;
        }

        const map = L.map(mapContainerRef.current).setView(
          [pickedCoords.lat, pickedCoords.lng],
          14
        );

        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
          attribution: "&copy; OpenStreetMap contributors",
        }).addTo(map);

        const marker = L.marker([pickedCoords.lat, pickedCoords.lng]).addTo(map);
        markerRef.current = marker;
        mapInstanceRef.current = map;

        if (!pickedAddress) {
          reverseGeocode(pickedCoords.lat, pickedCoords.lng);
        }

        map.on("click", (e) => {
          const { lat, lng } = e.latlng;
          setPickedCoords({ lat, lng });
          marker.setLatLng([lat, lng]);
          reverseGeocode(lat, lng);
        });

        setTimeout(() => {
          map.invalidateSize();
        }, 150);
      })
      .catch(() => {
        setMapError("Unable to load interactive map. Check your internet connection.");
      });

    return () => {
      cancelled = true;
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [showMapModal]);

  const moveMarkerToSpot = (lat, lng, fallbackLabel = "") => {
    setPickedCoords({ lat, lng });
    if (mapInstanceRef.current && markerRef.current) {
      mapInstanceRef.current.setView([lat, lng], 15);
      markerRef.current.setLatLng([lat, lng]);
    }
    if (fallbackLabel) {
      setPickedAddress(fallbackLabel);
    }
    reverseGeocode(lat, lng);
  };

  const handleMapSearch = async (e) => {
    e.preventDefault();
    const query = mapSearch.trim();
    if (!query) return;

    setMapSearching(true);
    setMapError("");
    try {
      let res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&accept-language=en&countrycodes=pk&q=${encodeURIComponent(
          query
        )}&limit=1`
      );
      let results = await res.json();

      if (!results || results.length === 0) {
        res = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&accept-language=en&q=${encodeURIComponent(
            query
          )}&limit=1`
        );
        results = await res.json();
      }

      if (results && results.length > 0) {
        const lat = parseFloat(results[0].lat);
        const lng = parseFloat(results[0].lon);
        setPickedCoords({ lat, lng });
        setPickedAddress(results[0].display_name);

        if (mapInstanceRef.current && markerRef.current) {
          mapInstanceRef.current.setView([lat, lng], 15);
          markerRef.current.setLatLng([lat, lng]);
        }
      } else {
        setMapError("Location not found. Try a city or landmark name like 'Karachi' or 'Gulshan'.");
      }
    } catch {
      setMapError("Search request failed. Please try again.");
    } finally {
      setMapSearching(false);
    }
  };

  const handleConfirmMapLocation = () => {
    if (pickedAddress) {
      setFormData((prev) => ({ ...prev, location: pickedAddress }));
    }
    setShowMapModal(false);
  };

  const handleImageChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file.");
      e.target.value = "";
      return;
    }

    if (file.size > 4 * 1024 * 1024) {
      setError("Please choose an image smaller than 4MB.");
      e.target.value = "";
      return;
    }

    setCompressing(true);
    setError("");

    try {
      const compressedFile = await imageCompression(file, {
        maxSizeMB: 0.1,
        maxWidthOrHeight: 900,
        useWebWorker: true,
      });

      const reader = new FileReader();

      reader.onloadend = () => {
        setFormData((prev) => ({
          ...prev,
          coverImage: reader.result,
        }));
        setCompressing(false);
      };

      reader.onerror = () => {
        setError("Unable to read this image. Please try another one.");
        setCompressing(false);
      };

      reader.readAsDataURL(compressedFile);
    } catch {
      setError("Image compression failed. Please try another image.");
      setCompressing(false);
    }
  };

  const handleRemoveImage = () => {
    setFormData((prev) => ({
      ...prev,
      coverImage: "",
    }));

    const imageInput = document.getElementById("expo-cover-image");
    if (imageInput) imageInput.value = "";
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => {
      const nextValue = name === "registrationOpen" ? value === "true" : value;
      const updated = { ...prev, [name]: nextValue };

      if (name === "startDate" && updated.endDate && updated.endDate < value) {
        updated.endDate = value;
      }

      return updated;
    });

    if (error) setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (compressing) return;

    setError("");
    setSuccess("");

    if (
      (formData.startDate && formData.startDate < today) ||
      (formData.endDate && formData.endDate < today)
    ) {
      setError("Past dates cannot be selected for start date or end date.");
      return;
    }

    if (formData.startDate && formData.endDate && formData.endDate < formData.startDate) {
      setError("End date start date se pehle nahi ho sakti.");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch(`${API_URL}/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setError(data.message || "Expo update nahi ho saka.");
      } else {
        setSuccess(data.message || "Expo successfully update ho gaya!");
        navigate("/admin/showexpo");
      }
    } catch (err) {
      setError("Update karte waqt server se connect nahi ho saka.");
    } finally {
      setSaving(false);
    }
  };

  const backBtnBase = {
    background: isDark
      ? "linear-gradient(135deg, #1e293b 0%, #334155 100%)"
      : "linear-gradient(135deg, #f0fdf4 0%, #fff7ed 100%)",
    backgroundSize: "140% 140%",
    backgroundPosition: "0% 50%",
    border: `1px solid ${isDark ? "#475569" : "#cbd5e1"}`,
    color: textMain,
    borderRadius: "8px",
    padding: "8px 14px",
    fontWeight: 600,
    textDecoration: "none",
    display: "inline-flex",
    alignItems: "center",
    gap: "8px",
    cursor: "pointer",
    transition: "transform 0.2s ease, box-shadow 0.25s ease, background-position 0.3s ease",
    boxShadow: isDark
      ? "0 2px 6px rgba(0, 0, 0, 0.3)"
      : "0 2px 6px rgba(203, 213, 225, 0.4)",
  };

  const cancelBtnBase = {
    background: isDark
      ? "linear-gradient(135deg, rgba(159, 18, 57, 0.26) 0%, rgba(154, 52, 18, 0.26) 100%)"
      : "linear-gradient(135deg, #ffe4e6 0%, #ffedd5 100%)",
    backgroundSize: "140% 140%",
    backgroundPosition: "0% 50%",
    border: isDark ? "1px solid rgba(251, 113, 133, 0.35)" : "1px solid #fecdd3",
    color: isDark ? "#fecdd3" : "#9f1239",
    borderRadius: "8px",
    padding: "10px 18px",
    fontWeight: 600,
    textDecoration: "none",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "8px",
    cursor: "pointer",
    transition: "transform 0.2s ease, box-shadow 0.25s ease, background-position 0.3s ease",
    boxShadow: isDark
      ? "0 2px 8px rgba(0, 0, 0, 0.3)"
      : "0 2px 8px rgba(254, 205, 211, 0.45)",
  };

  const updateBtnBase = {
    background: isDark
      ? "linear-gradient(135deg, rgba(167, 243, 208, 0.28) 0%, rgba(254, 215, 170, 0.28) 100%)"
      : "linear-gradient(135deg, #a7f3d0 0%, #fed7aa 100%)",
    backgroundSize: "140% 140%",
    backgroundPosition: "0% 50%",
    border: isDark ? "1px solid rgba(167, 243, 208, 0.45)" : "1px solid #99f6e4",
    color: isDark ? "#f8fafc" : "#1e293b",
    borderRadius: "8px",
    padding: "10px 22px",
    fontWeight: 600,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "8px",
    cursor: "pointer",
    transition: "transform 0.2s ease, box-shadow 0.25s ease, background-position 0.3s ease",
    boxShadow: isDark
      ? "0 3px 10px rgba(0, 0, 0, 0.35)"
      : "0 3px 10px rgba(167, 243, 208, 0.45)",
  };

  const mapPickerBtnBase = {
    background: isDark
      ? "linear-gradient(135deg, rgba(167, 243, 208, 0.22) 0%, rgba(254, 215, 170, 0.22) 100%)"
      : "linear-gradient(135deg, #d1fae5 0%, #ffedd5 100%)",
    backgroundSize: "140% 140%",
    backgroundPosition: "0% 50%",
    border: `1px solid ${isDark ? "rgba(167, 243, 208, 0.4)" : "#99f6e4"}`,
    color: isDark ? "#a7f3d0" : "#0f766e",
    fontWeight: 600,
    fontSize: "0.84rem",
    padding: "0 14px",
    display: "inline-flex",
    alignItems: "center",
    gap: "6px",
    cursor: "pointer",
    transition: "transform 0.2s ease, box-shadow 0.25s ease, background-position 0.3s ease",
  };

  const inputStyle = {
    backgroundColor: isDark ? "#1e293b" : "#ffffff",
    color: textMain,
    borderColor: borderCol,
  };

  const mintAddonStyle = {
    backgroundColor: isDark ? "#1e293b" : "#f0fdf4",
    color: textMain,
    borderColor: borderCol,
  };

  const peachAddonStyle = {
    backgroundColor: isDark ? "#1e293b" : "#fff7ed",
    color: textMain,
    borderColor: borderCol,
  };

  return (
    <div
      className="min-vh-100 p-3 p-md-4"
      style={{
        backgroundColor: pageBg,
        color: textMain,
        transition: "background-color 0.25s ease, color 0.25s ease",
      }}
    >
      <div className="container-fluid px-0">
        <div
          className="card border mb-4"
          style={{
            backgroundColor: cardBg,
            borderColor: borderCol,
            borderRadius: "12px",
          }}
        >
          <div className="card-body p-4 d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
            <div className="d-flex align-items-center gap-3">
              <div
                className="d-inline-flex align-items-center justify-content-center rounded-3 flex-shrink-0"
                style={{
                  width: "44px",
                  height: "44px",
                  background: isDark
                    ? "linear-gradient(135deg, rgba(167, 243, 208, 0.22) 0%, rgba(254, 215, 170, 0.22) 100%)"
                    : "linear-gradient(135deg, #d1fae5 0%, #ffedd5 100%)",
                  border: `1px solid ${borderCol}`,
                  color: isDark ? "#a7f3d0" : "#0f766e",
                }}
              >
                <CalendarCog size={20} />
              </div>
              <div>
                <h4 className="fw-bold mb-0" style={{ color: textMain }}>
                  Edit Expo
                </h4>
                <small style={{ color: textSub }}>
                  EventSphere Admin Panel — Update expo schedule, status & details
                </small>
              </div>
            </div>

            <div>
              <Link
                to="/admin/showexpo"
                onMouseEnter={() => setHoveredKey("back")}
                onMouseLeave={() => {
                  setHoveredKey(null);
                  setActiveKey(null);
                }}
                onMouseDown={() => setActiveKey("back")}
                onMouseUp={() => setActiveKey(null)}
                style={getAnimStyle(
                  backBtnBase,
                  hoveredKey === "back",
                  activeKey === "back",
                  isDark
                    ? "0 6px 14px rgba(0, 0, 0, 0.4)"
                    : "0 6px 14px rgba(254, 215, 170, 0.65)"
                )}
              >
                <ArrowLeft size={15} />
                <span>Back to Expos</span>
              </Link>
            </div>
          </div>
        </div>

        <div
          className="card border"
          style={{
            backgroundColor: cardBg,
            borderColor: borderCol,
            borderRadius: "12px",
          }}
        >
          <div className="card-body p-4 p-md-5">
            {error && <div className="alert alert-danger py-2 small">{error}</div>}
            {success && <div className="alert alert-success py-2 small">{success}</div>}

            {fetching ? (
              <div className="text-center py-5" style={{ color: textSub }}>
                Loading expo details...
              </div>
            ) : (
              <form onSubmit={handleSubmit}>
                <div className="row g-4">
                  <div className="col-md-6">
                    <label className="form-label small fw-semibold" style={{ color: textMain }}>
                      Expo Title
                    </label>
                    <div className="input-group">
                      <span className="input-group-text" style={mintAddonStyle}>
                        <Type size={16} />
                      </span>
                      <input
                        type="text"
                        name="title"
                        className="form-control"
                        style={inputStyle}
                        placeholder="Enter expo title"
                        value={formData.title}
                        onChange={handleChange}
                        required
                      />
                    </div>
                  </div>

                  <div className="col-md-6">
                    <label className="form-label small fw-semibold" style={{ color: textMain }}>
                      Location
                    </label>
                    <div className="input-group">
                      <span className="input-group-text" style={peachAddonStyle}>
                        <MapPin size={16} />
                      </span>
                      <input
                        type="text"
                        name="location"
                        className="form-control"
                        style={inputStyle}
                        placeholder="Type venue/city or pick from map"
                        value={formData.location}
                        onChange={handleChange}
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowMapModal(true)}
                        onMouseEnter={() => setHoveredKey("mappick")}
                        onMouseLeave={() => {
                          setHoveredKey(null);
                          setActiveKey(null);
                        }}
                        onMouseDown={() => setActiveKey("mappick")}
                        onMouseUp={() => setActiveKey(null)}
                        style={getAnimStyle(
                          mapPickerBtnBase,
                          hoveredKey === "mappick",
                          activeKey === "mappick",
                          isDark
                            ? "0 4px 10px rgba(0, 0, 0, 0.35)"
                            : "0 4px 10px rgba(167, 243, 208, 0.55)"
                        )}
                        title="Select location from Map"
                      >
                        <span>Map</span>
                      </button>
                    </div>
                  </div>

                  <div className="col-md-4">
                    <div className="d-flex align-items-center justify-content-between gap-1 mb-1">
                      <label className="form-label small fw-semibold mb-0" style={{ color: textMain }}>
                        Theme
                      </label>
                      {currentThemeSuggestion && (
                        <div className="d-flex align-items-center gap-1">
                          <button
                            type="button"
                            onClick={handleApplyThemeSuggestion}
                            style={{
                              background: isDark
                                ? "linear-gradient(135deg, rgba(167, 243, 208, 0.24) 0%, rgba(254, 215, 170, 0.24) 100%)"
                                : "linear-gradient(135deg, #d1fae5 0%, #ffedd5 100%)",
                              border: `1px solid ${
                                isDark ? "rgba(167, 243, 208, 0.45)" : "#99f6e4"
                              }`,
                              color: isDark ? "#a7f3d0" : "#0f766e",
                              borderRadius: "999px",
                              padding: "2px 9px",
                              fontSize: "0.72rem",
                              fontWeight: 600,
                              display: "inline-flex",
                              alignItems: "center",
                              gap: "4px",
                              cursor: "pointer",
                            }}
                          >
                            <Sparkles size={11} />
                            <span>Use Theme</span>
                          </button>
                          <button
                            type="button"
                            onClick={handleNextThemeSuggestion}
                            title="Next theme suggestion"
                            style={{
                              backgroundColor: isDark ? "#1e293b" : "#fff7ed",
                              border: `1px solid ${borderCol}`,
                              color: isDark ? "#fed7aa" : "#9a3412",
                              borderRadius: "999px",
                              padding: "2px 7px",
                              fontSize: "0.7rem",
                              fontWeight: 600,
                              display: "inline-flex",
                              alignItems: "center",
                              cursor: "pointer",
                            }}
                          >
                            <RefreshCw size={10} />
                          </button>
                        </div>
                      )}
                    </div>

                    <div className="input-group">
                      <span className="input-group-text" style={mintAddonStyle}>
                        <Palette size={16} />
                      </span>
                      <input
                        type="text"
                        name="theme"
                        className="form-control"
                        style={inputStyle}
                        placeholder="e.g. Future Tech & AI"
                        value={formData.theme}
                        onChange={handleChange}
                      />
                    </div>

                    {currentThemeSuggestion && (
                      <small
                        className="d-block mt-1 text-truncate"
                        style={{ fontSize: "0.74rem", color: textSub }}
                      >
                        Suggested:{" "}
                        <span style={{ color: isDark ? "#a7f3d0" : "#0f766e", fontWeight: 500 }}>
                          {currentThemeSuggestion}
                        </span>
                      </small>
                    )}
                  </div>

                  <div className="col-12">
                    <label
                      className="form-label small fw-semibold"
                      style={{ color: textMain }}
                    >
                      Expo Cover Image
                    </label>

                    <div
                      className="p-3 rounded-3"
                      style={{
                        backgroundColor: isDark ? "#1e293b" : "#f8fafc",
                        border: `1px dashed ${borderCol}`,
                      }}
                    >
                      <div className="d-flex flex-wrap align-items-center gap-3">
                        <label
                          htmlFor="expo-cover-image"
                          className="btn btn-sm mb-0"
                          style={{
                            background: isDark
                              ? "linear-gradient(135deg, rgba(167,243,208,0.2), rgba(254,215,170,0.2))"
                              : "linear-gradient(135deg, #d1fae5, #ffedd5)",
                            border: `1px solid ${borderCol}`,
                            color: textMain,
                            cursor: compressing ? "not-allowed" : "pointer",
                            opacity: compressing ? 0.65 : 1,
                          }}
                        >
                          <ImagePlus size={15} className="me-1" />
                          Choose Image
                        </label>

                        <input
                          id="expo-cover-image"
                          type="file"
                          accept="image/*"
                          onChange={handleImageChange}
                          disabled={compressing}
                          hidden
                        />

                        <small style={{ color: textSub }}>
                          {compressing
                            ? "Optimizing image..."
                            : "JPG, PNG or WebP. Max 4MB (auto-compressed to ~100KB)."}
                        </small>
                      </div>

                      {formData.coverImage && (
                        <div className="mt-3">
                          <img
                            src={formData.coverImage}
                            alt="Expo cover preview"
                            style={{
                              width: "100%",
                              maxWidth: "420px",
                              height: "200px",
                              objectFit: "cover",
                              borderRadius: "10px",
                              border: `1px solid ${borderCol}`,
                            }}
                          />

                          <div>
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-danger mt-2"
                              onClick={handleRemoveImage}
                            >
                              <X size={14} className="me-1" />
                              Remove Image
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="col-md-4">
                    <label className="form-label small fw-semibold" style={{ color: textMain }}>
                      Start Date
                    </label>
                    <div className="input-group">
                      <span className="input-group-text" style={peachAddonStyle}>
                        <Calendar size={16} />
                      </span>
                      <input
                        type="date"
                        name="startDate"
                        className="form-control"
                        style={inputStyle}
                        value={formData.startDate}
                        onChange={handleChange}
                        min={today}
                        required
                      />
                    </div>
                  </div>

                  <div className="col-md-4">
                    <label className="form-label small fw-semibold" style={{ color: textMain }}>
                      End Date
                    </label>
                    <div className="input-group">
                      <span className="input-group-text" style={mintAddonStyle}>
                        <Calendar size={16} />
                      </span>
                      <input
                        type="date"
                        name="endDate"
                        className="form-control"
                        style={inputStyle}
                        value={formData.endDate}
                        onChange={handleChange}
                        min={formData.startDate || today}
                        required
                      />
                    </div>
                  </div>

                  <div className="col-md-6">
                    <label className="form-label small fw-semibold" style={{ color: textMain }}>
                      Status
                    </label>
                    <div className="input-group">
                      <span className="input-group-text" style={peachAddonStyle}>
                        <Flag size={16} />
                      </span>
                      <select
                        name="status"
                        className="form-select"
                        style={inputStyle}
                        value={formData.status}
                        onChange={handleChange}
                      >
                        <option value="Draft">Draft</option>
                        <option value="Upcoming">Upcoming</option>
                        <option value="Ongoing">Ongoing</option>
                        <option value="Completed">Completed</option>
                      </select>
                    </div>
                  </div>

                  <div className="col-md-6">
                    <label className="form-label small fw-semibold" style={{ color: textMain }}>
                      Registration
                    </label>
                    <div className="input-group">
                      <span className="input-group-text" style={mintAddonStyle}>
                        <DoorOpen size={16} />
                      </span>
                      <select
                        name="registrationOpen"
                        className="form-select"
                        style={inputStyle}
                        value={String(formData.registrationOpen)}
                        onChange={handleChange}
                      >
                        <option value="false">Closed</option>
                        <option value="true">Open</option>
                      </select>
                    </div>
                  </div>

                  <div className="col-12">
                    <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-2">
                      <label className="form-label small fw-semibold mb-0" style={{ color: textMain }}>
                        Description
                      </label>

                      {currentSuggestion && (
                        <div className="d-flex align-items-center gap-2">
                          <button
                            type="button"
                            onClick={handleApplySuggestion}
                            onMouseEnter={() => setHoveredKey("suggest")}
                            onMouseLeave={() => {
                              setHoveredKey(null);
                              setActiveKey(null);
                            }}
                            onMouseDown={() => setActiveKey("suggest")}
                            onMouseUp={() => setActiveKey(null)}
                            style={getAnimStyle(
                              {
                                background: isDark
                                  ? "linear-gradient(135deg, rgba(167, 243, 208, 0.24) 0%, rgba(254, 215, 170, 0.24) 100%)"
                                  : "linear-gradient(135deg, #d1fae5 0%, #ffedd5 100%)",
                                backgroundSize: "140% 140%",
                                backgroundPosition: "0% 50%",
                                border: `1px solid ${
                                  isDark ? "rgba(167, 243, 208, 0.45)" : "#99f6e4"
                                }`,
                                color: isDark ? "#a7f3d0" : "#0f766e",
                                borderRadius: "999px",
                                padding: "4px 12px",
                                fontSize: "0.78rem",
                                fontWeight: 600,
                                display: "inline-flex",
                                alignItems: "center",
                                gap: "5px",
                                cursor: "pointer",
                                transition:
                                  "transform 0.2s ease, box-shadow 0.25s ease, background-position 0.3s ease",
                              },
                              hoveredKey === "suggest",
                              activeKey === "suggest",
                              isDark
                                ? "0 4px 10px rgba(0, 0, 0, 0.35)"
                                : "0 4px 10px rgba(167, 243, 208, 0.55)"
                            )}
                          >
                            <Sparkles size={13} />
                            <span>Use Suggested Description</span>
                          </button>

                          <button
                            type="button"
                            onClick={handleNextSuggestion}
                            title="Generate another description suggestion"
                            style={{
                              backgroundColor: isDark ? "#1e293b" : "#fff7ed",
                              border: `1px solid ${borderCol}`,
                              color: isDark ? "#fed7aa" : "#9a3412",
                              borderRadius: "999px",
                              padding: "4px 10px",
                              fontSize: "0.76rem",
                              fontWeight: 600,
                              display: "inline-flex",
                              alignItems: "center",
                              gap: "4px",
                              cursor: "pointer",
                            }}
                          >
                            <RefreshCw size={12} />
                            <span>Another</span>
                          </button>
                        </div>
                      )}
                    </div>

                    {currentSuggestion && (
                      <div
                        className="p-2 px-3 mb-2 rounded-3 d-flex align-items-start justify-content-between gap-2"
                        style={{
                          background: isDark
                            ? "linear-gradient(135deg, rgba(167, 243, 208, 0.08) 0%, rgba(254, 215, 170, 0.08) 100%)"
                            : "linear-gradient(135deg, #f0fdf4 0%, #fff7ed 100%)",
                          border: `1px dashed ${
                            isDark ? "rgba(167, 243, 208, 0.35)" : "#99f6e4"
                          }`,
                          fontSize: "0.8rem",
                          color: textSub,
                        }}
                      >
                        <div>
                          <span
                            className="fw-semibold me-1"
                            style={{ color: isDark ? "#a7f3d0" : "#0f766e" }}
                          >
                            Suggested:
                          </span>
                          <span>{currentSuggestion}</span>
                        </div>
                      </div>
                    )}

                    <div className="input-group">
                      <span className="input-group-text" style={peachAddonStyle}>
                        <FileText size={16} />
                      </span>
                      <textarea
                        name="description"
                        rows={3}
                        className="form-control"
                        style={inputStyle}
                        placeholder="Write expo details..."
                        value={formData.description}
                        onChange={handleChange}
                      />
                    </div>
                  </div>
                </div>

                <hr className="my-4" style={{ borderColor: borderCol, opacity: 1 }} />

                <div className="d-flex flex-wrap justify-content-end gap-2">
                  <Link
                    to="/admin/showexpo"
                    onMouseEnter={() => setHoveredKey("cancel")}
                    onMouseLeave={() => {
                      setHoveredKey(null);
                      setActiveKey(null);
                    }}
                    onMouseDown={() => setActiveKey("cancel")}
                    onMouseUp={() => setActiveKey(null)}
                    style={getAnimStyle(
                      cancelBtnBase,
                      hoveredKey === "cancel",
                      activeKey === "cancel",
                      isDark
                        ? "0 5px 12px rgba(0, 0, 0, 0.4)"
                        : "0 5px 12px rgba(254, 205, 211, 0.75)"
                    )}
                  >
                    <span>Cancel</span>
                  </Link>

                  <button
                    type="submit"
                    disabled={saving || compressing}
                    onMouseEnter={() => setHoveredKey("update")}
                    onMouseLeave={() => {
                      setHoveredKey(null);
                      setActiveKey(null);
                    }}
                    onMouseDown={() => setActiveKey("update")}
                    onMouseUp={() => setActiveKey(null)}
                    style={getAnimStyle(
                      updateBtnBase,
                      hoveredKey === "update",
                      activeKey === "update",
                      isDark
                        ? "0 6px 16px rgba(0, 0, 0, 0.45)"
                        : "0 6px 16px rgba(254, 215, 170, 0.75)"
                    )}
                  >
                    <Save size={16} />
                    <span>
                      {compressing
                        ? "Optimizing..."
                        : saving
                        ? "Updating..."
                        : "Update Expo"}
                    </span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>

      {showMapModal && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
          style={{
            backgroundColor: "rgba(15, 23, 42, 0.65)",
            zIndex: 1055,
          }}
        >
          <div
            className="card border w-100"
            style={{
              maxWidth: "700px",
              backgroundColor: cardBg,
              borderColor: borderCol,
              borderRadius: "14px",
              overflow: "hidden",
            }}
          >
            <div
              className="card-header d-flex align-items-center justify-content-between py-3 px-4"
              style={{
                background: isDark
                  ? "linear-gradient(135deg, rgba(167, 243, 208, 0.14) 0%, rgba(254, 215, 170, 0.14) 100%)"
                  : "linear-gradient(135deg, #f0fdf4 0%, #fff7ed 100%)",
                borderBottom: `1px solid ${borderCol}`,
              }}
            >
              <div className="d-flex align-items-center gap-2">
                <MapPin size={18} style={{ color: isDark ? "#a7f3d0" : "#0f766e" }} />
                <h6 className="fw-bold mb-0" style={{ color: textMain }}>
                  Select Expo Location on Map (Pakistan)
                </h6>
              </div>

              <button
                type="button"
                onClick={() => setShowMapModal(false)}
                className="btn btn-sm p-1"
                style={{ color: textSub }}
              >
                <X size={18} />
              </button>
            </div>

            <div className="card-body p-3 p-md-4">
              <div className="d-flex flex-wrap gap-1 mb-3">
                {QUICK_PK_SPOTS.map((spot) => (
                  <button
                    key={spot.label}
                    type="button"
                    onClick={() => moveMarkerToSpot(spot.lat, spot.lng, spot.label)}
                    className="btn btn-sm"
                    style={{
                      backgroundColor: isDark ? "#1e293b" : "#f0fdf4",
                      color: isDark ? "#a7f3d0" : "#0f766e",
                      border: `1px solid ${borderCol}`,
                      borderRadius: "999px",
                      fontSize: "0.74rem",
                      padding: "3px 10px",
                      fontWeight: 500,
                    }}
                  >
                    {spot.label}
                  </button>
                ))}
              </div>

              <form onSubmit={handleMapSearch} className="mb-3">
                <div className="input-group input-group-sm">
                  <span className="input-group-text" style={mintAddonStyle}>
                    <Search size={15} />
                  </span>
                  <input
                    type="text"
                    className="form-control"
                    style={inputStyle}
                    placeholder="Search in Pakistan (e.g. Karachi, Gulshan, Lahore)..."
                    value={mapSearch}
                    onChange={(e) => setMapSearch(e.target.value)}
                  />
                  <button
                    type="submit"
                    disabled={mapSearching}
                    style={{
                      ...updateBtnBase,
                      padding: "6px 14px",
                      fontSize: "0.82rem",
                      borderRadius: "0 8px 8px 0",
                    }}
                  >
                    {mapSearching ? "Searching..." : "Search"}
                  </button>
                </div>
              </form>

              {mapError && (
                <div className="alert alert-warning py-1 px-2 small mb-2">{mapError}</div>
              )}

              <div
                ref={mapContainerRef}
                style={{
                  width: "100%",
                  height: "300px",
                  borderRadius: "10px",
                  border: `1px solid ${borderCol}`,
                  overflow: "hidden",
                }}
              />

              <div
                className="mt-3 p-2 px-3 rounded-3 small"
                style={{
                  backgroundColor: isDark ? "#1e293b" : "#f8fafc",
                  border: `1px solid ${borderCol}`,
                  color: textMain,
                }}
              >
                <span className="fw-semibold" style={{ color: textSub }}>
                  Selected Address:{" "}
                </span>
                {fetchingAddress
                  ? "Fetching address..."
                  : pickedAddress || "Click anywhere on the map to select location"}
              </div>
            </div>

            <div
              className="card-footer d-flex justify-content-end gap-2 py-3 px-4"
              style={{
                backgroundColor: cardBg,
                borderTop: `1px solid ${borderCol}`,
              }}
            >
              <button
                type="button"
                onClick={() => setShowMapModal(false)}
                style={{ ...cancelBtnBase, padding: "7px 14px", fontSize: "0.85rem" }}
              >
                <span>Cancel</span>
              </button>

              <button
                type="button"
                onClick={handleConfirmMapLocation}
                disabled={!pickedAddress || fetchingAddress}
                style={{ ...updateBtnBase, padding: "7px 16px", fontSize: "0.85rem" }}
              >
                <Check size={15} />
                <span>Use This Location</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
