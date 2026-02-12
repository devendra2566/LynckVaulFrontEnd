
import React, { useState, useRef } from 'react';
import { ICONS, APP_NAME } from '../constants';
import { ExpiryOption, UploadPayload } from '../types';
import { vaultService } from '../services/vaultService';

const Home: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'text' | 'file'>('text');
  const [text, setText] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [expiry, setExpiry] = useState<ExpiryOption>(ExpiryOption.TEN_MINUTES);
  const [password, setPassword] = useState('');
  const [isOneTime, setIsOneTime] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [generatedLink, setGeneratedLink] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setError(null);
    }
  };

  const handleUpload = async () => {
    if (activeTab === 'text' && !text.trim()) {
      setError('Please enter some text to share.');
      return;
    }
    if (activeTab === 'file' && !file) {
      setError('Please select a file to share.');
      return;
    }

    setIsUploading(true);
    setError(null);

    try {
      let content = '';
      let fileName = undefined;
      let fileSize = undefined;
      let mimeType = undefined;

      if (activeTab === 'text') {
        content = text;
      } else if (file) {
        // Mock file storage by converting to base64 for this demo
        // In a real app, you'd upload to S3/Firebase and store the URL
        const reader = new FileReader();
        const base64Promise = new Promise<string>((resolve) => {
          reader.onload = () => resolve(reader.result as string);
          reader.readAsDataURL(file);
        });
        content = await base64Promise;
        fileName = file.name;
        fileSize = file.size;
        mimeType = file.type;
      }

      const payload: UploadPayload = {
        type: activeTab,
        content,
        fileName,
        fileSize,
        mimeType,
        expiryMinutes: expiry,
        password: password || undefined,
        isOneTime
      };

      const response = await vaultService.upload(payload);
      if (response.success && response.data) {
        const url = `${window.location.origin}${window.location.pathname}#/v/${response.data.id}`;
        setGeneratedLink(url);
      } else {
        setError(response.error || 'Upload failed');
      }
    } catch (err) {
      setError('Something went wrong. Please try again.');
    } finally {
      setIsUploading(false);
    }
  };

  const copyLink = () => {
    if (generatedLink) {
      navigator.clipboard.writeText(generatedLink);
      alert('Link copied to clipboard!');
    }
  };

  const resetForm = () => {
    setGeneratedLink(null);
    setText('');
    setFile(null);
    setPassword('');
    setError(null);
  };

  return (
    <div className="pt-24 pb-12 px-6 min-h-screen">
      <div className="max-w-2xl mx-auto space-y-8">
        
        {/* Header Section */}
        <div className="text-center space-y-4">
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight">
            Share Files <span className="gradient-text">Privately</span>
          </h1>
          <p className="text-slate-400 text-lg">
            Encrypted, temporary, and secure link-based sharing. No account needed.
          </p>
        </div>

        {/* Upload Card */}
        <div className="glass rounded-3xl overflow-hidden shadow-2xl p-1">
          {!generatedLink ? (
            <div className="p-6 md:p-8 space-y-6">
              {/* Tab Selector */}
              <div className="flex bg-slate-800/50 p-1 rounded-xl">
                <button
                  onClick={() => setActiveTab('text')}
                  className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-lg font-medium transition-all ${
                    activeTab === 'text' ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <ICONS.Text className="w-5 h-5" />
                  Text Paste
                </button>
                <button
                  onClick={() => setActiveTab('file')}
                  className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-lg font-medium transition-all ${
                    activeTab === 'file' ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <ICONS.File className="w-5 h-5" />
                  File Upload
                </button>
              </div>

              {/* Input Section */}
              <div className="space-y-4">
                {activeTab === 'text' ? (
                  <textarea
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder="Paste your secret notes, code snippets, or text here..."
                    className="w-full h-48 bg-slate-900/50 border border-white/10 rounded-xl p-4 focus:ring-2 focus:ring-blue-500 focus:outline-none text-slate-200 placeholder:text-slate-600 resize-none font-mono"
                  />
                ) : (
                  <div 
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full h-48 bg-slate-900/50 border-2 border-dashed border-white/10 rounded-xl flex flex-col items-center justify-center gap-4 cursor-pointer hover:border-blue-500/50 hover:bg-slate-900/80 transition-all group"
                  >
                    <input 
                      type="file" 
                      ref={fileInputRef} 
                      onChange={handleFileChange} 
                      className="hidden" 
                    />
                    <div className="bg-blue-500/10 p-4 rounded-full group-hover:scale-110 transition-transform">
                      <ICONS.Upload className="w-8 h-8 text-blue-400" />
                    </div>
                    <div className="text-center">
                      <p className="font-medium text-slate-200">
                        {file ? file.name : 'Click to select a file'}
                      </p>
                      <p className="text-sm text-slate-500">
                        {file ? `${(file.size / 1024).toFixed(2)} KB` : 'Any file type supported'}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Settings Section */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-white/5">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-400 flex items-center gap-2">
                    <ICONS.Clock className="w-4 h-4" /> Expiry Duration
                  </label>
                  <select
                    value={expiry}
                    onChange={(e) => setExpiry(Number(e.target.value))}
                    className="w-full bg-slate-900/50 border border-white/10 rounded-lg p-2.5 text-slate-200 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  >
                    <option value={ExpiryOption.TEN_MINUTES}>10 Minutes (Default)</option>
                    <option value={ExpiryOption.ONE_HOUR}>1 Hour</option>
                    <option value={ExpiryOption.ONE_DAY}>24 Hours</option>
                    <option value={ExpiryOption.SEVEN_DAYS}>7 Days</option>
                    <option value={ExpiryOption.NEVER}>Never (Use with caution)</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-400 flex items-center gap-2">
                    <ICONS.Lock className="w-4 h-4" /> Password (Optional)
                  </label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Unlock password..."
                    className="w-full bg-slate-900/50 border border-white/10 rounded-lg p-2.5 text-slate-200 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Bonus Features */}
              <div className="flex items-center gap-4 py-2">
                <label className="flex items-center gap-3 cursor-pointer group">
                  <div className={`w-5 h-5 rounded border transition-colors flex items-center justify-center ${isOneTime ? 'bg-blue-600 border-blue-600' : 'border-slate-600 group-hover:border-blue-500'}`}>
                    {isOneTime && <ICONS.Check className="w-3.5 h-3.5 text-white" />}
                  </div>
                  <input 
                    type="checkbox" 
                    className="hidden" 
                    checked={isOneTime}
                    onChange={(e) => setIsOneTime(e.target.checked)}
                  />
                  <span className="text-sm text-slate-300">Burn after reading (One-time view)</span>
                </label>
              </div>

              {error && (
                <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 text-sm rounded-lg flex items-center gap-2">
                   <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                   {error}
                </div>
              )}

              <button
                disabled={isUploading}
                onClick={handleUpload}
                className="w-full py-4 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold rounded-xl transition-all shadow-xl shadow-blue-900/20 flex items-center justify-center gap-2"
              >
                {isUploading ? (
                  <>
                    <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                    Creating Vault...
                  </>
                ) : (
                  <>
                    <ICONS.Vault className="w-5 h-5" />
                    Secure & Generate Link
                  </>
                )}
              </button>
            </div>
          ) : (
            /* Success View */
            <div className="p-8 text-center space-y-6">
              <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <ICONS.Check className="w-10 h-10 text-green-400" />
              </div>
              <div className="space-y-2">
                <h2 className="text-2xl font-bold">Your Link is Ready!</h2>
                <p className="text-slate-400">Anyone with this link can access the content until it expires.</p>
              </div>

              <div className="flex items-center gap-2 bg-slate-900/80 border border-white/10 p-2 pl-4 rounded-xl">
                <span className="text-slate-300 font-mono text-sm truncate flex-1 text-left">
                  {generatedLink}
                </span>
                <button
                  onClick={copyLink}
                  className="bg-blue-600 hover:bg-blue-500 text-white p-3 rounded-lg transition-colors"
                >
                  <ICONS.Copy className="w-5 h-5" />
                </button>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={resetForm}
                  className="flex-1 py-3 bg-white/5 hover:bg-white/10 text-slate-300 font-medium rounded-xl transition-all"
                >
                  Create New
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Feature Highlights */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-12">
          <div className="text-center space-y-2 p-4">
            <div className="bg-slate-800 p-3 w-fit rounded-2xl mx-auto mb-2">
              <ICONS.Lock className="w-6 h-6 text-blue-400" />
            </div>
            <h3 className="font-bold">Encrypted</h3>
            <p className="text-sm text-slate-500">Industry standard AES encryption on the server side.</p>
          </div>
          <div className="text-center space-y-2 p-4">
            <div className="bg-slate-800 p-3 w-fit rounded-2xl mx-auto mb-2">
              <ICONS.Clock className="w-6 h-6 text-blue-400" />
            </div>
            <h3 className="font-bold">Auto-Expire</h3>
            <p className="text-sm text-slate-500">Links vanish automatically after the time you specify.</p>
          </div>
          <div className="text-center space-y-2 p-4">
            <div className="bg-slate-800 p-3 w-fit rounded-2xl mx-auto mb-2">
              <ICONS.Check className="w-6 h-6 text-blue-400" />
            </div>
            <h3 className="font-bold">No-Logs</h3>
            <p className="text-sm text-slate-500">We don't track who uploads or downloads content.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
