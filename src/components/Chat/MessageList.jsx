import { useEffect, useRef } from 'react';
import MessageBubble from './MessageBubble.jsx';
import './MessageList.css';

export default function MessageList({ messages, isStreaming, onCitationClick }) {
  const scrollRef = useRef(null);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  if (messages.length === 0) {
    return (
      <div className="message-list-empty">
        <div className="message-list-empty-icon">?</div>
        <h2>Ask about this codebase</h2>
        <p>Try questions like:</p>
        <ul>
          <li>How does authentication work?</li>
          <li>How is rate limiting implemented?</li>
          <li>What tests exist and what do they cover?</li>
        </ul>
      </div>
    );
  }

  return (
    <div className="message-list" ref={scrollRef}>
      {messages.map((msg) => (
        <MessageBubble
          key={msg.id}
          message={msg}
          onCitationClick={onCitationClick}
        />
      ))}
      <div ref={bottomRef} />
    </div>
  );
}
