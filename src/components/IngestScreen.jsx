import { useState, useEffect } from 'react';
import { Github, Loader2, CheckCircle2, Brain, GitBranch, Trash2, Clock } from 'lucide-react';
import { ingestRepo, embedRepo } from '../api.js';
import './IngestScreen.css';

const STEPS = [
  { key: 'ingesting', label: 'Cloning and filtering repo...', icon: GitBranch },
  { key: 'embedding', label: 'Generating embeddings (this may take a while)...', icon: Brain },
  { key: 'ready', label: 'Ready', icon: CheckCircle2 },
];

const STEP_ORDER = ['ingesting', 'embedding', 'ready'];

export default function IngestScreen({ onIngestComplete }) {
  const [repoUrl, setRepoUrl] = useState('');
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState('');
  const [savedRepos, setSavedRepos] = useState([]);

  useEffect(() => {
    const saved = localStorage.getItem('codebaseqa_saved_repos');
    if (saved) {
      try {
        setSavedRepos(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse saved repos", e);
      }
    }
  }, []);

  const saveRepoToLocal = (info) => {
    const currentSaved = JSON.parse(localStorage.getItem('codebaseqa_saved_repos') || '[]');
    // Remove if already exists to put it at the top
    const filtered = currentSaved.filter(r => r.name !== info.name);
    const newSaved = [info, ...filtered];
    localStorage.setItem('codebaseqa_saved_repos', JSON.stringify(newSaved));
    setSavedRepos(newSaved);
  };

  const handleDeleteSavedRepo = (e, repoId) => {
    e.stopPropagation();
    const newSaved = savedRepos.filter(r => r.name !== repoId);
    localStorage.setItem('codebaseqa_saved_repos', JSON.stringify(newSaved));
    setSavedRepos(newSaved);
  };

  const handleIngest = async () => {
    if (!repoUrl.trim()) {
      setError('Please enter a GitHub repository URL');
      return;
    }

    if (!repoUrl.includes('github.com')) {
      setError('Please enter a valid GitHub URL (e.g. https://github.com/owner/repo)');
      return;
    }

    setError('');
    setStatus('ingesting');

    try {
      const info = await ingestRepo(repoUrl);
      
      setStatus('embedding');
      await embedRepo(info.name);

      setStatus('ready');
      saveRepoToLocal(info);
      await new Promise((resolve) => setTimeout(resolve, 600));

      onIngestComplete(info);
    } catch (err) {
      setStatus('error');
      setError(err.message || 'Failed to index repository. Please try again.');
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && status === 'idle') {
      handleIngest();
    }
  };

  const currentStepIndex = STEP_ORDER.indexOf(status);
  const isIngesting = status !== 'idle' && status !== 'error';

  return (
    <div className="ingest-screen">
      <div className="ingest-container">
        <div className="ingest-logo">
          <Github size={48} strokeWidth={1.5} />
        </div>
        <h1 className="ingest-title">Codebase QA</h1>
        <p className="ingest-subtitle">
          Index a repository and ask questions about its code, grounded in the actual source.
        </p>

        <div className="ingest-input-group">
          <div className="ingest-input-wrapper">
            <Github size={18} className="ingest-input-icon" />
            <input
              type="text"
              className="ingest-input"
              placeholder="https://github.com/owner/repository"
              value={repoUrl}
              onChange={(e) => setRepoUrl(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={isIngesting}
            />
          </div>
          <button
            className="ingest-button"
            onClick={handleIngest}
            disabled={isIngesting || !repoUrl.trim()}
          >
            {isIngesting ? (
              <>
                <Loader2 size={16} className="ingest-spinner" />
                Indexing...
              </>
            ) : (
              'Index Repository'
            )}
          </button>
        </div>

        {error && <p className="ingest-error">{error}</p>}

        {isIngesting && (
          <div className="ingest-progress">
            {STEPS.map((step, index) => {
              const isDone = index < currentStepIndex;
              const isActive = index === currentStepIndex;
              const StepIcon = step.icon;

              return (
                <div
                  key={step.key}
                  className={`ingest-step ${isDone ? 'done' : ''} ${isActive ? 'active' : ''}`}
                >
                  <div className="ingest-step-icon">
                    {isDone ? (
                      <CheckCircle2 size={20} />
                    ) : isActive ? (
                      <Loader2 size={20} className="ingest-spinner" />
                    ) : (
                      <StepIcon size={20} />
                    )}
                  </div>
                  <span className="ingest-step-label">{step.label}</span>
                  {index < STEPS.length - 1 && (
                    <div className={`ingest-step-line ${isDone ? 'done' : ''}`} />
                  )}
                </div>
              );
            })}
          </div>
        )}

        {!isIngesting && savedRepos.length > 0 && (
          <div className="saved-repos-container">
            <div className="saved-repos-header">
              <Clock size={16} className="saved-repos-icon" />
              <h3 className="saved-repos-title">Previously Indexed</h3>
            </div>
            <div className="saved-repos-list">
              {savedRepos.map((repo) => (
                <div 
                  key={repo.name} 
                  className="saved-repo-item"
                  onClick={() => onIngestComplete(repo)}
                >
                  <div className="saved-repo-info">
                    <span className="saved-repo-name">{repo.owner}/{repo.url.split('/').pop()}</span>
                    <span className="saved-repo-id">ID: {repo.name}</span>
                  </div>
                  <button 
                    className="saved-repo-delete"
                    onClick={(e) => handleDeleteSavedRepo(e, repo.name)}
                    title="Remove from history"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="ingest-footer">
          <p>Try: https://github.com/facebook/react</p>
        </div>
      </div>
    </div>
  );
}
