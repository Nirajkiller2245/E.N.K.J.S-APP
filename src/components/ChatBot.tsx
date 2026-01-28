
import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Sparkles } from 'lucide-react';

interface Message {
    id: string;
    text: string;
    sender: 'user' | 'bot';
    timestamp: Date;
}

const ChatBot: React.FC = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<Message[]>([
        {
            id: '1',
            text: 'Namaste! I am the E.N.K.J.S AI Assistant. How can I help you today?',
            sender: 'bot',
            timestamp: new Date(),
        },
    ]);
    const [inputValue, setInputValue] = useState('');
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isOpen]);

    const [isTyping, setIsTyping] = useState(false);

    const handleSend = async () => {
        if (!inputValue.trim() || isTyping) return;

        const userMsg: Message = {
            id: Date.now().toString(),
            text: inputValue,
            sender: 'user',
            timestamp: new Date(),
        };

        setMessages((prev) => [...prev, userMsg]);
        setInputValue('');

        setIsTyping(true);

        // Get AI response
        try {
            const responseText = await getBotResponse(userMsg.text);

            const botMsg: Message = {
                id: (Date.now() + 1).toString(),
                text: responseText,
                sender: 'bot',
                timestamp: new Date(),
            };
            setMessages((prev) => [...prev, botMsg]);
        } catch (err) {
            console.error(err);
            const errorMsg: Message = {
                id: (Date.now() + 1).toString(),
                text: "Sorry, I encountered an error. Please try again.",
                sender: 'bot',
                timestamp: new Date(),
            };
            setMessages((prev) => [...prev, errorMsg]);
        } finally {
            setIsTyping(false);
        }
    };

    const GEMINI_API_KEY = 'AIzaSyBA2hdUrrXti_xUYFPD-evWPTeYl-FBswY';

    const getBotResponse = async (input: string): Promise<string> => {
        try {
            // Fetch latest data for context
            // Fetch latest data & Minify for Token Efficiency
            const registrations = JSON.parse(localStorage.getItem('enkjs_registrations') || '[]');

            // Take last 50 recs to avoid context overflow if list is huge, or all if small
            // Minify keys: n=name, p=phone, r=role, f=fee, v=verified
            const dataContext = JSON.stringify(registrations.slice(0, 100).map((r: any) => ({
                n: r.fullName,
                p: r.phoneNumber.slice(-4), // Privacy + space
                r: r.role === 'adhyaksh' ? 'Leader' : 'Mem',
                f: r.restorationFees === 'done' ? 'Paid' : 'Due',
                v: r.isEmailVerified ? 'Y' : 'N'
            })));

            const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_API_KEY}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    contents: [{
                        parts: [{
                            text: `System: concise AI for E.N.K.J.S.
                            
                            DB Keys: n=Name, p=PhoneLast4, r=Role, f=FeeStatus, v=EmailVerified_Y/N
                            DB: ${dataContext}

                            Context: Fee=100(Leader)/50(Mem). Docs=Adhaar+Shapath.
                            
                            Task: Answer user question based on DB.
                            User: ${input}`
                        }]
                    }]
                })
            });

            const data = await response.json();
            if (data.error) {
                console.error('Gemini API Error:', data.error);
                return `Connection Error: ${data.error.message || 'Unknown API Error'}. Please check your API Key.`;
            }
            return data.candidates?.[0]?.content?.parts?.[0]?.text || "I didn't understand that.";
        } catch (error) {
            console.error('Chat Error:', error);
            return "Connection error. Please check your internet.";
        }
    };

    return (
        <>
            <button
                onClick={() => setIsOpen(!isOpen)}
                style={{
                    position: 'fixed',
                    bottom: '30px',
                    right: '30px',
                    width: '64px',
                    height: '64px',
                    borderRadius: '50%',
                    backgroundColor: 'var(--primary)',
                    color: 'white',
                    border: '3px solid black',
                    boxShadow: '4px 4px 0px black',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 9999, // Super high z-index
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                }}
                onMouseOver={(e) => {
                    e.currentTarget.style.transform = 'translate(-2px, -2px)';
                    e.currentTarget.style.boxShadow = '6px 6px 0px black';
                }}
                onMouseOut={(e) => {
                    e.currentTarget.style.transform = 'translate(0, 0)';
                    e.currentTarget.style.boxShadow = '4px 4px 0px black';
                }}
            >
                {isOpen ? <X size={28} /> : <MessageCircle size={28} />}
            </button>

            {isOpen && (
                <div
                    style={{
                        position: 'fixed',
                        bottom: '110px',
                        right: '30px',
                        width: '350px',
                        maxWidth: 'calc(100vw - 60px)',
                        height: '500px',
                        maxHeight: 'calc(100vh - 150px)',
                        backgroundColor: 'var(--surface)',
                        borderRadius: 'var(--radius)',
                        boxShadow: '8px 8px 0px black',
                        border: '3px solid black',
                        display: 'flex',
                        flexDirection: 'column',
                        zIndex: 9999,
                        overflow: 'hidden',
                        animation: 'slideUp 0.3s ease-out'
                    }}
                >
                    {/* Header */}
                    <div
                        style={{
                            padding: '1rem',
                            backgroundColor: 'black',
                            color: 'white',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            borderBottom: '3px solid black'
                        }}
                    >
                        <Sparkles size={20} fill="white" />
                        <h3 style={{ margin: 0, fontSize: '1.2rem', color: 'white', textTransform: 'uppercase' }}>Assistant</h3>
                    </div>

                    {/* Messages */}
                    <div
                        style={{
                            flex: 1,
                            padding: '1rem',
                            overflowY: 'auto',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '1rem',
                            backgroundColor: '#f5f5f5',
                        }}
                    >
                        {messages.map((msg) => (
                            <div
                                key={msg.id}
                                style={{
                                    alignSelf: msg.sender === 'user' ? 'flex-end' : 'flex-start',
                                    maxWidth: '85%',
                                    padding: '1rem',
                                    borderRadius: '12px',
                                    borderBottomRightRadius: msg.sender === 'user' ? '4px' : '12px',
                                    borderBottomLeftRadius: msg.sender === 'bot' ? '4px' : '12px',
                                    backgroundColor: msg.sender === 'user' ? 'black' : 'white',
                                    color: msg.sender === 'user' ? 'white' : 'black',
                                    border: '2px solid black',
                                    boxShadow: '3px 3px 0px black',
                                    fontSize: '0.95rem',
                                    fontWeight: 500
                                }}
                            >
                                {msg.text}
                            </div>
                        ))}
                        {isTyping && (
                            <div style={{ alignSelf: 'flex-start', marginLeft: '1rem', padding: '0.5rem', fontSize: '0.8rem', fontStyle: 'italic', color: '#666' }}>
                                Thinking...
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Input */}
                    <div
                        style={{
                            padding: '1rem',
                            backgroundColor: 'white',
                            borderTop: '3px solid black',
                            display: 'flex',
                            gap: '0.5rem',
                        }}
                    >
                        <input
                            type="text"
                            placeholder="TYPE HERE..."
                            value={inputValue}
                            onChange={(e) => setInputValue(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                            style={{
                                flex: 1,
                                padding: '0.75rem',
                                borderRadius: '8px',
                                border: '2px solid black',
                                backgroundColor: 'white',
                                outline: 'none',
                                boxShadow: '2px 2px 0px black',
                                fontWeight: 600
                            }}
                        />
                        <button
                            onClick={handleSend}
                            style={{
                                width: '45px',
                                height: '45px',
                                borderRadius: '8px',
                                backgroundColor: 'black',
                                color: 'white',
                                border: '2px solid black',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                cursor: 'pointer',
                                boxShadow: '2px 2px 0px rgba(0,0,0,0.3)',
                            }}
                        >
                            <Send size={20} />
                        </button>
                    </div>
                </div>
            )}
        </>
    );
};

export default ChatBot;
