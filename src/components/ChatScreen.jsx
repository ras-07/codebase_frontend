import { useState, useEffect, useRef, useCallback } from 'react';
import { RefreshCw, MessageSquarePlus, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import MessageList from './Chat/MessageList.jsx';
import InputBar from './Chat/InputBar.jsx';
import { askQuestion } from '../api.js';
import './ChatScreen.css';

let messageIdCounter = 0;
const genId = () => `msg-${++messageIdCounter}-${Date.now()}`;

export default function ChatScreen({ repoInfo, onReindex }) {
  const [messages, setMessages] = useState([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [conversationId] = useState(() => `conv-${Date.now()}`);

  // FileTree and RepoOverview not supported by backend yet.

  const handleSend = useCallback(
    async (question) => {
      if (isStreaming || !question.trim()) return;

      const userMsg = { id: genId(), role: 'user', content: question };
      const assistantId = genId();
      const assistantMsg = { id: assistantId, role: 'assistant', content: '', isStreaming: true };

      setMessages((prev) => [...prev, userMsg, assistantMsg]);
      setIsStreaming(true);

      try {
        const stream = askQuestion(question, repoInfo.name);

        for await (const chunk of stream) {
          if (chunk.type === 'token') {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantId ? { ...m, content: m.content + chunk.value } : m,
              ),
            );
          } else if (chunk.type === 'citations') {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantId ? { ...m, citations: chunk.value } : m,
              ),
            );
          }
        }

        setMessages((prev) =>
          prev.map((m) => (m.id === assistantId ? { ...m, isStreaming: false } : m)),
        );
      } catch {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId
              ? { ...m, content: 'An error occurred while generating the response.', isStreaming: false }
              : m,
          ),
        );
      } finally {
        setIsStreaming(false);
      }
    },
    [isStreaming, conversationId],
  );

  const handleNewConversation = () => {
    setMessages([]);
  };

  const handleCitationClick = (citation) => {
    // Preview not supported yet
  };

  return (
    <div className="chat-screen">
      <header className="chat-topbar">
        <div className="chat-topbar-left">
          <button
            className="chat-icon-btn"
            onClick={() => setSidebarOpen((v) => !v)}
            title={sidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'}
          >
            {sidebarOpen ? <PanelLeftClose size={18} /> : <PanelLeftOpen size={18} />}
          </button>
          <div className="chat-repo-info">
            <span className="chat-repo-name">
              {repoInfo.owner}/{repoInfo.name}
            </span>
            <span className="chat-repo-url">{repoInfo.url}</span>
          </div>
        </div>
        <div className="chat-topbar-right">
          <button className="chat-topbar-btn" onClick={onReindex}>
            <RefreshCw size={14} />
            Re-index
          </button>
          <button className="chat-topbar-btn" onClick={handleNewConversation}>
            <MessageSquarePlus size={14} />
            New conversation
          </button>
        </div>
      </header>

      <div className="chat-body">
        <main className="chat-main" style={{ marginLeft: sidebarOpen ? 0 : 0 }}>
          <MessageList
            messages={messages}
            isStreaming={isStreaming}
            onCitationClick={handleCitationClick}
          />
          <InputBar onSend={handleSend} disabled={isStreaming} />
        </main>

      </div>
    </div>
  );
}
