import { useEffect, useRef, useState } from "react";
import {
  MessageSquare,
  X,
  Send,
  ShieldCheck,
  Store,
  Calendar,
  RefreshCw,
} from "lucide-react";

const API_BASE = "http://localhost:5000";
const EXPOS_API = `${API_BASE}/expos`;
const MESSAGES_API = `${API_BASE}/messages`;

function getAuthHeaders() {
  const token =
    localStorage.getItem("token") || sessionStorage.getItem("token") || "";
  const headers = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
}

function getStoredUser() {
  try {
    return JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    return null;
  }
}

function formatTime(dateStr) {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function FloatingMessageWidget() {
  const [open, setOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("admin"); // "admin" | "exhibitor"
  const [user, setUser] = useState(getStoredUser);

  const [expos, setExpos] = useState([]);
  const [selectedExpoId, setSelectedExpoId] = useState("");
  const [exhibitors, setExhibitors] = useState([]);
  const [selectedExhibitor, setSelectedExhibitor] = useState(null);

  const [messages, setMessages] = useState([]);
  const [messageText, setMessageText] = useState("");
  const [sendEmail, setSendEmail] = useState(false);

  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const chatEndRef = useRef(null);

  useEffect(() => {
    const syncUser = () => setUser(getStoredUser());
    window.addEventListener("storage", syncUser);
    window.addEventListener("auth-change", syncUser);
    return () => {
      window.removeEventListener("storage", syncUser);
      window.removeEventListener("auth-change", syncUser);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const loadExpos = async () => {
      try {
        const res = await fetch(EXPOS_API);
        const data = await res.json();
        const list = Array.isArray(data) ? data : data.expos || data.data || [];
        setExpos(list);
        if (list.length > 0 && !selectedExpoId) {
          setSelectedExpoId(list[0]._id);
        }
      } catch {
        setError("Unable to load expos list.");
      }
    };
    loadExpos();
  }, [open]);

  const loadExhibitors = async (expoId) => {
    if (!expoId || !user) return;
    try {
      const res = await fetch(`${MESSAGES_API}/exhibitors/${expoId}`, {
        headers: getAuthHeaders(),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        const list = data.exhibitors || [];
        setExhibitors(list);
        if (list.length > 0) {
          setSelectedExhibitor(list[0]);
        } else {
          setSelectedExhibitor(null);
        }
      } else {
        setExhibitors([]);
        setSelectedExhibitor(null);
      }
    } catch {
      setExhibitors([]);
    }
  };

  const loadMessages = async () => {
    if (!open || !user || !selectedExpoId) return;
    setLoading(true);
    setError("");

    try {
      let url = "";
      if (activeTab === "admin") {
        url = `${MESSAGES_API}/admin/${selectedExpoId}`;
      } else {
        const peerId = selectedExhibitor?.exhibitor?._id;
        if (!peerId) {
          setMessages([]);
          setLoading(false);
          return;
        }
        url = `${MESSAGES_API}/attendee/${selectedExpoId}/${peerId}`;
      }

      const res = await fetch(url, { headers: getAuthHeaders() });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.message || data.error || "Unable to load messages.");
        setMessages([]);
      } else {
        setMessages(data.messages || []);
      }
    } catch {
      setError("Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open && user && selectedExpoId) {
      if (activeTab === "exhibitor") {
        loadExhibitors(selectedExpoId);
      } else {
        loadMessages();
      }
    }
  }, [open, user, selectedExpoId, activeTab]);

  useEffect(() => {
    if (open && activeTab === "exhibitor" && selectedExhibitor) {
      loadMessages();
    }
  }, [selectedExhibitor]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!messageText.trim() || !selectedExpoId || sending) return;

    setSending(true);
    setError("");
    try {
      let res;
      if (activeTab === "admin") {
        res = await fetch(`${MESSAGES_API}/admin/${selectedExpoId}`, {
          method: "POST",
          headers: getAuthHeaders(),
          body: JSON.stringify({ message: messageText.trim() }),
        });
      } else {
        const peerId = selectedExhibitor?.exhibitor?._id;
        if (!peerId) {
          setError("Please select an exhibitor first.");
          setSending(false);
          return;
        }
        res = await fetch(`${MESSAGES_API}/attendee/${selectedExpoId}/${peerId}`, {
          method: "POST",
          headers: getAuthHeaders(),
          body: JSON.stringify({
            message: messageText.trim(),
            receiverBoothId: selectedExhibitor?.boothId || null,
            sendEmail,
          }),
        });
      }

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.message || data.error || "Unable to send message.");
      } else {
        setMessages((prev) => [...prev, data.data]);
        setMessageText("");
      }
    } catch {
      setError("Failed to send message. Please check your connection.");
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      {/* Floating Chat Panel */}
      {open && (
        <div
          className="position-fixed d-flex flex-column shadow-lg"
          style={{
            bottom: "92px",
            right: "24px",
            width: "360px",
            maxWidth: "calc(100vw - 32px)",
            height: "500px",
            maxHeight: "calc(100vh - 120px)",
            backgroundColor: "#0f1020",
            border: "1px solid rgba(165, 180, 252, 0.25)",
            borderRadius: "16px",
            color: "#f8fafc",
            zIndex: 1050,
            overflow: "hidden",
          }}
        >
          {/* Header */}
          <div
            className="p-3 d-flex align-items-center justify-content-between"
            style={{
              background:
                "linear-gradient(135deg, rgba(99, 102, 241, 0.22) 0%, rgba(15, 16, 32, 0.95) 100%)",
              borderBottom: "1px solid rgba(165, 180, 252, 0.18)",
            }}
          >
            <div>
              <h6 className="fw-bold mb-0" style={{ fontSize: "0.95rem" }}>
                EventSphere Chat
              </h6>
              <small style={{ color: "#94a3b8", fontSize: "0.75rem" }}>
                Message Admin or Exhibitors
              </small>
            </div>
            <div className="d-flex align-items-center gap-1">
              {user && (
                <button
                  type="button"
                  onClick={loadMessages}
                  className="btn btn-sm p-1"
                  style={{ color: "#a5b4fc" }}
                  title="Refresh messages"
                >
                  <RefreshCw size={15} />
                </button>
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="btn btn-sm p-1"
                style={{ color: "#94a3b8" }}
                title="Close chat"
              >
                <X size={18} />
              </button>
            </div>
          </div>

          {!user ? (
            <div className="flex-grow-1 d-flex flex-column align-items-center justify-content-center p-4 text-center">
              <MessageSquare size={36} style={{ color: "#a5b4fc", opacity: 0.7 }} className="mb-3" />
              <p className="small mb-3" style={{ color: "#cbd5e1" }}>
                Please log in to message the Admin or Exhibitors.
              </p>
              <a
                href="/login"
                className="btn btn-sm px-4 fw-semibold"
                style={{
                  background: "linear-gradient(135deg, #818cf8 0%, #a5b4fc 100%)",
                  color: "#0b0d17",
                  borderRadius: "8px",
                  border: "none",
                }}
              >
                Go to Login
              </a>
            </div>
          ) : (
            <>
              {/* Tabs */}
              <div className="d-flex p-2 gap-2" style={{ borderBottom: "1px solid rgba(165, 180, 252, 0.12)" }}>
                <button
                  type="button"
                  onClick={() => setActiveTab("admin")}
                  className="btn btn-sm flex-fill d-flex align-items-center justify-content-center gap-1 fw-semibold"
                  style={{
                    borderRadius: "8px",
                    background:
                      activeTab === "admin"
                        ? "rgba(165, 180, 252, 0.22)"
                        : "transparent",
                    color: activeTab === "admin" ? "#c7d2fe" : "#94a3b8",
                    border:
                      activeTab === "admin"
                        ? "1px solid rgba(165, 180, 252, 0.45)"
                        : "1px solid transparent",
                  }}
                >
                  <ShieldCheck size={14} />
                  <span>Admin</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("exhibitor")}
                  className="btn btn-sm flex-fill d-flex align-items-center justify-content-center gap-1 fw-semibold"
                  style={{
                    borderRadius: "8px",
                    background:
                      activeTab === "exhibitor"
                        ? "rgba(165, 180, 252, 0.22)"
                        : "transparent",
                    color: activeTab === "exhibitor" ? "#c7d2fe" : "#94a3b8",
                    border:
                      activeTab === "exhibitor"
                        ? "1px solid rgba(165, 180, 252, 0.45)"
                        : "1px solid transparent",
                  }}
                >
                  <Store size={14} />
                  <span>Exhibitor</span>
                </button>
              </div>

              {/* Selectors */}
              <div className="p-2 d-flex flex-column gap-2" style={{ backgroundColor: "#14162b" }}>
                <div className="input-group input-group-sm">
                  <span
                    className="input-group-text"
                    style={{
                      backgroundColor: "#0f1020",
                      color: "#a5b4fc",
                      borderColor: "rgba(165, 180, 252, 0.2)",
                    }}
                  >
                    <Calendar size={13} />
                  </span>
                  <select
                    className="form-select form-select-sm"
                    style={{
                      backgroundColor: "#0f1020",
                      color: "#f8fafc",
                      borderColor: "rgba(165, 180, 252, 0.2)",
                    }}
                    value={selectedExpoId}
                    onChange={(e) => setSelectedExpoId(e.target.value)}
                  >
                    {expos.length === 0 && <option value="">No expos available</option>}
                    {expos.map((ex) => (
                      <option key={ex._id} value={ex._id}>
                        {ex.title}
                      </option>
                    ))}
                  </select>
                </div>

                {activeTab === "exhibitor" && (
                  <select
                    className="form-select form-select-sm"
                    style={{
                      backgroundColor: "#0f1020",
                      color: "#f8fafc",
                      borderColor: "rgba(165, 180, 252, 0.2)",
                    }}
                    value={selectedExhibitor?.boothId || ""}
                    onChange={(e) => {
                      const found = exhibitors.find((item) => item.boothId === e.target.value);
                      setSelectedExhibitor(found || null);
                    }}
                  >
                    {exhibitors.length === 0 && (
                      <option value="">No exhibitors in this expo</option>
                    )}
                    {exhibitors.map((item) => (
                      <option key={item.boothId} value={item.boothId}>
                        {item.exhibitor?.name || "Exhibitor"} — Booth {item.boothNumber || "N/A"}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {error && (
                <div className="px-3 py-1 small" style={{ backgroundColor: "rgba(220, 38, 38, 0.2)", color: "#fecaca" }}>
                  {error}
                </div>
              )}

              {/* Messages Feed */}
              <div
                className="flex-grow-1 p-3 d-flex flex-column gap-2"
                style={{ overflowY: "auto", backgroundColor: "#0b0d17" }}
              >
                {loading ? (
                  <div className="text-center my-auto small" style={{ color: "#94a3b8" }}>
                    Loading messages...
                  </div>
                ) : messages.length === 0 ? (
                  <div className="text-center my-auto small" style={{ color: "#64748b" }}>
                    No messages yet. Start the conversation below.
                  </div>
                ) : (
                  messages.map((msg) => {
                    const isMine = msg.senderId === user._id || msg.senderId === user.id;
                    return (
                      <div
                        key={msg._id}
                        className={`d-flex flex-column ${isMine ? "align-items-end" : "align-items-start"}`}
                      >
                        <div
                          className="px-3 py-2 small"
                          style={{
                            maxWidth: "82%",
                            borderRadius: "12px",
                            background: isMine
                              ? "linear-gradient(135deg, #6366f1 0%, #818cf8 100%)"
                              : "#1e2036",
                            color: isMine ? "#ffffff" : "#e2e8f0",
                            borderBottomRightRadius: isMine ? "3px" : "12px",
                            borderBottomLeftRadius: isMine ? "12px" : "3px",
                          }}
                        >
                          <div style={{ whiteSpace: "pre-wrap" }}>{msg.message}</div>
                        </div>
                        <small style={{ fontSize: "0.68rem", color: "#64748b", marginTop: "2px" }}>
                          {formatTime(msg.createdAt)}
                        </small>
                      </div>
                    );
                  })
                )}
                <div ref={chatEndRef} />
              </div>

              {/* Input Footer */}
              <form
                onSubmit={handleSend}
                className="p-2"
                style={{
                  backgroundColor: "#0f1020",
                  borderTop: "1px solid rgba(165, 180, 252, 0.15)",
                }}
              >
                {activeTab === "exhibitor" && (
                  <div className="form-check mb-1 ms-1">
                    <input
                      id="sendEmailCheck"
                      type="checkbox"
                      className="form-check-input"
                      checked={sendEmail}
                      onChange={(e) => setSendEmail(e.target.checked)}
                    />
                    <label
                      htmlFor="sendEmailCheck"
                      className="form-check-label"
                      style={{ fontSize: "0.72rem", color: "#94a3b8" }}
                    >
                      Also notify exhibitor via email
                    </label>
                  </div>
                )}
                <div className="d-flex gap-2">
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    style={{
                      backgroundColor: "#14162b",
                      color: "#f8fafc",
                      borderColor: "rgba(165, 180, 252, 0.25)",
                      borderRadius: "8px",
                    }}
                    placeholder={
                      activeTab === "admin"
                        ? "Write a message to Admin..."
                        : "Write a message to Exhibitor..."
                    }
                    value={messageText}
                    onChange={(e) => setMessageText(e.target.value)}
                  />
                  <button
                    type="submit"
                    disabled={sending || !messageText.trim()}
                    className="btn btn-sm px-3"
                    style={{
                      background: "linear-gradient(135deg, #818cf8 0%, #a5b4fc 100%)",
                      color: "#0b0d17",
                      borderRadius: "8px",
                      border: "none",
                      fontWeight: 600,
                    }}
                  >
                    <Send size={14} />
                  </button>
                </div>
              </form>
            </>
          )}
        </div>
      )}

      {/* Floating Toggle Button */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="position-fixed d-flex align-items-center justify-content-center shadow-lg"
        style={{
          bottom: "24px",
          right: "24px",
          width: "56px",
          height: "56px",
          borderRadius: "50%",
          background: "linear-gradient(135deg, #6366f1 0%, #a5b4fc 100%)",
          color: "#0b0d17",
          border: "2px solid rgba(255, 255, 255, 0.2)",
          boxShadow: "0 0 24px rgba(165, 180, 252, 0.45)",
          zIndex: 1050,
          cursor: "pointer",
        }}
        title="Message Admin or Exhibitor"
      >
        {open ? <X size={24} /> : <MessageSquare size={24} />}
      </button>
    </>
  );
}