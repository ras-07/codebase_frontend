const API_BASE = import.meta.env.VITE_API_BASE || 'http://127.0.0.1:8000';

export async function checkHealth() {
  const res = await fetch(`${API_BASE}/api/health`);
  if (!res.ok) throw new Error('Health check failed');
  return res.json();
}

export async function ingestRepo(repoUrl) {
  const res = await fetch(`${API_BASE}/api/ingest`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ repo_url: repoUrl }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.detail || 'Ingest failed');
  }
  // The backend returns: { repo_id, repo_url, branch, total_files_scanned, files_included, files_skipped_count }
  // Our UI expects name, owner, and url. We will map repo_id -> name, url -> url, and extract owner.
  const match = repoUrl.match(/github\.com\/([^/]+)\/([^/]+)/);
  const owner = match?.[1] ?? 'unknown';
  
  return {
    ...data,
    name: data.repo_id,
    url: data.repo_url,
    owner,
  };
}

export async function embedRepo(repoId) {
  const res = await fetch(`${API_BASE}/api/embed`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ repo_id: repoId }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.detail || 'Embed failed');
  }
  return data;
}

export async function* askQuestion(question, repoId) {
  const res = await fetch(`${API_BASE}/api/ask`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question, repo_id: repoId }),
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.detail || `Request failed with status ${res.status}`);
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder('utf-8');
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    
    let boundary = buffer.indexOf('\n\n');
    while (boundary !== -1) {
      const chunk = buffer.slice(0, boundary);
      buffer = buffer.slice(boundary + 2);
      
      const lines = chunk.split('\n');
      let eventType = 'message';
      let eventData = '';
      
      for (const line of lines) {
        if (line.startsWith('event:')) {
          eventType = line.slice(6).trim();
        } else if (line.startsWith('data:')) {
          // Keep the remaining of the data string, it might have internal colons
          eventData = line.slice(5).trim();
        }
      }

      if (eventData) {
        // According to main.py, data is a JSON string
        const parsed = JSON.parse(eventData);
        if (eventType === 'sources') {
          yield { 
            type: 'citations', 
            value: parsed.sources.map(s => ({
              filePath: s.file_path,
              startLine: s.start_line,
              endLine: s.end_line,
              preview: `// Type: ${s.chunk_type}\n// Name: ${s.name}`,
              language: 'text'
            })) 
          };
        } else if (eventType === 'token') {
          yield { type: 'token', value: parsed.text };
        } else if (eventType === 'error') {
          throw new Error(parsed.message || 'Streaming error');
        } else if (eventType === 'done') {
          return;
        }
      }

      boundary = buffer.indexOf('\n\n');
    }
  }
}
