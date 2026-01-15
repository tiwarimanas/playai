import React, { useState, useEffect } from 'react';
import { Key, Save, X, ExternalLink, ShieldCheck } from 'lucide-react';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  apiKey: string;
  onSave: (key: string) => void;
}

const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose, apiKey, onSave }) => {
  const [inputKey, setInputKey] = useState(apiKey);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setInputKey(apiKey);
  }, [apiKey, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(inputKey);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="w-full max-w-md bg-md-surface-container-high rounded-3xl shadow-md-4 border border-md-outline-variant p-6 relative" onClick={(e) => e.stopPropagation()}>
        
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-md-on-surface-variant hover:text-md-on-surface hover:bg-md-surface-container rounded-full transition-colors"
        >
          <X size={20} />
        </button>

        <div className="flex flex-col items-center mb-6">
          <div className="w-12 h-12 bg-md-primary-container rounded-full flex items-center justify-center mb-4 text-md-on-primary-container">
            <Key size={24} />
          </div>
          <h2 className="text-xl font-semibold text-md-on-surface">API Configuration</h2>
          <p className="text-sm text-md-on-surface-variant text-center mt-2">
            To use the AI features, please provide your Google Gemini API key. 
            It is stored locally on your device.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-xs font-medium text-md-primary uppercase tracking-wider ml-1">
              Gemini API Key
            </label>
            <div className="relative">
              <input
                type={isVisible ? "text" : "password"}
                value={inputKey}
                onChange={(e) => setInputKey(e.target.value)}
                placeholder="AIzaSy..."
                className="w-full bg-md-surface-container text-md-on-surface border border-md-outline-variant rounded-xl pl-4 pr-12 py-3 focus:ring-2 focus:ring-md-primary focus:border-transparent outline-none transition-all font-mono text-sm"
                autoFocus
              />
              <button
                type="button"
                onClick={() => setIsVisible(!isVisible)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-md-on-surface-variant hover:text-md-on-surface p-1"
              >
                {isVisible ? (
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" x2="22" y1="2" y2="22"/></svg>
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>
                )}
              </button>
            </div>
            <div className="flex justify-between items-center text-xs px-1">
               <a 
                 href="https://aistudio.google.com/app/apikey" 
                 target="_blank" 
                 rel="noopener noreferrer"
                 className="flex items-center gap-1 text-md-primary hover:underline"
               >
                 Get a key <ExternalLink size={10} />
               </a>
               <span className="flex items-center gap-1 text-md-on-surface-variant">
                 <ShieldCheck size={10} /> Local Storage Only
               </span>
            </div>
          </div>

          <button
            type="submit"
            disabled={!inputKey.trim()}
            className="w-full bg-md-primary text-md-on-primary font-medium py-3 rounded-xl hover:bg-md-primary/90 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-md-2"
          >
            <Save size={18} />
            Save Configuration
          </button>
        </form>
      </div>
    </div>
  );
};

export default SettingsModal;