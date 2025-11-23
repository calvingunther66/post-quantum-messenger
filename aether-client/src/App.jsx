import React, { useState } from 'react';

function App() {
    const [messages, setMessages] = useState([
        { id: 1, text: "Welcome to Aether. Your connection is post-quantum secure.", sender: "system" },
        { id: 2, text: "Hey, did you verify the SAS code?", sender: "received" }
    ]);
    const [inputValue, setInputValue] = useState("");

    const handleSend = () => {
        if (!inputValue.trim()) return;
        setMessages([...messages, { id: Date.now(), text: inputValue, sender: "sent" }]);
        setInputValue("");
    };

    return (
        <div className="app-container">
            <div className="glass-panel sidebar">
                <div className="header">
                    <span className="title">Aether</span>
                    <span className="status-badge">Connected</span>
                </div>

                <div className="contact-list">
                    <div className="contact-item active">
                        <div className="avatar">A</div>
                        <div className="info">
                            <div className="name">Alice</div>
                            <div className="status">Online</div>
                        </div>
                    </div>
                </div>

                <div className="sas-verification">
                    <div className="label">Safety Number</div>
                    <div className="sas-emojis">🦊 🌵 🚀 🎸</div>
                    <div className="sub-label">Verify with contact</div>
                </div>
            </div>

            <div className="glass-panel main-content">
                <div className="header">
                    <span className="chat-title">Alice</span>
                    <div className="actions">
                        {/* Icons would go here */}
                    </div>
                </div>

                <div className="message-list">
                    {messages.map((msg) => (
                        <div key={msg.id} className={`message ${msg.sender}`}>
                            {msg.text}
                        </div>
                    ))}
                </div>

                <div className="input-area">
                    <input
                        type="text"
                        placeholder="Type a secure message..."
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                    />
                    <button onClick={handleSend}>Send</button>
                </div>
            </div>
        </div>
    );
}

export default App;
