import { User, Bot } from 'lucide-react';
import CitationChip from './CitationChip.jsx';
import './MessageBubble.css';

export default function MessageBubble({ message, onCitationClick }) {
  const isUser = message.role === 'user';

  return (
    <div className={`message-bubble ${isUser ? 'user' : 'assistant'}`}>
      <div className="message-avatar">
        {isUser ? <User size={16} /> : <Bot size={16} />}
      </div>
      <div className="message-content">
        <div className="message-role">{isUser ? 'You' : 'Assistant'}</div>
        <div className="message-text">
          {message.content}
          {message.isStreaming && <span className="message-cursor" />}
        </div>
        {!isUser && message.citations && message.citations.length > 0 && (
          <div className="message-citations">
            <span className="message-citations-label">Sources</span>
            <div className="message-citations-list">
              {message.citations.map((citation, index) => (
                <CitationChip
                  key={`${citation.filePath}-${index}`}
                  citation={citation}
                  onClick={() => onCitationClick(citation)}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
