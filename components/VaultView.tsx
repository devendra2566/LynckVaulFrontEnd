
import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { ICONS, APP_NAME } from '../constants';
import { VaultItem } from '../types';
import { vaultService } from '../services/vaultService';

const VaultView: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [item, setItem] = useState<VaultItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [password, setPassword] = useState('');
  const [requiresPassword, setRequiresPassword] = useState(false);

  const fetchItem = async (pass?: string) => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const response = await vaultService.getById(id, pass);
      if (response.success && response.data) {
        setItem(response.data);
        setRequiresPassword(false);
      } else if (response.error === 'INVALID_PASSWORD') {
        setRequiresPassword(true);
        if (pass) setError('Incorrect password. Please try again.');
      } else {
        setError(response.error || 'Content not found.');
      }
    } catch (err) {
      setError('An error occurred while fetching content.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItem();
  }, [id]);

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchItem(password);
  };

  const downloadFile = () => {
    if (item && item.type === 'file') {
      const link = document.createElement('a');
      link.href = item.content;
      link.download = item.fileName || 'downloaded-file';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const copyText = () => {
    if (item && item.type === 'text') {
      navigator.clipboard.writeText(item.content);
      alert('Text copied!');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-20">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-slate-400 animate-pulse">Unlocking Vault...</p>
        </div>
      </div>
    );
  }

  if (requiresPassword) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 pt-20">
        <div className="max-w-md w-full glass rounded-3xl p-8 space-y-6 shadow-2xl">
          <div className="text-center space-y-2">
            <div className="bg-blue-500/10 p-4 w-fit rounded-full mx-auto mb-4">
              <ICONS.Lock className="w-8 h-8 text-blue-400" />
            </div>
            <h2 className="text-2xl font-bold">Locked Vault</h2>
            <p className="text-slate-400">This content is password protected.</p>
          </div>
          <form onSubmit={handlePasswordSubmit} className="space-y-4">
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter vault password"
              className="w-full bg-slate-900 border border-white/10 rounded-xl p-4 text-slate-200 focus:ring-2 focus:ring-blue-500 focus:outline-none"
              autoFocus
            />
            {error && <p className="text-red-400 text-sm text-center">{error}</p>}
            <button className="w-full py-4 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl transition-all shadow-xl shadow-blue-900/20">
              Unlock Content
            </button>
          </form>
        </div>
      </div>
    );
  }

  if (error || !item) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 pt-20">
        <div className="max-w-md w-full glass rounded-3xl p-8 space-y-6 shadow-2xl text-center">
          <div className="bg-red-500/10 p-4 w-fit rounded-full mx-auto mb-4">
            <ICONS.Trash className="w-8 h-8 text-red-400" />
          </div>
          <h2 className="text-2xl font-bold">Access Denied</h2>
          <p className="text-slate-400">{error || 'This link is invalid or has expired.'}</p>
          <a href="#/" className="inline-block py-3 px-8 bg-white/5 hover:bg-white/10 text-slate-300 font-medium rounded-xl transition-all">
            Back to Home
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-24 pb-12 px-6 min-h-screen">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-white/10 pb-6">
          <div className="space-y-1">
            <h1 className="text-3xl font-bold flex items-center gap-3">
              {item.type === 'file' ? <ICONS.File className="text-blue-400" /> : <ICONS.Text className="text-blue-400" />}
              {item.type === 'file' ? item.fileName : 'Plain Text Share'}
            </h1>
            <p className="text-slate-400 text-sm flex items-center gap-2">
              <ICONS.Clock className="w-4 h-4" />
              Expires in: {item.expiresAt ? new Date(item.expiresAt).toLocaleString() : 'Never'}
            </p>
          </div>
          
          <div className="flex gap-2">
            {item.type === 'file' ? (
              <button
                onClick={downloadFile}
                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white py-2.5 px-6 rounded-xl font-bold transition-all shadow-lg shadow-blue-900/20"
              >
                <ICONS.Download className="w-5 h-5" />
                Download File
              </button>
            ) : (
              <button
                onClick={copyText}
                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white py-2.5 px-6 rounded-xl font-bold transition-all shadow-lg shadow-blue-900/20"
              >
                <ICONS.Copy className="w-5 h-5" />
                Copy Text
              </button>
            )}
          </div>
        </div>

        {item.type === 'text' ? (
          <div className="glass rounded-2xl overflow-hidden shadow-2xl p-6 md:p-8 relative">
            <div className="absolute top-0 right-0 p-2 opacity-10 pointer-events-none">
              <ICONS.Text className="w-24 h-24" />
            </div>
            <pre className="text-slate-200 font-mono text-sm overflow-x-auto whitespace-pre-wrap leading-relaxed break-words min-h-[200px]">
              {item.content}
            </pre>
          </div>
        ) : (
          <div className="glass rounded-2xl p-8 md:p-12 text-center space-y-6">
             <div className="bg-blue-500/10 p-8 w-fit rounded-full mx-auto">
               <ICONS.File className="w-16 h-16 text-blue-400" />
             </div>
             <div>
               <h3 className="text-2xl font-bold mb-2">{item.fileName}</h3>
               <p className="text-slate-400">{item.mimeType || 'Unknown file type'} • {(item.fileSize || 0 / 1024).toFixed(2)} KB</p>
             </div>
             {item.isOneTime && (
               <p className="text-orange-400 text-sm italic">
                 Note: This is a one-time view link. It will self-destruct once you close this page.
               </p>
             )}
          </div>
        )}

        <div className="text-center">
           <p className="text-slate-500 text-sm">
             Sent via {APP_NAME}. <a href="#/" className="text-blue-400 hover:underline">Want to send something secure?</a>
           </p>
        </div>
      </div>
    </div>
  );
};

export default VaultView;
