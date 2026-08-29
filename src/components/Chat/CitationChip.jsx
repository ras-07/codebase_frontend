import { FileCode } from 'lucide-react';
import './CitationChip.css';

export default function CitationChip({ citation, onClick }) {
  const label = `${citation.filePath}:${citation.startLine}-${citation.endLine}`;

  return (
    <button className="citation-chip" onClick={onClick} title={`View ${label}`}>
      <FileCode size={12} />
      <span className="citation-chip-path">{citation.filePath}</span>
      <span className="citation-chip-lines">
        :{citation.startLine}-{citation.endLine}
      </span>
    </button>
  );
}
