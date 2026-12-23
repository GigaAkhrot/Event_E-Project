
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
    Ticket,
    ArrowLeft,
    User,
    Mail,
    Download,
    CalendarDays,
    MapPin,
    CheckCircle2,
    QrCode,
} from "lucide-react";
import axios from "axios";
import { jsPDF } from "jspdf";
import QRCode from "qrcode";
import "./EntryPass.css";

const API_URL = "http://localhost:5000";

function EntryRegistration() {
    const { expoId } = useParams();
    const navigate = useNavigate();

    const [expo, setExpo] = useState(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [registration, setRegistration] = useState(null);
    const [qrCode, setQrCode] = useState("");

    const user = JSON.parse(localStorage.getItem("user") || "null");

    // Fetch exhibition
    useEffect(() => {
        const fetchExpo = async () => {
            try {
                const response = await axios.get(`${API_URL}/expos/${expoId}`);

                if (response.data.success) {
                    setExpo(response.data.expo);
                } else {
                    setError("Exhibition could not be found.");
                }
            } catch (error) {
                console.error("Error fetching exhibition:", error);
                setError(
                    error.response?.data?.message ||
                    "Could not load this exhibition."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchExpo();
    }, [expoId]);

    // Generate QR code
    useEffect(() => {
        const generateQR = async () => {
            if (!registration?.passId) return;

            try {
                const code = await QRCode.toDataURL(
                    registration.passId,
                    {
                        width: 300,
                        margin: 2,
                        errorCorrectionLevel: "H",
                    }
                );

                setQrCode(code);
            } catch (error) {
                console.error("QR code generation error:", error);
            }
        };

        generateQR();
    }, [registration]);

    // Register for entry pass
    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        const token = localStorage.getItem("token");

        if (!token || !user) {
            setError("Please log in to register for an entry pass.");
            return;
        }

        if (user.role !== "attendee") {
            setError("Only attendee accounts can register for visitor passes.");
            return;
        }

        try {
            setSubmitting(true);

            const response = await axios.post(
                `${API_URL}/entry-registration`,
                { expoId },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            console.log("ENTRY REGISTRATION RESPONSE:", response.data);

            if (response.data.success && response.data.registration) {
                setRegistration({
                    ...response.data.registration,
                    location: expo.location,
                    startDate: expo.startDate,
                    endDate: expo.endDate,
                });
            } else {
                setError(
                    response.data.message ||
                    "Registration response was incomplete."
                );
            }

        } catch (error) {
            console.error("ENTRY REGISTRATION ERROR:", error);
            console.log("SERVER RESPONSE:", error.response?.data);
            console.log("STATUS CODE:", error.response?.status);

            if (error.response?.status === 409) {
                setError("You already have an entry pass for this exhibition.");
            } else {
                setError(
                    error.response?.data?.message ||
                    error.message ||
                    "Registration failed. Please try again."
                );
            }

        } finally {
            setSubmitting(false);
        }
    };

    // Format date
    const formatDate = (date) => {
        if (!date) return "Not available";

        return new Date(date).toLocaleDateString("en-GB", {
            day: "numeric",
            month: "long",
            year: "numeric",
        });
    };

    // Download PDF
    const downloadPDF = async () => {
        if (!registration || !qrCode) {
            setError("Your QR code is still generating. Please try again.");
            return;
        }

        try {
            const pdf = new jsPDF();

            // Background
            pdf.setFillColor(15, 12, 30);
            pdf.rect(0, 0, 210, 297, "F");

            // Header
            pdf.setTextColor(185, 160, 238);
            pdf.setFontSize(25);
            pdf.setFont("helvetica", "bold");
            pdf.text("EVENTSPHERE", 105, 25, {
                align: "center",
            });

            pdf.setTextColor(255, 255, 255);
            pdf.setFontSize(17);
            pdf.text("OFFICIAL VISITOR PASS", 105, 42, {
                align: "center",
            });

            // Ticket border
            pdf.setDrawColor(139, 92, 246);
            pdf.setLineWidth(1);
            pdf.roundedRect(12, 52, 186, 195, 5, 5);

            // Exhibition
            pdf.setFontSize(10);
            pdf.setTextColor(185, 160, 238);
            pdf.text("EXHIBITION", 23, 69);

            pdf.setFontSize(17);
            pdf.setTextColor(255, 255, 255);
            pdf.text(
                registration.expoTitle || expo.title,
                23,
                81,
                { maxWidth: 160 }
            );

            // Visitor details
            const details = [
                [
                    "VISITOR NAME",
                    registration.visitorName || user?.name || "Visitor",
                ],
                [
                    "EMAIL ADDRESS",
                    registration.visitorEmail || user?.email || "N/A",
                ],
                [
                    "LOCATION",
                    registration.location || "Not available",
                ],
                [
                    "EXHIBITION DATES",
                    `${formatDate(registration.startDate)} - ${formatDate(registration.endDate)}`,
                ],
            ];

            let y = 105;

            details.forEach(([label, value]) => {
                pdf.setFontSize(9);
                pdf.setTextColor(185, 160, 238);
                pdf.text(label, 23, y);

                pdf.setFontSize(12);
                pdf.setTextColor(255, 255, 255);
                pdf.text(String(value), 23, y + 9, {
                    maxWidth: 160,
                });

                y += 30;
            });

            // QR Code
            pdf.addImage(qrCode, "PNG", 145, 181, 40, 40);

            pdf.setFontSize(8);
            pdf.setTextColor(185, 160, 238);
            pdf.text("SCAN PASS ID", 165, 226, {
                align: "center",
            });

            // Pass ID
            pdf.setDrawColor(139, 92, 246);
            pdf.line(23, 255, 187, 255);

            pdf.setFontSize(9);
            pdf.setTextColor(185, 160, 238);
            pdf.text("UNIQUE PASS ID", 23, 267);

            pdf.setFontSize(13);
            pdf.setTextColor(255, 255, 255);
            pdf.text(registration.passId || "N/A", 23, 278);

            // Status
            pdf.setFontSize(11);
            pdf.setTextColor(100, 220, 160);
            pdf.text("STATUS: VALID", 187, 278, {
                align: "right",
            });

            // Footer
            pdf.setFontSize(8);
            pdf.setTextColor(180, 180, 190);
            pdf.text(
                "Present this pass at the exhibition entrance.",
                105,
                289,
                { align: "center" }
            );

            pdf.save(`EventSphere-${registration.passId}.pdf`);

        } catch (error) {
            console.error("PDF generation error:", error);
            setError("Could not generate your PDF pass. Please try again.");
        }
    };

    // Loading
    if (loading) {
        return (
            <div className="entry-register-loading">
                Loading exhibition...
            </div>
        );
    }

    // Exhibition not found
    if (!expo) {
        return (
            <div className="entry-register-loading">
                {error || "Exhibition not found."}
            </div>
        );
    }

    return (
        <div className="entry-register-page">
            <div className="entry-register-container">

                <button
                    className="entry-back-button"
                    onClick={() => navigate(`/events/${expoId}`)}
                >
                    <ArrowLeft size={18} />
                    Back to Exhibition
                </button>

                {registration ? (

                    // SUCCESSFUL REGISTRATION
                    <div className="entry-pass-card">

                        <div className="entry-pass-success">
                            <CheckCircle2 size={38} />
                            <span>REGISTRATION SUCCESSFUL</span>
                        </div>

                        <div className="entry-register-icon">
                            <Ticket size={32} />
                        </div>

                        <span className="entry-register-tag">
                            OFFICIAL VISITOR PASS
                        </span>

                        <h1>Your Entry Pass</h1>

                        <h2 className="entry-expo-title">
                            {registration.expoTitle || expo.title}
                        </h2>

                        <div className="entry-pass-details">

                            <div className="entry-account-row">
                                <User size={18} />
                                <div>
                                    <span>Visitor Name</span>
                                    <strong>
                                        {registration.visitorName || user?.name}
                                    </strong>
                                </div>
                            </div>

                            <div className="entry-account-row">
                                <Mail size={18} />
                                <div>
                                    <span>Email Address</span>
                                    <strong>
                                        {registration.visitorEmail || user?.email}
                                    </strong>
                                </div>
                            </div>

                            <div className="entry-account-row">
                                <MapPin size={18} />
                                <div>
                                    <span>Location</span>
                                    <strong>{registration.location}</strong>
                                </div>
                            </div>

                            <div className="entry-account-row">
                                <CalendarDays size={18} />
                                <div>
                                    <span>Exhibition Dates</span>
                                    <strong>
                                        {formatDate(registration.startDate)} - {formatDate(registration.endDate)}
                                    </strong>
                                </div>
                            </div>

                        </div>

                        <div className="entry-pass-id">
                            <span>PASS ID</span>
                            <strong>{registration.passId}</strong>
                            <span className="entry-pass-valid">VALID</span>
                        </div>

                        <div className="entry-qr-section">
                            <QrCode size={20} />
                            <span>YOUR PASS QR CODE</span>

                            {qrCode ? (
                                <img
                                    src={qrCode}
                                    alt="Visitor pass QR code"
                                    className="entry-pass-qr"
                                />
                            ) : (
                                <p>Generating QR code...</p>
                            )}

                            <small>
                                Present this code at the exhibition entrance.
                            </small>
                        </div>

                        {error && (
                            <p className="entry-error-message">
                                {error}
                            </p>
                        )}

                        <button
                            className="entry-submit-button"
                            onClick={downloadPDF}
                            disabled={!qrCode}
                        >
                            <Download size={18} />
                            {qrCode
                                ? "Download Official PDF Pass"
                                : "Preparing Your Pass..."}
                        </button>

                        <p className="entry-register-note">
                            Keep this pass with you when visiting the exhibition.
                        </p>

                    </div>

                ) : (

                    // REGISTRATION FORM
                    <div className="entry-register-card">

                        <div className="entry-register-icon">
                            <Ticket size={32} />
                        </div>

                        <span className="entry-register-tag">
                            FREE VISITOR REGISTRATION
                        </span>

                        <h1>Get Your Entry Pass</h1>

                        <p className="entry-register-description">
                            Your pass will be registered using your EventSphere account.
                        </p>

                        <h2 className="entry-expo-title">
                            {expo.title}
                        </h2>

                        <div className="entry-account-details">

                            <div className="entry-account-row">
                                <User size={18} />
                                <div>
                                    <span>Visitor Name</span>
                                    <strong>{user?.name || "Not logged in"}</strong>
                                </div>
                            </div>

                            <div className="entry-account-row">
                                <Mail size={18} />
                                <div>
                                    <span>Email Address</span>
                                    <strong>{user?.email || "Not logged in"}</strong>
                                </div>
                            </div>

                        </div>

                        {error && (
                            <p className="entry-error-message">
                                {error}
                            </p>
                        )}

                        <form onSubmit={handleSubmit}>
                            <button
                                type="submit"
                                className="entry-submit-button"
                                disabled={submitting || !expo.registrationOpen}
                            >
                                <Ticket size={18} />
                                {submitting
                                    ? "Registering..."
                                    : expo.registrationOpen
                                        ? "Confirm Free Registration"
                                        : "Registration Closed"}
                            </button>
                        </form>

                        <p className="entry-register-note">
                            Your official visitor pass will appear here after successful registration.
                        </p>

                    </div>
                )}

            </div>
        </div>
    );
}

export default EntryRegistration;
