import React, { useState, useRef, useEffect } from "react";
import axios from "axios";
import "./ChatBot.css";

const ChatBot = ({ latexCode, onLatexUpdate }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 1,
      type: "bot",
      content: "Hi! I'm your LaTeX assistant. I can help you modify your document. Try asking me to add sections, format text, or make other changes!",
      timestamp: new Date()
    }
  ]);
  const [inputMessage, setInputMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  const handleSendMessage = async () => {
    if (!inputMessage.trim()) return;

    const userMessage = {
      id: Date.now(),
      type: "user",
      content: inputMessage,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage("");
    setIsLoading(true);

    try {
      const response = await axios.post("http://localhost:8000/chat", {
        latex: latexCode,
        query: inputMessage
      });

      const botMessage = {
        id: Date.now() + 1,
        type: "bot",
        content: response.data.response,
        timestamp: new Date(),
        latexCode: response.data.updatedLatex
      };

      setMessages(prev => [...prev, botMessage]);

      // If the bot returned updated LaTeX code, update the editor
      if (response.data.updatedLatex && response.data.updatedLatex !== latexCode) {
        onLatexUpdate(response.data.updatedLatex);
      }

    } catch (error) {
      console.error("Error sending message:", error);
      const errorMessage = {
        id: Date.now() + 1,
        type: "bot",
        content: "I'm sorry, I encountered an error while processing your request. Please try again.",
        timestamp: new Date(),
        isError: true
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const formatTime = (timestamp) => {
    return timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const applyLatexCode = (code) => {
    onLatexUpdate(code);
    const confirmMessage = {
      id: Date.now(),
      type: "bot",
      content: "✅ LaTeX code has been applied to your editor!",
      timestamp: new Date()
    };
    setMessages(prev => [...prev, confirmMessage]);
  };

  return (
    <>
      {/* Chat Button */}
      <div 
        className={`chat-button ${isOpen ? 'open' : ''}`}
        onClick={() => setIsOpen(!isOpen)}
        title="LaTeX Assistant"
      >
        {isOpen ? (
          <span className="close-icon">✕</span>
        ) : (
          <span className="chat-icon">💬</span>
        )}
      </div>

      {/* Chat Window */}
      {isOpen && (
        <div className="chat-window">
          <div className="chat-header">
            <div className="chat-title">
              <span className="bot-avatar">🤖</span>
              <div>
                <h4>LaTeX Assistant</h4>
                <span className="status">Online</span>
              </div>
            </div>
            <button 
              className="minimize-btn"
              onClick={() => setIsOpen(false)}
            >
              ─
            </button>
          </div>

          <div className="chat-messages">
            {messages.map((message) => (
              <div key={message.id} className={`message ${message.type}`}>
                <div className="message-content">
                  {message.content}
                  {message.latexCode && (
                    <div className="latex-preview">
                      <div className="latex-preview-header">
                        <span>📝 Updated LaTeX Code</span>
                        <button 
                          className="apply-btn"
                          onClick={() => applyLatexCode(message.latexCode)}
                        >
                          Apply
                        </button>
                      </div>
                      <pre className="latex-code">{message.latexCode}</pre>
                    </div>
                  )}
                </div>
                <div className="message-time">
                  {formatTime(message.timestamp)}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="message bot loading">
                <div className="message-content">
                  <div className="typing-indicator">
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="chat-input">
            <div className="input-container">
              <textarea
                ref={inputRef}
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Ask me to modify your LaTeX document..."
                rows={1}
                disabled={isLoading}
              />
              <button 
                onClick={handleSendMessage}
                disabled={!inputMessage.trim() || isLoading}
                className="send-btn"
              >
                <span className="send-icon">🚀</span>
              </button>
            </div>
            <div className="input-hint">
              Try: "Add a skills section" or "Make the title bold"
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ChatBot;
