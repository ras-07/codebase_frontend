import { useState } from 'react';
import { ChevronRight, ChevronDown, File, Folder } from 'lucide-react';
import './FileTree.css';

function FileIcon({ name }) {
  const ext = name.split('.').pop()?.toLowerCase();
  const colors = {
    py: '#3572A5',
    ts: '#3178c6',
    tsx: '#3178c6',
    js: '#f7df1e',
    jsx: '#f7df1e',
    json: '#cbcb41',
    md: '#083fa1',
    txt: '#6e7681',
  };
  const color = colors[ext] || '#6e7681';
  return <File size={14} style={{ color }} />;
}

function TreeNode({ node, depth, onFileClick }) {
  const [expanded, setExpanded] = useState(depth < 2);

  if (node.type === 'folder') {
    return (
      <div className="tree-node">
        <button
          className="tree-row tree-folder-row"
          style={{ paddingLeft: `${depth * 16 + 8}px` }}
          onClick={() => setExpanded((v) => !v)}
        >
          {expanded ? (
            <ChevronDown size={14} className="tree-chevron" />
          ) : (
            <ChevronRight size={14} className="tree-chevron" />
          )}
          <Folder size={14} className="tree-folder-icon" />
          <span className="tree-label">{node.name}</span>
        </button>
        {expanded && node.children && (
          <div className="tree-children">
            {node.children.map((child) => (
              <TreeNode
                key={child.path}
                node={child}
                depth={depth + 1}
                onFileClick={onFileClick}
              />
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <button
      className="tree-row tree-file-row"
      style={{ paddingLeft: `${depth * 16 + 28}px` }}
      onClick={() =>
        onFileClick({ filePath: node.path, startLine: 1, endLine: 20, language: node.language })
      }
    >
      <FileIcon name={node.name} />
      <span className="tree-label">{node.name}</span>
    </button>
  );
}

export default function FileTree({ nodes, onFileClick }) {
  return (
    <div className="file-tree">
      <div className="file-tree-header">Files</div>
      <div className="file-tree-body">
        {nodes.length === 0 ? (
          <div className="file-tree-loading">Loading...</div>
        ) : (
          nodes.map((node) => (
            <TreeNode key={node.path} node={node} depth={0} onFileClick={onFileClick} />
          ))
        )}
      </div>
    </div>
  );
}
