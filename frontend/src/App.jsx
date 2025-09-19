import { useState, useEffect } from "react";
import { io } from "socket.io-client";
import "./App.css";

function getDayLabel(dateStr) {
  const date = new Date(dateStr);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  if (
    date.getDate() === today.getDate() &&
    date.getMonth() === today.getMonth() &&
    date.getFullYear() === today.getFullYear()
  ) {
    return "Today";
  } else if (
    date.getDate() === yesterday.getDate() &&
    date.getMonth() === yesterday.getMonth() &&
    date.getFullYear() === yesterday.getFullYear()
  ) {
    return "Yesterday";
  } else {
    return date.toLocaleDateString(undefined, { weekday: "long" });
  }
}

function App() {
  const [socket, setSocket] = useState(null);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([]);

  // Get the date label for the latest message
  const latestDate =
    messages.length > 0
      ? messages[messages.length - 1].date
      : new Date().toLocaleDateString();
  const dayLabel = getDayLabel(latestDate);

  const handleSend = () => {
    if (input.trim()) {
      const now = new Date();
      const time = now.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });
      const date = now.toLocaleDateString();
      setMessages((prev) => [
        ...prev,
        { text: input, type: "user", time, date },
      ]);
      socket.emit("ai-message", input);
      setInput("");
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  useEffect(() => {
    const socketInstance = io("http://localhost:3000");
    setSocket(socketInstance);

    socketInstance.on("ai-message-response", (data) => {
      const now = new Date();
      const time = now.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });
      const date = now.toLocaleDateString();

      setMessages((prevMessages) => [
        ...prevMessages,
        { text: data, type: "bot", time, date },
      ]);
    });

    // 🔑 Cleanup on unmount
    return () => {
      socketInstance.disconnect();
    };
  }, []);

  return (
    <div className="chat-container">
      <div className="chat-header">
        <h2>Chat Box</h2>
      </div>
      <div className="chat-messages">
        <div className="chat-date-label">{dayLabel}</div>
        {messages.map((message, idx) => (
          <div key={idx} className={`message ${message.type}`}>
            <div className="message-text">{message.text}</div>
            <div className="message-meta">
              <span>{message.time}</span>
            </div>
          </div>
        ))}
      </div>
      <div className="chat-input">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Type your message..."
        />
        <button onClick={handleSend}>Send</button>
      </div>
    </div>
  );
}

export default App;
