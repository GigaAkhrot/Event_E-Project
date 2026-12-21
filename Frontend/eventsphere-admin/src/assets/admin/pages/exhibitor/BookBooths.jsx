import { useEffect, useMemo, useState } from "react";
import {
  Grid,
  LayoutList,
  RefreshCw,
  CheckCircle,
  X,
  CreditCard,
  Building2,
  Smartphone,
} from "lucide-react";

const API_BASE = "http://localhost:5000";
const EXPOS_API = `${API_BASE}/expos`;
const BOOTHS_API = `${API_BASE}/booth`;
const APPLICATIONS_API = `${API_BASE}/exhibitor-applications`;
const COMPANY_PROFILE_API = `${API_BASE}/companyprofile/my-profile`;

const HARDCODED_TXN_REFS = {
  bank: "TXN-ES-2026-BANK",
  wallet: "TXN-ES-2026-JAZZ",
  card: "TXN-ES-2026-CARD",
};

const PURPLE_BTN_STYLE = {
  background: "linear-gradient(135deg, #6366f1 0%, #a5b4fc 100%)",
  border: "none",
  color: "#0b0d17",
  fontWeight: 600,
};

export default function BookBooths() {
  const [expos, setExpos] = useState([]);
  const [selectedExpoId, setSelectedExpoId] = useState("");
  const [booths, setBooths] = useState([]);
  const [viewMode, setViewMode] = useState("2d");
  const [selectedBooth, setSelectedBooth] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showBookingForm, setShowBookingForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [formData, setFormData] = useState({
    companyName: "",
    businessCategory: "",
    description: "",
  });

  // Saved company profile to auto-fill on every booking
  const [savedCompanyProfile, setSavedCompanyProfile] = useState(null);

  // Payment Modal State
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("bank"); // "bank" | "wallet" | "card"
  const [paymentError, setPaymentError] = useState("");

  // Method-specific details (no Transaction ID inputs)
  const [paymentDetails, setPaymentDetails] = useState({
    // Bank Transfer
    bankName: "",
    accountTitle: "",
    accountNumber: "",
    // JazzCash / EasyPaisa
    walletProvider: "JazzCash",
    walletNumber: "",
    // Card
    cardHolderName: "",
    cardNumber: "",
    cardExpiry: "",
    cardCvv: "",
  });

  // Load Expos & Auto-fetch saved Company Profile
  useEffect(() => {
    const loadExpos = async () => {
      try {
        const response = await fetch(EXPOS_API);
        const data = await response.json();
        const list = Array.isArray(data) ? data : data.expos || data.data || [];
        setExpos(list);

        if (list.length > 0) {
          setSelectedExpoId(list[0]._id);
        }
      } catch {
        setError("Unable to load exhibitions.");
      } finally {
        setLoading(false);
      }
    };

    const loadCompanyProfile = async () => {
      const token = localStorage.getItem("token");
      if (!token) return;

      try {
        const res = await fetch(COMPANY_PROFILE_API, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) return;
        const data = await res.json();
        const profile = data.profile || data.companyProfile || data.data || data;

        if (profile && typeof profile === "object") {
          const prefilled = {
            companyName: profile.companyName || profile.name || "",
            businessCategory:
              profile.businessCategory || profile.category || profile.industry || "",
            description: profile.description || profile.about || "",
          };
          setSavedCompanyProfile(prefilled);
          setFormData(prefilled);
        }
      } catch {
        // Silent fallback if profile isn't created yet
      }
    };

    loadExpos();
    loadCompanyProfile();
  }, []);

  const fetchBooths = async (expoId) => {
    if (!expoId) return;

    try {
      setError("");
      const response = await fetch(`${BOOTHS_API}/expo/${expoId}`);
      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Unable to load booths.");
        setBooths([]);
        return;
      }

      setBooths(data.booths || []);
      setSelectedBooth(null);
      setShowBookingForm(false);
    } catch {
      setError("Server error while loading booths.");
    }
  };

  useEffect(() => {
    fetchBooths(selectedExpoId);
  }, [selectedExpoId]);

  const { rowsCount, colsCount, boothMap } = useMemo(() => {
    const map = new Map();
    let maxRow = 2;
    let maxCol = 3;

    booths.forEach((booth) => {
      const row = Number(booth.coordinates?.row ?? 0);
      const col = Number(booth.coordinates?.col ?? 0);

      map.set(`${row}-${col}`, booth);
      maxRow = Math.max(maxRow, row + 1);
      maxCol = Math.max(maxCol, col + 1);
    });

    return {
      rowsCount: Math.min(Math.max(maxRow, 3), 10),
      colsCount: Math.min(Math.max(maxCol, 4), 8),
      boothMap: map,
    };
  }, [booths]);

  const isAvailable = (status) => status === "available";

  // Step 1: Validate exhibitor form and open Payment Popup
  const handleProceedToPayment = (e) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");
    setPaymentError("");

    const token = localStorage.getItem("token");
    if (!token) {
      setError("Please log in as an exhibitor first.");
      return;
    }

    if (!selectedBooth) {
      setError("Please select an available booth first.");
      return;
    }

    setShowPaymentModal(true);
  };

  // Step 2: Validate payment fields, attach hardcoded reference, and book booth
  const handleConfirmPaymentAndBook = async (e) => {
    e.preventDefault();
    setPaymentError("");
    setError("");

    if (paymentMethod === "bank") {
      if (
        !paymentDetails.bankName.trim() ||
        !paymentDetails.accountTitle.trim() ||
        !paymentDetails.accountNumber.trim()
      ) {
        setPaymentError("Please fill in all Bank Transfer fields.");
        return;
      }
    } else if (paymentMethod === "wallet") {
      if (!paymentDetails.walletNumber.trim()) {
        setPaymentError("Please enter your mobile number.");
        return;
      }
    } else if (paymentMethod === "card") {
      if (
        !paymentDetails.cardHolderName.trim() ||
        !paymentDetails.cardNumber.trim() ||
        !paymentDetails.cardExpiry.trim() ||
        !paymentDetails.cardCvv.trim()
      ) {
        setPaymentError("Please fill in all Card payment fields.");
        return;
      }
    }

    const token = localStorage.getItem("token");
    if (!token) {
      setPaymentError("Session expired. Please log in again.");
      return;
    }

    const autoReference = HARDCODED_TXN_REFS[paymentMethod];

    const paymentSummary =
      paymentMethod === "bank"
        ? {
            method: "Bank Transfer",
            bankName: paymentDetails.bankName.trim(),
            accountTitle: paymentDetails.accountTitle.trim(),
            accountNumber: paymentDetails.accountNumber.trim(),
            transactionId: autoReference,
          }
        : paymentMethod === "wallet"
        ? {
            method: paymentDetails.walletProvider,
            walletNumber: paymentDetails.walletNumber.trim(),
            transactionId: autoReference,
          }
        : {
            method: "Credit / Debit Card",
            cardHolderName: paymentDetails.cardHolderName.trim(),
            last4: paymentDetails.cardNumber.replace(/\s+/g, "").slice(-4),
            transactionId: autoReference,
          };

    setSubmitting(true);
    try {
      const response = await fetch(APPLICATIONS_API, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          expoId: selectedExpoId,
          companyName: formData.companyName,
          businessCategory: formData.businessCategory,
          description: formData.description,
          preferredZone: selectedBooth.zone || "Standard",
          preferredSize: selectedBooth.size || "10x10 ft",
          requestedBoothId: selectedBooth._id,
          paymentMethod: paymentSummary.method,
          paymentReference: autoReference,
          paymentDetails: paymentSummary,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        setPaymentError(
          data.message || data.error || "Could not complete booth booking."
        );
        return;
      }

      const bookedNumber = selectedBooth.boothNumber;
      setShowPaymentModal(false);
      setShowBookingForm(false);

      // Keep saved company profile pre-filled for convenience
      if (savedCompanyProfile) {
        setFormData(savedCompanyProfile);
      }

      setPaymentDetails({
        bankName: "",
        accountTitle: "",
        accountNumber: "",
        walletProvider: "JazzCash",
        walletNumber: "",
        cardHolderName: "",
        cardNumber: "",
        cardExpiry: "",
        cardCvv: "",
      });

      setSuccessMsg(
        `Booth ${bookedNumber} booked successfully via ${paymentSummary.method}! (Ref: ${autoReference})`
      );

      await fetchBooths(selectedExpoId);
    } catch {
      setPaymentError("Network error while confirming booking.");
    } finally {
      setSubmitting(false);
    }
  };

  const updateDetail = (field, value) => {
    setPaymentDetails((prev) => ({ ...prev, [field]: value }));
  };

  const inputStyle = {
    backgroundColor: "#14162b",
    borderColor: "rgba(165, 180, 252, 0.25)",
    color: "#f8fafc",
  };

  return (
    <div className="booking-page">
      <div className="booking-header">
        <div>
          <p className="booking-eyebrow">EXHIBITOR PORTAL</p>
          <h1>Find Your Space.</h1>
          <p>Explore exhibition floor plans and reserve your booth.</p>
        </div>

        <select
          value={selectedExpoId}
          onChange={(event) => {
            setSelectedExpoId(event.target.value);
            setSuccessMsg("");
          }}
          disabled={loading || expos.length === 0}
        >
          {expos.map((expo) => (
            <option key={expo._id} value={expo._id}>
              {expo.title}
            </option>
          ))}
        </select>
      </div>

      {error && <p className="booking-error">{error}</p>}
      {successMsg && <p className="booking-success">{successMsg}</p>}

      <div className="booking-toolbar">
        <div>
          <button
            type="button"
            onClick={() => setViewMode("2d")}
            className={viewMode === "2d" ? "active" : ""}
            style={viewMode === "2d" ? PURPLE_BTN_STYLE : undefined}
          >
            <Grid size={16} /> Floor Plan
          </button>

          <button
            type="button"
            onClick={() => setViewMode("list")}
            className={viewMode === "list" ? "active" : ""}
            style={viewMode === "list" ? PURPLE_BTN_STYLE : undefined}
          >
            <LayoutList size={16} /> List
          </button>
        </div>

        <button
          type="button"
          onClick={() => fetchBooths(selectedExpoId)}
          style={{
            border: "1px solid rgba(165, 180, 252, 0.35)",
            color: "#c7d2fe",
          }}
        >
          <RefreshCw size={16} /> Refresh
        </button>
      </div>

      {loading ? (
        <p>Loading exhibitions...</p>
      ) : viewMode === "2d" ? (
        <div
          className="booking-floor-grid"
          style={{
            gridTemplateColumns: `repeat(${colsCount}, minmax(100px, 1fr))`,
          }}
        >
          {Array.from({ length: rowsCount }).map((_, row) =>
            Array.from({ length: colsCount }).map((__, col) => {
              const booth = boothMap.get(`${row}-${col}`);

              if (!booth) {
                return (
                  <div key={`${row}-${col}`} className="booking-empty-space">
                    R{row + 1} · C{col + 1}
                  </div>
                );
              }

              return (
                <button
                  type="button"
                  key={booth._id}
                  className={`booking-booth ${
                    isAvailable(booth.status) ? "available" : "unavailable"
                  } ${selectedBooth?._id === booth._id ? "selected" : ""}`}
                  disabled={!isAvailable(booth.status)}
                  onClick={() => {
                    setSelectedBooth(booth);
                    setShowBookingForm(false);
                    setSuccessMsg("");
                  }}
                >
                  <strong>{booth.boothNumber}</strong>
                  <span>{booth.status}</span>
                </button>
              );
            })
          )}
        </div>
      ) : (
        <div className="booking-booth-list">
          {booths.map((booth) => (
            <button
              type="button"
              key={booth._id}
              disabled={!isAvailable(booth.status)}
              onClick={() => {
                setSelectedBooth(booth);
                setShowBookingForm(false);
                setSuccessMsg("");
              }}
            >
              {booth.boothNumber} · {booth.zone} · {booth.status}
            </button>
          ))}
        </div>
      )}

      {selectedBooth && (
        <div className="booking-details">
          <p className="booking-eyebrow">SELECTED BOOTH</p>
          <h2>{selectedBooth.boothNumber}</h2>
          <p>Zone: {selectedBooth.zone}</p>
          <p>Size: {selectedBooth.size}</p>
          <p>Price: PKR {Number(selectedBooth.price || 0).toLocaleString()}</p>

          {!showBookingForm ? (
            <button
              type="button"
              className="booking-confirm"
              style={PURPLE_BTN_STYLE}
              onClick={() => {
                if (savedCompanyProfile) {
                  setFormData(savedCompanyProfile);
                }
                setShowBookingForm(true);
              }}
            >
              <CheckCircle size={17} /> Continue to Booking
            </button>
          ) : (
            <form onSubmit={handleProceedToPayment} className="booking-form">
              <div className="booking-form-header">
                <h3>Exhibitor Application</h3>
                <button
                  type="button"
                  onClick={() => setShowBookingForm(false)}
                >
                  <X size={16} />
                </button>
              </div>

              <input
                type="text"
                placeholder="Company Name *"
                required
                value={formData.companyName}
                onChange={(e) =>
                  setFormData({ ...formData, companyName: e.target.value })
                }
              />

              <input
                type="text"
                placeholder="Business Category (e.g., Tech, Fashion) *"
                required
                value={formData.businessCategory}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    businessCategory: e.target.value,
                  })
                }
              />

              <textarea
                placeholder="Brief description of your products/services *"
                required
                rows={3}
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
              />

              <button
                type="submit"
                className="booking-confirm"
                style={PURPLE_BTN_STYLE}
              >
                Submit Application & Proceed to Payment
              </button>
            </form>
          )}
        </div>
      )}

      {/* Payment Popup Modal (Purple Theme) */}
      {showPaymentModal && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
          style={{
            backgroundColor: "rgba(11, 13, 23, 0.82)",
            zIndex: 1100,
          }}
        >
          <form
            onSubmit={handleConfirmPaymentAndBook}
            className="card border shadow-lg w-100"
            style={{
              maxWidth: "480px",
              maxHeight: "90vh",
              overflowY: "auto",
              borderRadius: "16px",
              backgroundColor: "#0f1020",
              borderColor: "rgba(165, 180, 252, 0.25)",
              color: "#f8fafc",
            }}
          >
            <div
              className="card-header d-flex align-items-center justify-content-between p-3 px-4 border-bottom"
              style={{
                background:
                  "linear-gradient(135deg, rgba(99, 102, 241, 0.22) 0%, rgba(15, 16, 32, 0.95) 100%)",
                borderColor: "rgba(165, 180, 252, 0.18)",
              }}
            >
              <div>
                <h5 className="fw-bold mb-0">Complete Payment</h5>
                <small style={{ color: "#a5b4fc" }}>
                  Booth {selectedBooth?.boothNumber} — PKR{" "}
                  {Number(selectedBooth?.price || 0).toLocaleString()}
                </small>
              </div>
              <button
                type="button"
                className="btn btn-sm p-1"
                style={{ color: "#94a3b8" }}
                onClick={() => setShowPaymentModal(false)}
              >
                <X size={18} />
              </button>
            </div>

            <div className="card-body p-4 d-flex flex-column gap-3">
              {paymentError && (
                <div className="alert alert-danger py-2 small mb-0">
                  {paymentError}
                </div>
              )}

              {/* Payment Method Tabs */}
              <div className="d-flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setPaymentMethod("bank");
                    setPaymentError("");
                  }}
                  className="btn btn-sm flex-fill d-flex align-items-center justify-content-center gap-1 py-2"
                  style={{
                    borderRadius: "9px",
                    backgroundColor:
                      paymentMethod === "bank"
                        ? "rgba(165, 180, 252, 0.22)"
                        : "transparent",
                    border:
                      paymentMethod === "bank"
                        ? "1px solid rgba(165, 180, 252, 0.65)"
                        : "1px solid rgba(165, 180, 252, 0.2)",
                    color: paymentMethod === "bank" ? "#c7d2fe" : "#94a3b8",
                    fontWeight: 600,
                  }}
                >
                  <Building2 size={15} /> Bank
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPaymentMethod("wallet");
                    setPaymentError("");
                  }}
                  className="btn btn-sm flex-fill d-flex align-items-center justify-content-center gap-1 py-2"
                  style={{
                    borderRadius: "9px",
                    backgroundColor:
                      paymentMethod === "wallet"
                        ? "rgba(165, 180, 252, 0.22)"
                        : "transparent",
                    border:
                      paymentMethod === "wallet"
                        ? "1px solid rgba(165, 180, 252, 0.65)"
                        : "1px solid rgba(165, 180, 252, 0.2)",
                    color: paymentMethod === "wallet" ? "#c7d2fe" : "#94a3b8",
                    fontWeight: 600,
                  }}
                >
                  <Smartphone size={15} /> JazzCash
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPaymentMethod("card");
                    setPaymentError("");
                  }}
                  className="btn btn-sm flex-fill d-flex align-items-center justify-content-center gap-1 py-2"
                  style={{
                    borderRadius: "9px",
                    backgroundColor:
                      paymentMethod === "card"
                        ? "rgba(165, 180, 252, 0.22)"
                        : "transparent",
                    border:
                      paymentMethod === "card"
                        ? "1px solid rgba(165, 180, 252, 0.65)"
                        : "1px solid rgba(165, 180, 252, 0.2)",
                    color: paymentMethod === "card" ? "#c7d2fe" : "#94a3b8",
                    fontWeight: 600,
                  }}
                >
                  <CreditCard size={15} /> Card
                </button>
              </div>

              {/* BANK TRANSFER FIELDS */}
              {paymentMethod === "bank" && (
                <div className="d-flex flex-column gap-2">
                  <div
                    className="p-2 px-3 rounded-3 small"
                    style={{
                      backgroundColor: "#14162b",
                      border: "1px solid rgba(165, 180, 252, 0.2)",
                      color: "#cbd5e1",
                    }}
                  >
                    <div className="fw-semibold" style={{ color: "#a5b4fc" }}>
                      EventSphere Bank Details
                    </div>
                    <div>Bank: HBL / Meezan Bank</div>
                    <div>Account Title: EventSphere Pvt Ltd</div>
                    <div>IBAN: PK00MEZN0001234567890123</div>
                    <div>Reference ID: {HARDCODED_TXN_REFS.bank}</div>
                  </div>

                  <div>
                    <label className="form-label small mb-1">Bank Name *</label>
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      style={inputStyle}
                      placeholder="e.g., Meezan Bank, HBL, UBL"
                      value={paymentDetails.bankName}
                      onChange={(e) => updateDetail("bankName", e.target.value)}
                      required
                    />
                  </div>

                  <div>
                    <label className="form-label small mb-1">
                      Account Title / Sender Name *
                    </label>
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      style={inputStyle}
                      placeholder="Account holder full name"
                      value={paymentDetails.accountTitle}
                      onChange={(e) =>
                        updateDetail("accountTitle", e.target.value)
                      }
                      required
                    />
                  </div>

                  <div>
                    <label className="form-label small mb-1">
                      Account Number / IBAN *
                    </label>
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      style={inputStyle}
                      placeholder="e.g., 01234567890123 or PK..."
                      value={paymentDetails.accountNumber}
                      onChange={(e) =>
                        updateDetail("accountNumber", e.target.value)
                      }
                      required
                    />
                  </div>
                </div>
              )}

              {/* JAZZCASH / EASYPAISA FIELDS */}
              {paymentMethod === "wallet" && (
                <div className="d-flex flex-column gap-2">
                  <div
                    className="p-2 px-3 rounded-3 small"
                    style={{
                      backgroundColor: "#14162b",
                      border: "1px solid rgba(165, 180, 252, 0.2)",
                      color: "#cbd5e1",
                    }}
                  >
                    <div className="fw-semibold" style={{ color: "#a5b4fc" }}>
                      Mobile Wallet Details
                    </div>
                    <div>JazzCash / EasyPaisa: 0300-1234567</div>
                    <div>Account Title: EventSphere</div>
                    <div>Reference ID: {HARDCODED_TXN_REFS.wallet}</div>
                  </div>

                  <div>
                    <label className="form-label small mb-1">Provider *</label>
                    <select
                      className="form-select form-select-sm"
                      style={inputStyle}
                      value={paymentDetails.walletProvider}
                      onChange={(e) =>
                        updateDetail("walletProvider", e.target.value)
                      }
                    >
                      <option value="JazzCash">JazzCash</option>
                      <option value="EasyPaisa">EasyPaisa</option>
                    </select>
                  </div>

                  <div>
                    <label className="form-label small mb-1">
                      Sender Mobile Number *
                    </label>
                    <input
                      type="tel"
                      className="form-control form-control-sm"
                      style={inputStyle}
                      placeholder="03XX-XXXXXXX"
                      value={paymentDetails.walletNumber}
                      onChange={(e) =>
                        updateDetail("walletNumber", e.target.value)
                      }
                      required
                    />
                  </div>
                </div>
              )}

              {/* CREDIT / DEBIT CARD FIELDS */}
              {paymentMethod === "card" && (
                <div className="d-flex flex-column gap-2">
                  <div>
                    <label className="form-label small mb-1">
                      Cardholder Name *
                    </label>
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      style={inputStyle}
                      placeholder="Name on card"
                      value={paymentDetails.cardHolderName}
                      onChange={(e) =>
                        updateDetail("cardHolderName", e.target.value)
                      }
                      required
                    />
                  </div>

                  <div>
                    <label className="form-label small mb-1">
                      Card Number *
                    </label>
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      style={inputStyle}
                      placeholder="XXXX XXXX XXXX XXXX"
                      maxLength={19}
                      value={paymentDetails.cardNumber}
                      onChange={(e) =>
                        updateDetail("cardNumber", e.target.value)
                      }
                      required
                    />
                  </div>

                  <div className="row g-2">
                    <div className="col-6">
                      <label className="form-label small mb-1">
                        Expiry (MM/YY) *
                      </label>
                      <input
                        type="text"
                        className="form-control form-control-sm"
                        style={inputStyle}
                        placeholder="08/28"
                        maxLength={5}
                        value={paymentDetails.cardExpiry}
                        onChange={(e) =>
                          updateDetail("cardExpiry", e.target.value)
                        }
                        required
                      />
                    </div>
                    <div className="col-6">
                      <label className="form-label small mb-1">CVV *</label>
                      <input
                        type="password"
                        className="form-control form-control-sm"
                        style={inputStyle}
                        placeholder="123"
                        maxLength={4}
                        value={paymentDetails.cardCvv}
                        onChange={(e) =>
                          updateDetail("cardCvv", e.target.value)
                        }
                        required
                      />
                    </div>
                  </div>
                </div>
              )}

              <div className="d-flex gap-2 mt-2">
                <button
                  type="button"
                  className="btn btn-sm flex-fill"
                  style={{
                    backgroundColor: "transparent",
                    border: "1px solid rgba(165, 180, 252, 0.25)",
                    color: "#cbd5e1",
                    borderRadius: "9px",
                  }}
                  disabled={submitting}
                  onClick={() => setShowPaymentModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-sm flex-fill"
                  style={{
                    ...PURPLE_BTN_STYLE,
                    borderRadius: "9px",
                  }}
                  disabled={submitting}
                >
                  {submitting ? "Booking..." : "Confirm & Book Booth"}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}