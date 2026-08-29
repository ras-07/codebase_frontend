import { useState, useEffect } from 'react';
import { X, FileCode } from 'lucide-react';
import { getFilePreview } from '../../api.js';
import './FilePreviewPanel.css';

export default function FilePreviewPanel({ preview, repoId, onClose }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    getFilePreview(repoId, preview.filePath, {
      start: preview.startLine,
      end: preview.endLine,
    }).then((result) => {
      if (!cancelled) {
        setData(result);
        setLoading(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [repoId, preview.filePath, preview.startLine, preview.endLine]);

  return (
    <aside className="preview-panel">
      <header className="preview-header">
        <div className="preview-header-info">
          <FileCode size={14} className="preview-header-icon" />
          <span className="preview-file-path">{preview.filePath}</span>
          <span className="preview-line-range">
            :{preview.startLine}-{preview.endLine}
          </span>
        </div>
        <button className="preview-close" onClick={onClose} title="Close preview">
          <X size={16} />
        </button>
      </header>
      <div className="preview-body">
        {loading ? (
          <div className="preview-loading">Loading preview...</div>
        ) : (
          <pre className="preview-code">
            {data?.lines.map((line) => (
              <div key={line.number} className="preview-line">
                <span className="preview-line-number">{line.number}</span>
                <code className="preview-line-content">{line.content || ' '}</code>
              </div>
            ))}
          </pre>
        )}
      </div>
    </aside>
  );
}
