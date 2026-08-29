import { useState } from 'react';
import { ChevronDown, ChevronRight, BookOpen, Code2, Layers, Rocket } from 'lucide-react';
import './OnboardingSummary.css';

export default function OnboardingSummary({ overview, onDismiss }) {
  const [expanded, setExpanded] = useState(true);

  return (
    <div className={`onboarding ${expanded ? 'expanded' : 'collapsed'}`}>
      <button
        className="onboarding-header"
        onClick={() => setExpanded((v) => !v)}
      >
        <BookOpen size={14} />
        <span className="onboarding-title">Repository Overview</span>
        {expanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
        <button className="onboarding-dismiss" onClick={(e) => { e.stopPropagation(); onDismiss(); }}>
          Dismiss
        </button>
      </button>

      {expanded && (
        <div className="onboarding-body">
          <p className="onboarding-summary-text">{overview.summary}</p>

          <div className="onboarding-section">
            <div className="onboarding-section-title">
              <Layers size={13} />
              Architecture
            </div>
            <ul className="onboarding-list">
              {overview.architecture.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          </div>

          <div className="onboarding-section">
            <div className="onboarding-section-title">
              <Rocket size={13} />
              Entry Points
            </div>
            <div className="onboarding-chips">
              {overview.entryPoints.map((ep, i) => (
                <span key={i} className="onboarding-entry-chip">{ep}</span>
              ))}
            </div>
          </div>

          <div className="onboarding-section">
            <div className="onboarding-section-title">
              <Code2 size={13} />
              Tech Stack
            </div>
            <div className="onboarding-chips">
              {overview.techStack.map((tech, i) => (
                <span key={i} className="onboarding-tech-chip">{tech}</span>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
