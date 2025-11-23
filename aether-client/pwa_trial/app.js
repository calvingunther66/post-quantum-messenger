const { useState, useEffect } = React;

function App() {
    // State
    const [activeTab, setActiveTab] = useState('chats'); // 'chats' or 'contacts'
    const [contacts, setContacts] = useState([
        { id: 'alice', name: 'Alice', status: 'Online', avatar: 'A' },
        { id: 'bob', name: 'Bob', status: 'Offline', avatar: 'B' }
    ]);
    const [chats, setChats] = useState([
        {
            id: 'chat1',
            contactId: 'alice',
            messages: [
                { id: 1, text: "Welcome to Aether. Your connection is post-quantum secure.", sender: "system" },
                { id: 2, text: "Hey, did you verify the SAS code?", sender: "received" }
            ]
        }
    ]);
    const [activeChatId, setActiveChatId] = useState('chat1');
    const [inputValue, setInputValue] = useState("");
    const [showAddContactModal, setShowAddContactModal] = useState(false);
    const [newContactId, setNewContactId] = useState("");
    const [isInCall, setIsInCall] = useState(false);
    const [isMuted, setIsMuted] = useState(false);

    // Auth State
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [authMode, setAuthMode] = useState('login'); // 'login' or 'signup'
    const [seedInput, setSeedInput] = useState("");
    const [generatedSeed, setGeneratedSeed] = useState("");

    // Derived State
    const activeChat = chats.find(c => c.id === activeChatId);
    const activeContact = activeChat ? contacts.find(c => c.id === activeChat.contactId) : null;

    // Handlers
    const handleLogin = () => {
        if (seedInput.trim().split(" ").length >= 12) {
            setIsAuthenticated(true);
            setSeedInput("");
        } else {
            alert("Please enter a valid 12-word seed phrase.");
        }
    };

    const handleGenerateSeed = () => {
        // Mock seed generation
        const mockSeed = "witch collapse practice feed shame open despair creek road again ice least";
        setGeneratedSeed(mockSeed);
    };

    const handleSignupComplete = () => {
        setIsAuthenticated(true);
        setGeneratedSeed("");
        setAuthMode('login');
    };

    const handleSignOut = () => {
        setIsAuthenticated(false);
        setActiveChatId(null);
    };

    const handleSend = () => {
        if (!inputValue.trim() || !activeChatId) return;

        const updatedChats = chats.map(chat => {
            if (chat.id === activeChatId) {
                return {
                    ...chat,
                    messages: [...chat.messages, { id: Date.now(), text: inputValue, sender: "sent" }]
                };
            }
            return chat;
        });

        setChats(updatedChats);
        setInputValue("");
    };

    const handleStartCall = () => {
        setIsInCall(true);
        // In a real app, this would trigger WebRTC signaling
    };

    const handleEndCall = () => {
        setIsInCall(false);
    };

    const handleAddContact = () => {
        if (!newContactId.trim()) return;
        const newContact = {
            id: newContactId.toLowerCase(),
            name: newContactId,
            status: 'Online', // Simulating online status
            avatar: newContactId[0].toUpperCase()
        };
        setContacts([...contacts, newContact]);
        setNewContactId("");
        setShowAddContactModal(false);

        // Auto-start chat
        const newChatId = `chat-${Date.now()}`;
        setChats([...chats, { id: newChatId, contactId: newContact.id, messages: [] }]);
        setActiveChatId(newChatId);
    };

    if (!isAuthenticated) {
        return (
            <div className="auth-container">
                <div className="auth-box">
                    <div className="auth-title">Aether</div>
                    <div className="auth-subtitle">Post-Quantum Secure Messenger</div>

                    {authMode === 'login' ? (
                        <>
                            <textarea
                                className="seed-input"
                                placeholder="Enter your 12-word seed phrase..."
                                value={seedInput}
                                onChange={(e) => setSeedInput(e.target.value)}
                            />
                            <button className="btn-primary" onClick={handleLogin}>Unlock Identity</button>
                            <button className="btn-text" onClick={() => setAuthMode('signup')}>Create New Identity</button>
                        </>
                    ) : (
                        <>
                            <p style={{ marginBottom: 16, color: '#aaa' }}>Save these words securely. They are your only way to login.</p>
                            {generatedSeed ? (
                                <>
                                    <div className="generated-seed">{generatedSeed}</div>
                                    <button className="btn-primary" onClick={handleSignupComplete}>I Have Saved It</button>
                                </>
                            ) : (
                                <button className="btn-primary" onClick={handleGenerateSeed}>Generate New Seed</button>
                            )}
                            <button className="btn-text" onClick={() => { setAuthMode('login'); setGeneratedSeed(""); }}>Back to Login</button>
                        </>
                    )}
                </div>
            </div>
        );
    }

    return (
        <div className="app-container">
            {/* Sidebar */}
            <div className="glass-panel sidebar">
                <div className="header">
                    <span className="title">Aether</span>
                    <button className="icon-btn" onClick={handleSignOut} title="Sign Out" style={{ fontSize: 14 }}>🚪</button>
                </div>

                <div className="tabs">
                    <button
                        className={`btn-secondary ${activeTab === 'chats' ? 'active' : ''}`}
                        style={{ flex: 1, background: activeTab === 'chats' ? 'rgba(100, 255, 218, 0.1)' : 'transparent' }}
                        onClick={() => setActiveTab('chats')}
                    >
                        Chats
                    </button>
                    <button
                        className={`btn-secondary ${activeTab === 'contacts' ? 'active' : ''}`}
                        style={{ flex: 1, background: activeTab === 'contacts' ? 'rgba(100, 255, 218, 0.1)' : 'transparent' }}
                        onClick={() => setActiveTab('contacts')}
                    >
                        Contacts
                    </button>
                </div>

                <div className="contact-list">
                    {activeTab === 'chats' ? (
                        chats.map(chat => {
                            const contact = contacts.find(c => c.id === chat.contactId);
                            return (
                                <div
                                    key={chat.id}
                                    className={`contact-item ${activeChatId === chat.id ? 'active' : ''}`}
                                    onClick={() => setActiveChatId(chat.id)}
                                >
                                    <div className="avatar">{contact?.avatar}</div>
                                    <div className="info">
                                        <div className="name">{contact?.name}</div>
                                        <div className="status">Last message...</div>
                                    </div>
                                </div>
                            );
                        })
                    ) : (
                        contacts.map(contact => (
                            <div
                                key={contact.id}
                                className="contact-item"
                                onClick={() => {
                                    // Check if chat exists
                                    const existingChat = chats.find(c => c.contactId === contact.id);
                                    if (existingChat) {
                                        setActiveChatId(existingChat.id);
                                    } else {
                                        const newChatId = `chat-${Date.now()}`;
                                        setChats([...chats, { id: newChatId, contactId: contact.id, messages: [] }]);
                                        setActiveChatId(newChatId);
                                    }
                                    setActiveTab('chats');
                                }}
                            >
                                <div className="avatar">{contact.avatar}</div>
                                <div className="info">
                                    <div className="name">{contact.name}</div>
                                    <div className="status">{contact.status}</div>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                <div className="fab" onClick={() => setShowAddContactModal(true)}>+</div>

                {activeChat && (
                    <div className="sas-verification">
                        <div className="label">Safety Number</div>
                        <div className="sas-emojis">🦊 🌵 🚀 🎸</div>
                        <div className="sub-label">Verify with {activeContact?.name}</div>
                    </div>
                )}
            </div>

            {/* Main Content */}
            <div className="glass-panel main-content">
                {activeChat ? (
                    <>
                        <div className="header">
                            <span className="chat-title">{activeContact?.name}</span>
                            <div className="header-actions">
                                <button className="icon-btn" onClick={handleStartCall}>📞</button>
                                <button className="icon-btn" onClick={handleStartCall}>📹</button>
                            </div>
                        </div>

                        <div className="message-list">
                            {activeChat.messages.map((msg) => (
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
                    </>
                ) : (
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'rgba(255,255,255,0.3)' }}>
                        Select a chat to start messaging
                    </div>
                )}
            </div>

            {/* Call Overlay */}
            {isInCall && (
                <div className="call-overlay">
                    <div className="video-grid">
                        <div className="remote-video" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#555' }}>
                            {/* Placeholder for remote video */}
                            <div style={{ textAlign: 'center' }}>
                                <div className="avatar" style={{ width: 100, height: 100, fontSize: 48, margin: '0 auto 20px' }}>
                                    {activeContact?.avatar}
                                </div>
                                <h2>{activeContact?.name}</h2>
                                <p>Post-Quantum Encrypted Call</p>
                            </div>
                        </div>
                        <div className="local-video">
                            {/* Placeholder for local video */}
                        </div>
                    </div>
                    <div className="call-controls">
                        <button className="control-btn btn-mute" onClick={() => setIsMuted(!isMuted)}>
                            {isMuted ? '🔇' : '🎤'}
                        </button>
                        <button className="control-btn btn-end" onClick={handleEndCall}>
                            📞
                        </button>
                    </div>
                </div>
            )}

            {/* Add Contact Modal */}
            {showAddContactModal && (
                <div className="modal-overlay" onClick={(e) => { if (e.target.className === 'modal-overlay') setShowAddContactModal(false) }}>
                    <div className="modal">
                        <h2>Add Contact</h2>
                        <p>Enter the User ID (e.g., @username:aether.net)</p>
                        <input
                            type="text"
                            placeholder="@username"
                            value={newContactId}
                            onChange={(e) => setNewContactId(e.target.value)}
                            autoFocus
                        />
                        <div className="modal-actions">
                            <button className="btn-secondary" onClick={() => setShowAddContactModal(false)}>Cancel</button>
                            <button onClick={handleAddContact}>Add</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
