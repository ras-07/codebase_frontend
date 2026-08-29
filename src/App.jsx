import { useState } from 'react';
import IngestScreen from './components/IngestScreen.jsx';
import ChatScreen from './components/ChatScreen.jsx';

export default function App() {
  const [view, setView] = useState('ingest');
  const [repoInfo, setRepoInfo] = useState(null);

  const handleIngestComplete = (info) => {
    setRepoInfo(info);
    setView('chat');
  };

  const handleBackToIngest = () => {
    setRepoInfo(null);
    setView('ingest');
  };

  if (view === 'ingest' || !repoInfo) {
    return <IngestScreen onIngestComplete={handleIngestComplete} />;
  }

  return <ChatScreen repoInfo={repoInfo} onReindex={handleBackToIngest} />;
}
