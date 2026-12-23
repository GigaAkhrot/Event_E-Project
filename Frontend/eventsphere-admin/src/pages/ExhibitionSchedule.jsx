import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
    ArrowLeft,
    CalendarDays,
    Clock,
    MapPin,
    User,
    Mic2,
    CalendarClock,
    RefreshCw,
} from "lucide-react";
import axios from "axios";
import "./ExhibitionSchedule.css";

const API_URL = "http://localhost:5000";
const SCHEDULE_API = `${API_URL}/schedule`;

function ExhibitionSchedule() {
    const { expoId } = useParams();
    const navigate = useNavigate();

    const [expo, setExpo] = useState(null);
    const [sessions, setSessions] = useState([]);
    const [selectedDate, setSelectedDate] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchSchedule = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await axios.get(
                `${SCHEDULE_API}/expo/${expoId}`
            );

            setExpo(response.data.expo);
            setSessions(response.data.sessions || []);

            if (response.data.sessions?.length > 0) {
                const dates = [
                    ...new Set(
                        response.data.sessions.map((session) =>
                            new Date(session.sessionDate)
                                .toISOString()
                                .slice(0, 10)
                        )
                    ),
                ].sort();

                setSelectedDate(dates[0]);
            }
        } catch (error) {
            console.error("Schedule fetch error:", error);

            setError(
                error.response?.data?.message ||
                error.response?.data?.error ||
                "Unable to load the exhibition schedule."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchSchedule();
    }, [expoId]);

    const formatDate = (date) => {
        if (!date) return "Date unavailable";

        return new Date(date).toLocaleDateString("en-GB", {
            day: "numeric",
            month: "long",
            year: "numeric",
        });
    };

    const formatDay = (date) => {
        return new Date(`${date}T00:00:00`).toLocaleDateString(
            "en-GB",
            {
                weekday: "short",
                day: "numeric",
                month: "short",
            }
        );
    };

    const formatTime = (time) => {
        if (!time) return "Time TBA";

        const match = String(time).match(/^(\d{1,2}):(\d{2})$/);

        if (!match) return time;

        const date = new Date();
        date.setHours(Number(match[1]), Number(match[2]));

        return date.toLocaleTimeString("en-US", {
            hour: "numeric",
            minute: "2-digit",
        });
    };

    const getLocation = (location) => {
        if (!location) return "Location TBA";

        const parts = [];

        if (location.hallOrRoom) {
            parts.push(location.hallOrRoom);
        }

        if (location.booth) {
            parts.push(`Booth ${location.booth}`);
        }

        return parts.length > 0
            ? parts.join(" · ")
            : location.venue || "Location TBA";
    };

    const dates = [
        ...new Set(
            sessions.map((session) =>
                new Date(session.sessionDate)
                    .toISOString()
                    .slice(0, 10)
            )
        ),
    ].sort();

    const filteredSessions = sessions
        .filter((session) => {
            const sessionDate = new Date(session.sessionDate)
                .toISOString()
                .slice(0, 10);

            return sessionDate === selectedDate;
        })
        .sort((a, b) => {
            return String(a.timeSlot?.startTime || "").localeCompare(
                String(b.timeSlot?.startTime || "")
            );
        });

    if (loading) {
        return (
            <div className="schedule-loading">
                <div className="schedule-spinner"></div>
                <p>Loading exhibition schedule...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="schedule-page">
                <div className="schedule-container">
                    <button
                        className="schedule-back"
                        onClick={() => navigate(`/events/${expoId}`)}
                    >
                        <ArrowLeft size={18} />
                        Back to Exhibition
                    </button>

                    <div className="schedule-empty">
                        <CalendarClock size={42} />
                        <h2>Schedule unavailable</h2>
                        <p>{error}</p>

                        <button
                            className="schedule-retry"
                            onClick={fetchSchedule}
                        >
                            <RefreshCw size={16} />
                            Try Again
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="schedule-page">
            <div className="schedule-container">

            

                {/* HEADER */}
                <section className="schedule-hero">
                    <div className="schedule-hero-icon">
                        <CalendarDays size={30} />
                    </div>

                    <span className="schedule-eyebrow">
                        EVENTSPHERE · EXPLORE
                    </span>

                    <h1>Exhibition Schedule</h1>

                    <p>
                        Discover sessions, meet the speakers and plan
                        your exhibition experience.
                    </p>

                    {expo && (
                        <div className="schedule-expo-info">
                            <h2>{expo.title}</h2>

                            <div className="schedule-expo-meta">
                                <span>
                                    <CalendarDays size={15} />
                                    {formatDate(expo.startDate)}
                                    {" - "}
                                    {formatDate(expo.endDate)}
                                </span>

                                <span>
                                    <MapPin size={15} />
                                    {expo.location || "Venue TBA"}
                                </span>
                            </div>
                        </div>
                    )}

                    <div className="schedule-count">
                        <strong>{sessions.length}</strong>
                        <span>
                            {sessions.length === 1
                                ? "Scheduled Session"
                                : "Scheduled Sessions"}
                        </span>
                    </div>
                </section>

                {/* EMPTY STATE */}
                {sessions.length === 0 ? (
                    <div className="schedule-empty">
                        <CalendarClock size={48} />
                        <h2>No sessions scheduled yet</h2>
                        <p>
                            The exhibition schedule will appear here
                            once sessions have been added.
                        </p>
                    </div>
                ) : (
                    <>
                        {/* DATE SELECTOR */}
                        <section className="schedule-days-section">
                            <div className="schedule-section-heading">
                                <div>
                                    <span>PLAN YOUR VISIT</span>
                                    <h2>Choose a Day</h2>
                                </div>

                                <span className="schedule-day-count">
                                    {dates.length} Days
                                </span>
                            </div>

                            <div className="schedule-day-tabs">
                                {dates.map((date, index) => (
                                    <button
                                        key={date}
                                        className={`schedule-day-tab ${
                                            selectedDate === date
                                                ? "active"
                                                : ""
                                        }`}
                                        onClick={() =>
                                            setSelectedDate(date)
                                        }
                                    >
                                        <span>DAY {index + 1}</span>
                                        <strong>{formatDay(date)}</strong>
                                    </button>
                                ))}
                            </div>
                        </section>

                            <button
                    className="schedule-back"
                    onClick={() => navigate(`/events/${expoId}`)}
                >
                    <ArrowLeft size={18} />
                    Back to Exhibition
                </button>

                        {/* SESSION LIST */}
                        <section className="schedule-sessions-section">
                            <div className="schedule-section-heading">
                                <div>
                                    <span>WHAT'S HAPPENING</span>
                                    <h2>
                                        {formatDate(selectedDate)}
                                    </h2>
                                </div>

                                <span className="schedule-day-count">
                                    {filteredSessions.length} Sessions
                                </span>
                            </div>

                            {filteredSessions.length === 0 ? (
                                <div className="schedule-empty">
                                    <CalendarClock size={38} />
                                    <h2>No sessions for this day</h2>
                                </div>
                            ) : (
                                <div className="schedule-session-list">
                                    {filteredSessions.map((session) => (
                                        <article
                                            className="schedule-session-card"
                                            key={session._id}
                                        >
                                            <div className="schedule-session-time">
                                                <Clock size={18} />

                                                <strong>
                                                    {formatTime(
                                                        session.timeSlot?.startTime
                                                    )}
                                                </strong>

                                                <span>
                                                    {formatTime(
                                                        session.timeSlot?.endTime
                                                    )}
                                                </span>
                                            </div>

                                            <div className="schedule-session-content">

                                                <div className="schedule-session-top">
                                                    <span className="schedule-category">
                                                        {session.category || "Other"}
                                                    </span>

                                                    <span className="schedule-status">
                                                        {session.status || "Scheduled"}
                                                    </span>
                                                </div>

                                                <h3>{session.title}</h3>

                                                <p className="schedule-description">
                                                    {session.description ||
                                                        "More details about this session will be available soon."}
                                                </p>

                                                <div className="schedule-session-location">
                                                    <MapPin size={16} />
                                                    {getLocation(session.location)}
                                                </div>

                                                {/* SPEAKERS */}
                                                {session.speakers?.length > 0 && (
                                                    <div className="schedule-speakers">
                                                        <div className="schedule-speaker-heading">
                                                            <Mic2 size={16} />
                                                            <span>SESSION SPEAKERS</span>
                                                        </div>

                                                        <div className="schedule-speaker-list">
                                                            {session.speakers.map(
                                                                (speaker, index) => (
                                                                    <div
                                                                        className="schedule-speaker"
                                                                        key={index}
                                                                    >
                                                                        {speaker.image ? (
                                                                            <img
                                                                                src={speaker.image}
                                                                                alt={speaker.name}
                                                                            />
                                                                        ) : (
                                                                            <div className="schedule-speaker-placeholder">
                                                                                <User size={19} />
                                                                            </div>
                                                                        )}

                                                                        <div>
                                                                            <strong>
                                                                                {speaker.name}
                                                                            </strong>

                                                                            {speaker.roleOrTitle && (
                                                                                <span>
                                                                                    {speaker.roleOrTitle}
                                                                                </span>
                                                                            )}

                                                                            {speaker.organization && (
                                                                                <small>
                                                                                    {speaker.organization}
                                                                                </small>
                                                                            )}
                                                                        </div>
                                                                    </div>
                                                                )
                                                            )}
                                                        </div>
                                                    </div>
                                                )}

                                                {session.speakers?.some(
                                                    (speaker) => speaker.topic
                                                ) && (
                                                    <div className="schedule-topic">
                                                        <strong>Topics:</strong>{" "}
                                                        {session.speakers
                                                            .map((speaker) => speaker.topic)
                                                            .filter(Boolean)
                                                            .join(", ")}
                                                    </div>
                                                )}
                                            </div>

                                            {session.image && (
                                                <div className="schedule-session-image">
                                                    <img
                                                        src={session.image}
                                                        alt={session.title}
                                                    />
                                                </div>
                                            )}
                                        </article>
                                    ))}
                                </div>
                            )}
                        </section>
                    </>
                )}

                <div className="schedule-footer">
                    <CalendarDays size={17} />
                    <span>
                        EventSphere · Your exhibition, your experience.
                    </span>
                </div>

            </div>
        </div>
    );
}

export default ExhibitionSchedule;
