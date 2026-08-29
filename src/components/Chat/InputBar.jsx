import { useState } from 'react';
import { SendHorizontal } from 'lucide-react';
import './InputBar.css';

export default function InputBar({ onSend, disabled }) {
  const [value, setValue] = useState('');

  const handleSubmit = (e) => {
    e?.preventDefault();
    if (disabled || !value.trim()) return;
    onSend(value);
    setValue('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="input-bar">
      <form className="input-bar-form" onSubmit={handleSubmit}>
        <textarea
          className="input-bar-textarea"
          placeholder="Ask a question about this codebase..."
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          rows={1}
        />
        <button
          type="submit"
          className="input-bar-send"
          disabled={disabled || !value.trim()}
          title="Send"
        >
          <SendHorizontal size={16} />
        </button>
      </form>
      <p className="input-bar-hint">
        Press Enter to send, Shift+Enter for a new line
      </p>
    </div>
  );
}
