import React, { useState, useRef, useEffect } from 'react';
import aiService from '../../services/aiService';

export default function AIChat() {
  const [messages, setMessages] = useState([
    {
      id: 'msg-1',
      sender: 'assistant',
      text: "Hello Marcus! I'm your EcoShare-AI Logistics & Food Safety Assistant. How can I assist your team today? I can help with cold-chain protocols, multi-stop pickup routing, or ingredient safety guidelines.",
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState([
    'Optimal storage temperature for prepared meals?',
    'Fastest route for multiple pickups today?',
    'How to verify packaging seal integrity?',
    'Good Samaritan liability protections',
  ]);

  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (userText) => {
    const textToSend = userText || input;
    if (!textToSend.trim() || loading) return;

    const userMessage = { id: `msg-${Date.now()}`, sender: 'user', text: textToSend };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const response = await aiService.askAssistant(textToSend, messages);
      const assistantMessage = {
        id: `msg-${Date.now() + 1}`,
        sender: 'assistant',
        text: response.reply,
      };
      setMessages((prev) => [...prev, assistantMessage]);
      if (response.suggestions?.length) {
        setSuggestions(response.suggestions);
      }
    } catch (err) {
      console.error(err);
      setMessages((prev) => [
        ...prev,
        {
          id: `msg-${Date.now() + 1}`,
          sender: 'assistant',
          text: 'Apologies, I encountered a connection issue. Please try your request again.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container" style={{ maxWidth: '860px', margin: '0 auto' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">AI Logistics & Safety Assistant</h1>
          <p className="page-subtitle">
            Get instant guidance on temperature safety, route dispatch, allergen handling, and Good Samaritan compliance.
          </p>
        </div>
      </div>

      <div className="chat-window card" style={{ padding: 0 }}>
        {/* Messages Feed */}
        <div className="chat-messages">
          {messages.map((msg) => (
            <div key={msg.id} className={`chat-bubble ${msg.sender}`}>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, marginBottom: '0.25rem', opacity: 0.8 }}>
                {msg.sender === 'assistant' ? '🤖 EcoShare Assistant' : '👤 You'}
              </div>
              <div>{msg.text}</div>
            </div>
          ))}

          {loading && (
            <div className="chat-bubble assistant">
              <span style={{ fontStyle: 'italic', color: 'var(--text-muted)' }}>
                EcoShare AI is reasoning...
              </span>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Suggested Prompts */}
        <div className="chat-suggestions">
          <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', alignSelf: 'center' }}>
            Suggested:
          </span>
          {suggestions.map((s, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleSend(s)}
              className="suggestion-chip"
            >
              {s}
            </button>
          ))}
        </div>

        {/* Input Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="chat-input-bar"
        >
          <input
            type="text"
            placeholder="Ask about storage temperatures, route sequences, or food regulations..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={loading}
            className="form-control"
          />
          <button type="submit" disabled={loading || !input.trim()} className="btn btn-primary">
            Send
          </button>
        </form>
      </div>
    </div>
  );
}
