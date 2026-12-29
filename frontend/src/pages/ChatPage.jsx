import { useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import Button from "../components/Button.jsx";
import StatusMessage from "../components/StatusMessage.jsx";

const API_URL =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV ? "http://localhost:7777" : window.location.origin);

export default function ChatPage({ targetUserId }) {
  const [chat, setChat] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [socketError, setSocketError] = useState("");
  const bottomRef = useRef(null);
  const socketRef = useRef(null);
  useEffect(() => {
    let active = true;
    Promise.all([
      fetch(`${API_URL}/chat/${targetUserId}`, { credentials: "include" }).then(
        async (response) => {
          const result = await response.json();
          if (!response.ok)
            throw new Error(result.message || "Could not load chat.");
          return result.data;
        },
      ),
      fetch(`${API_URL}/profile/view`, { credentials: "include" }).then(
        async (response) => {
          const result = await response.json();
          if (!response.ok)
            throw new Error(result.message || "Could not load profile.");
          return result.data;
        },
      ),
    ])
      .then(([chatData, userData]) => {
        if (active) {
          setChat(chatData);
          setCurrentUser(userData);
        }
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [targetUserId]);

  useEffect(() => {
    if (!chat || !currentUser) return undefined;
    const socket = io(API_URL, { withCredentials: true });
    socketRef.current = socket;
    const receiveMessage = (message) =>
      setChat((current) => ({
        ...current,
        messages: [
          ...current.messages,
          {
            ...message,
            senderId: {
              _id: message.senderId,
              firstName: message.firstName,
              lastName: message.lastName,
            },
          },
        ],
      }));
    socket.on("connect", () => socket.emit("joinChat", { targetUserId }));
    socket.on("messageReceived", receiveMessage);
    socket.on("connect_error", () =>
      setSocketError("Chat connection failed. Please log in again and retry."),
    );
    return () => {
      socket.off("connect");
      socket.off("messageReceived", receiveMessage);
      socket.off("connect_error");
      socket.disconnect();
      socketRef.current = null;
    };
  }, [chat?._id, currentUser?._id, targetUserId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [chat?.messages?.length]);

  const send = async (event) => {
    event.preventDefault();
    const cleanText = text.trim();
    if (!cleanText) return;
    const socket = socketRef.current;
    if (socket?.connected) {
      socket.emit("sendMessage", { targetUserId, text: cleanText });
      setText("");
      return;
    }
  };

  if (loading)
    return (
      <section className="content-wrap">
        <StatusMessage>Loading conversation…</StatusMessage>
      </section>
    );
  if (error)
    return (
      <section className="content-wrap">
        <StatusMessage tone="error">{error}</StatusMessage>
      </section>
    );
  const otherUser = chat?.participants?.find(
    (participant) => participant._id !== currentUser?._id,
  );
  return (
    <section className="content-wrap chat-wrap">
      <a className="back-link" href="/connections">
        ← Back to connections
      </a>
      <div className="chat-panel">
        <header className="chat-header">
          <div className="avatar avatar-small">
            {otherUser?.firstName?.[0] || "D"}
          </div>
          <div>
            <p className="eyebrow">Conversation</p>
            <h1>
              {otherUser
                ? `${otherUser.firstName} ${otherUser.lastName}`
                : "Developer"}
            </h1>
          </div>
        </header>
        <div className="chat-messages">
          {chat.messages?.length ? (
            chat.messages.map((message, index) => {
              const mine =
                (message.senderId?._id || message.senderId) ===
                currentUser?._id;
              return (
                <div
                  className={mine ? "message-row message-mine" : "message-row"}
                  key={message._id || `${message.createdAt}-${index}`}
                >
                  <div className="message-bubble">{message.text}</div>
                </div>
              );
            })
          ) : (
            <div className="chat-empty">
              Say hello and start the conversation.
            </div>
          )}
          <div ref={bottomRef}></div>
        </div>
        {socketError && (
          <StatusMessage tone="error">{socketError}</StatusMessage>
        )}
        <form className="chat-compose" onSubmit={send}>
          <input
            aria-label="Message"
            placeholder="Write a message…"
            value={text}
            onChange={(event) => setText(event.target.value)}
          />
          <Button type="submit" disabled={!text.trim()}>
            Send
          </Button>
        </form>
      </div>
    </section>
  );
}

