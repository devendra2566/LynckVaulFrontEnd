
import React from 'react';
import { HashRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './components/Home';
import VaultView from './components/VaultView';

const App: React.FC = () => {
  return (
    <Router>
      <div className="min-h-screen bg-[#0f172a] text-slate-200 selection:bg-blue-500/30">
        <Navbar />
        <main>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/v/:id" element={<VaultView />} />
            <Route path="*" element={<Home />} />
          </Routes>
        </main>
        
        {/* Footer */}
        <footer className="border-t border-white/5 py-12 px-6">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 bg-blue-600 rounded flex items-center justify-center">
                <span className="text-[10px] font-bold">LV</span>
              </div>
              <span className="font-semibold tracking-tight text-slate-400">LinkVault</span>
            </div>
            <p className="text-sm text-slate-600">
              © 2024 LinkVault. Secure ephemeral sharing. Built for privacy.
            </p>
            <div className="flex gap-4">
              <a href="#" className="text-xs text-slate-600 hover:text-slate-400">Privacy</a>
              <a href="#" className="text-xs text-slate-600 hover:text-slate-400">Terms</a>
              <a href="#" className="text-xs text-slate-600 hover:text-slate-400">API Documentation</a>
            </div>
          </div>
        </footer>
      </div>
    </Router>
  );
};

export default App;
