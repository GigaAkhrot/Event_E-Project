import React, { useState, useEffect, useRef } from "react";
import {
  MessageSquare,
  Users,
  ShieldCheck,
  Send,
  Search,
  Building2,
  UserCheck,
  Loader2,
} from "lucide-react";

// Apne project ke mutabiq base URL set karein
const API_BASE = "http://localhost:5000/api/messages";

export default function ExhibitorMessages({ expoId, token, currentUserId }) {
  const [activeTab, setActiveTab] = useState("attendee"); // "attendee" | "neighbour" | "admin"
  const [inbox, setInbox] = useState([]);
  const [neighboursList, setNeighboursList] = useState([]);
  const [selectedChat, setSelectedChat] = useState(null); // { userId, name, subtitle, chatType, boothId }
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [loadingList, setLoadingList] = useState(false);
  const [loadingChat, setLoadingChat] = useState(false);
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef(null);

  const authHeaders = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };

  // Auto-scroll to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Tab change par list load karein
  useEffect(() => {
    if (!expoId || !token) return;
    setSelectedChat(null);
    setMessages([]);
    setSearchTerm("");

    if (activeTab === "admin") {
      setSelectedChat({
        userId: "admin",
        name: "EventSphere Admin",
        subtitle: "Expo Organizer Support",
        chatType: "admin",
      });
      fetchAdminMessages();
    } else if (activeTab === "attendee") {
      fetchInbox("attendee");
    } else if (activeTab === "neighbour") {
      fetchInbox("neighbour");
      fetchNeighbours();
    }
  }, [activeTab, expoId]);

  const fetchInbox = async (type) => {
    setLoadingList(true);
    try {
      const res = await fetch(`${API_BASE}/inbox/${expoId}?chatType=${type}`, {
        headers: authHeaders,
      });
      const data = await res.json();
      setInbox(data.conversations || []);
    } catch (err) {
      console.error("Inbox error:", err);
    } finally {
      setLoadingList(false);
    }
  };

  const fetchNeighbours = async () => {
    try {
      const res = await fetch(`${API_BASE}/neighbours/${expoId}`, {
        headers: authHeaders,
      });
      const data = await res.json();
      setNeighboursList(data.neighbours || []);
    } catch (err) {
      console.error("Neighbours error:", err);
    }
  };

  const fetchAdminMessages = async () => {
    setLoadingChat(true);
    try {
      const res = await fetch(`${API_BASE}/admin/${expoId}`, {
        headers: authHeaders,
      });
      const data = await res.json();
      setMessages(data.messages || []);
    } catch (err) {
      console.error("Admin chat error:", err);
    } finally {
      setLoadingChat(false);
    }
  };

  const fetchPeerMessages = async (type, peerUserId) => {
    setLoadingChat(true);
    try {
      const res = await fetch(`${API_BASE}/${type}/${expoId}/${peerUserId}`, {
        headers: authHeaders,
      });
      const data = await res.json();
      setMessages(data.messages || []);
    } catch (err) {
      console.error("Peer chat error:", err);
    } finally {
      setLoadingChat(false);
    }
  };

  const handleSelectConversation = (item) => {
    setSelectedChat(item);
    if (item.chatType === "admin") {
      fetchAdminMessages();
    } else {
      fetchPeerMessages(item.chatType, item.userId);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedChat || sending) return;

    setSending(true);
    try {
      let url = "";
      let body = { message: newMessage.trim() };

      if (selectedChat.chatType === "admin") {
        url = `${API_BASE}/admin/${expoId}`;
      } else if (selectedChat.chatType === "neighbour") {
        url = `${API_BASE}/neighbour/${expoId}/${selectedChat.userId}`;
        if (selectedChat.boothId) body.receiverBoothId = selectedChat.boothId;
      } else if (selectedChat.chatType === "attendee") {
        url = `${API_BASE}/attendee/${expoId}/${selectedChat.userId}`;
      }

      const res = await fetch(url, {
        method: "POST",
        headers: authHeaders,
        body: JSON.stringify(body),
      });

      const data = await res.json();
      if (res.ok && data.data) {
        setMessages((prev) => [...prev, data.data]);
        setNewMessage("");
        if (selectedChat.chatType !== "admin") {
          fetchInbox(selectedChat.chatType);
        }
      }
    } catch (err) {
      console.error("Send message error:", err);
    } finally {
      setSending(false);
    }
  };

  // Neighbour tab mein inbox + baaki saare neighbours ko merge karke dikhayein
  const getDisplayList = () => {
    let list = [];
    if (activeTab === "attendee") {
      list = inbox.map((conv) => ({
        userId: conv.user._id,
        name: conv.user.name || "Attendee",
        subtitle: conv.lastMessage,
        meta: conv.subject || conv.user.email,
        chatType: "attendee",
        time: conv.lastMessageAt,
      }));
    } else if (activeTab === "neighbour") {
      const inboxIds = new Set(inbox.map((c) => c.user?._id));
      const fromInbox = inbox.map((conv) => ({
        userId: conv.user._id,
        name: conv.user.name || "Exhibitor",
        subtitle: conv.lastMessage,
        meta: conv.user.email,
        chatType: "neighbour",
        time: conv.lastMessageAt,
      }));
      const fromAll = neighboursList
        .filter((n) => n.exhibitor && !inboxIds.has(n.exhibitor._id))
        .map((n) => ({
          userId: n.exhibitor._id,
          name: n.exhibitor.companyName || n.exhibitor.name || "Neighbour",
          subtitle: `Booth ${n.boothNumber || "-"} ${n.zone ? `• ${n.zone}` : ""}`,
          meta: n.exhibitor.email,
          boothId: n.boothId,
          chatType: "neighbour",
          time: null,
        }));
      list = [...fromInbox, ...fromAll];
    }

    if (!searchTerm.trim()) return list;
    return list.filter(
      (i) =>
        i.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (i.meta || "").toLowerCase().includes(searchTerm.toLowerCase())
    );
  };

  const displayList = getDisplayList();

  return (
    <div className="min-h-screen bg-[#0d0a16] text-white p-6 md:p-8 font-sans">
      {/* Header matching EventSphere "My Bookings" style */}
      <div className="mb-6">
        <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#e5a96b] mb-1">
          Communications
        </p>
        <h1 className="text-3xl font-bold tracking-tight text-white">
          Messages
        </h1>
        <p className="text-sm text-[#9ca3af] mt-1">
          Chat with attendees, neighbouring booths, and the EventSphere admin team.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 mb-5">
        <button
          onClick={() => setActiveTab("attendee")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all border ${
            activeTab === "attendee"
              ? "bg-[#7c5cf6]/20 border-[#7c5cf6]/60 text-white shadow-[0_0_20px_rgba(124,92,246,0.18)]"
              : "bg-[#151122] border-white/5 text-[#9ca3af] hover:text-white hover:border-white/15"
          }`}
        >
          <UserCheck className="w-4 h-4" />
          Attendees
        </button>

        <button
          onClick={() => setActiveTab("neighbour")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all border ${
            activeTab === "neighbour"
              ? "bg-[#7c5cf6]/20 border-[#7c5cf6]/60 text-white shadow-[0_0_20px_rgba(124,92,246,0.18)]"
              : "bg-[#151122] border-white/5 text-[#9ca3af] hover:text-white hover:border-white/15"
          }`}
        >
          <Users className="w-4 h-4" />
          Neighbours
        </button>

        <button
          onClick={() => setActiveTab("admin")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all border ${
            activeTab === "admin"
              ? "bg-[#7c5cf6]/20 border-[#7c5cf6]/60 text-white shadow-[0_0_20px_rgba(124,92,246,0.18)]"
              : "bg-[#151122] border-white/5 text-[#9ca3af] hover:text-white hover:border-white/15"
          }`}
        >
          <ShieldCheck className="w-4 h-4" />
          Admin Support
        </button>
      </div>

      {/* Main Split Card */}
      <div className="bg-[#151122] border border-white/10 rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 h-[600px]">
        {/* Left Sidebar: Conversation List (Admin tab mein hide ya info card) */}
        {activeTab !== "admin" && (
          <div className="lg:col-span-4 border-r border-white/10 flex flex-col bg-[#120e1e]">
            <div className="p-4 border-b border-white/10">
              <div className="relative">
                <Search className="w-4 h-4 text-[#9ca3af] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder={`Search ${activeTab}s...`}
                  className="w-full bg-[#0d0a16] border border-white/10 rounded-xl pl-9 pr-3 py-2 text-sm text-white placeholder-[#6b7280] focus:outline-none focus:border-[#7c5cf6]"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-2 space-y-1">
              {loadingList ? (
                <div className="flex items-center justify-center h-40 text-[#9ca3af] text-sm gap-2">
                  <Loader2 className="w-4 h-4 animate-spin text-[#7c5cf6]" />
                  Loading...
                </div>
              ) : displayList.length === 0 ? (
                <div className="text-center py-12 px-4">
                  <div className="w-12 h-12 rounded-xl bg-[#221b38] flex items-center justify-center mx-auto mb-3">
                    <MessageSquare className="w-5 h-5 text-[#a78bfa]" />
                  </div>
                  <p className="text-sm font-medium text-white">No conversations yet</p>
                  <p className="text-xs text-[#9ca3af] mt-1">
                    {activeTab === "attendee"
                      ? "Attendee inquiries will appear here."
                      : "No neighbouring booths found in this expo."}
                  </p>
                </div>
              ) : (
                displayList.map((item) => {
                  const isActive = selectedChat?.userId === item.userId;
                  return (
                    <button
                      key={`${item.chatType}_${item.userId}`}
                      onClick={() => handleSelectConversation(item)}
                      className={`w-full text-left p-3 rounded-xl transition-all border ${
                        isActive
                          ? "bg-[#7c5cf6]/20 border-[#7c5cf6]/50"
                          : "bg-transparent border-transparent hover:bg-white/5"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-sm text-white truncate">
                          {item.name}
                        </span>
                        {item.time && (
                          <span className="text-[11px] text-[#9ca3af] shrink-0">
                            {new Date(item.time).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#9ca3af] truncate mt-1">
                        {item.subtitle}
                      </p>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* Right Panel: Chat Window */}
        <div
          className={`${
            activeTab === "admin" ? "lg:col-span-12" : "lg:col-span-8"
          } flex flex-col h-full`}
        >
          {!selectedChat ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
              <div className="w-16 h-16 rounded-2xl bg-[#221b38] flex items-center justify-center mb-4">
                <MessageSquare className="w-7 h-7 text-[#a78bfa]" />
              </div>
              <h3 className="text-lg font-semibold text-white">
                Select a conversation
              </h3>
              <p className="text-sm text-[#9ca3af] mt-1 max-w-sm">
                Choose an {activeTab} from the left panel to view message history and send a reply.
              </p>
            </div>
          ) : (
            <>
              {/* Chat Header */}
              <div className="px-5 py-4 border-b border-white/10 bg-[#181327] flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#7c5cf6]/25 border border-[#7c5cf6]/40 flex items-center justify-center">
                  {selectedChat.chatType === "admin" ? (
                    <ShieldCheck className="w-5 h-5 text-[#c4b5fd]" />
                  ) : (
                    <Building2 className="w-5 h-5 text-[#c4b5fd]" />
                  )}
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-white">
                    {selectedChat.name}
                  </h2>
                  <p className="text-xs text-[#9ca3af]">
                    {selectedChat.meta || selectedChat.subtitle}
                  </p>
                </div>
              </div>

              {/* Chat History */}
              <div className="flex-1 overflow-y-auto p-5 space-y-3">
                {loadingChat ? (
                  <div className="flex items-center justify-center h-full text-[#9ca3af] text-sm gap-2">
                    <Loader2 className="w-4 h-4 animate-spin text-[#7c5cf6]" />
                    Loading messages...
                  </div>
                ) : messages.length === 0 ? (
                  <div className="flex items-center justify-center h-full text-[#9ca3af] text-sm">
                    No messages yet. Start the conversation below!
                  </div>
                ) : (
                  messages.map((msg) => {
                    const isMe =
                      msg.senderId === currentUserId ||
                      msg.senderRole === "exhibitor";
                    return (
                      <div
                        key={msg._id}
                        className={`flex ${isMe ? "justify-end" : "justify-start"}`}
                      >
                        <div
                          className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm ${
                            isMe
                              ? "bg-[#7c5cf6] text-white rounded-br-sm"
                              : "bg-[#221b38] text-[#e5e7eb] border border-white/10 rounded-bl-sm"
                          }`}
                        >
                          {msg.subject && (
                            <p className="text-[11px] font-semibold uppercase tracking-wider opacity-80 mb-1">
                              {msg.subject}
                            </p>
                          )}
                          <p className="whitespace-pre-wrap leading-relaxed">
                            {msg.message}
                          </p>
                          <p
                            className={`text-[10px] mt-1.5 text-right ${
                              isMe ? "text-white/70" : "text-[#9ca3af]"
                            }`}
                          >
                            {msg.createdAt
                              ? new Date(msg.createdAt).toLocaleTimeString([], {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })
                              : ""}
                          </p>
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Reply Input */}
              <form
                onSubmit={handleSendMessage}
                className="p-4 border-t border-white/10 bg-[#120e1e] flex items-center gap-3"
              >
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Write your reply..."
                  className="flex-1 bg-[#0d0a16] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-[#6b7280] focus:outline-none focus:border-[#7c5cf6]"
                />
                <button
                  type="submit"
                  disabled={!newMessage.trim() || sending}
                  className="bg-[#7c5cf6] hover:bg-[#6d4ce6] disabled:opacity-50 text-white px-5 py-2.5 rounded-xl text-sm font-medium flex items-center gap-2 transition-colors cursor-pointer"
                >
                  {sending ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                  Send
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}