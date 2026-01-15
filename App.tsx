import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Upload, Sidebar as SidebarIcon, Github, Settings } from 'lucide-react';
import Sidebar from './components/Sidebar';
import VideoControls from './components/VideoControls';
import SettingsModal from './components/SettingsModal';
import { ChatMessage, Todo, SidebarTab, CalendarEvent } from './types';
import { generateId, formatTime } from './utils';
import { askAboutVideoFrame } from './services/geminiService';

const App: React.FC = () => {
  // --- State ---
  const [videoSrc, setVideoSrc] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string>('');
  
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<SidebarTab>('chat');
  const [showControls, setShowControls] = useState(true);

  // API Key Management
  const [apiKey, setApiKey] = useState<string>('');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // App Data State
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([{
    id: 'intro',
    role: 'model',
    text: 'Hello! I am your AI video assistant. Load a video and ask me anything about what you see on screen.',
  }]);
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [todos, setTodos] = useState<Todo[]>([]);
  const [note, setNote] = useState('');
  const [events] = useState<CalendarEvent[]>([
    { id: '1', title: 'Math Review', date: new Date(), time: '14:00' },
    { id: '2', title: 'History Quiz', date: new Date(Date.now() + 86400000), time: '09:00' },
  ]);

  // --- Refs ---
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const controlsTimeoutRef = useRef<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // --- Initialization ---
  useEffect(() => {
    const storedKey = localStorage.getItem('gemini_api_key');
    if (storedKey) {
      setApiKey(storedKey);
    } else {
      setIsSettingsOpen(true);
    }
  }, []);

  const handleSaveApiKey = (key: string) => {
    setApiKey(key);
    localStorage.setItem('gemini_api_key', key);
  };

  // --- Handlers ---

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setVideoSrc(url);
      setFileName(file.name);
      setIsPlaying(true);
      // Reset state for new video
      setChatMessages([{
        id: generateId(),
        role: 'model',
        text: `Ready to analyze "${file.name}". Pause at any frame and ask me a question!`
      }]);
      setCurrentTime(0);
    }
  };

  const togglePlayPause = useCallback(() => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  }, [isPlaying]);

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      setCurrentTime(videoRef.current.currentTime);
    }
  };

  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      setDuration(videoRef.current.duration);
    }
  };

  const handleSeek = (time: number) => {
    if (videoRef.current) {
      videoRef.current.currentTime = time;
      setCurrentTime(time);
    }
  };

  const handleSkip = (seconds: number) => {
    if (videoRef.current) {
      const newTime = Math.min(Math.max(videoRef.current.currentTime + seconds, 0), duration);
      videoRef.current.currentTime = newTime;
    }
  };

  const handleVolumeChange = (newVolume: number) => {
    if (videoRef.current) {
      videoRef.current.volume = newVolume;
      setVolume(newVolume);
    }
  };

  const handlePlaybackRateChange = (rate: number) => {
    if (videoRef.current) {
      videoRef.current.playbackRate = rate;
      setPlaybackRate(rate);
    }
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen().catch(err => {
        console.error(`Error attempting to enable full-screen mode: ${err.message}`);
      });
    } else {
      document.exitFullscreen();
    }
  };

  // Fullscreen event listener
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  // Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger if user is typing in an input
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement).tagName)) return;

      switch (e.key) {
        case ' ':
        case 'k':
          e.preventDefault();
          togglePlayPause();
          break;
        case 'ArrowRight':
          handleSkip(5);
          break;
        case 'ArrowLeft':
          handleSkip(-5);
          break;
        case 'f':
          toggleFullscreen();
          break;
        case 'Escape':
           if (isSettingsOpen) {
             setIsSettingsOpen(false);
           } else if (isSidebarOpen) {
             setIsSidebarOpen(false);
           }
           break;
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [togglePlayPause, isSidebarOpen, isSettingsOpen, duration]);

  // Auto-hide controls
  const handleMouseMove = () => {
    setShowControls(true);
    if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
    controlsTimeoutRef.current = window.setTimeout(() => {
      if (isPlaying && !isSidebarOpen) {
        setShowControls(false);
      }
    }, 2500);
  };

  // --- AI Logic ---
  const captureFrame = (): string | null => {
    if (!videoRef.current) return null;
    try {
      const canvas = document.createElement('canvas');
      // Use video dimensions directly to preserve aspect ratio
      // Scaling down by 2 for performance is fine, but maintain ratio
      const scaleFactor = 0.5;
      canvas.width = videoRef.current.videoWidth * scaleFactor; 
      canvas.height = videoRef.current.videoHeight * scaleFactor;
      
      const ctx = canvas.getContext('2d');
      if (ctx) {
        // Draw the current frame
        ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
        // Get base64 without the prefix
        const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
        return dataUrl.split(',')[1];
      }
    } catch (e) {
      console.error("Frame capture failed", e);
    }
    return null;
  };

  const handleSendMessage = async (text: string) => {
    if (!apiKey) {
      setChatMessages(prev => [...prev, {
        id: generateId(),
        role: 'model',
        text: "Please configure your API Key in settings to use the assistant."
      }]);
      setIsSettingsOpen(true);
      return;
    }

    const userMsg: ChatMessage = {
      id: generateId(),
      role: 'user',
      text,
      timestamp: formatTime(currentTime)
    };
    setChatMessages(prev => [...prev, userMsg]);
    setIsChatLoading(true);

    // Pause video automatically when asking a question
    if (isPlaying) togglePlayPause();

    const frameBase64 = captureFrame();
    
    try {
      const responseText = await askAboutVideoFrame(apiKey, text, frameBase64);
      
      const aiMsg: ChatMessage = {
        id: generateId(),
        role: 'model',
        text: responseText
      };
      setChatMessages(prev => [...prev, aiMsg]);
    } catch (error) {
       setChatMessages(prev => [...prev, {
        id: generateId(),
        role: 'model',
        text: "I encountered an error. Please check your API key and connection."
      }]);
    } finally {
      setIsChatLoading(false);
    }
  };

  // --- Render ---

  if (!videoSrc) {
    return (
      <div className="min-h-screen bg-neutral-900 flex flex-col items-center justify-center text-white p-4">
        <SettingsModal 
          isOpen={isSettingsOpen} 
          onClose={() => setIsSettingsOpen(false)} 
          apiKey={apiKey} 
          onSave={handleSaveApiKey} 
        />
        
        {/* Settings button in top right for landing page */}
        <div className="absolute top-4 right-4">
            <button 
              onClick={() => setIsSettingsOpen(true)}
              className="p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-full transition-colors flex items-center gap-2 text-sm"
            >
              <Settings size={20} />
              <span>Settings</span>
            </button>
        </div>

        <div className="max-w-md w-full text-center space-y-8">
          <div className="space-y-2">
            <h1 className="text-4xl font-bold tracking-tighter bg-gradient-to-r from-primary-400 to-purple-400 bg-clip-text text-transparent">EduStream AI</h1>
            <p className="text-gray-400">Your intelligent local learning companion.</p>
          </div>
          
          <div 
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-neutral-700 rounded-3xl p-12 hover:border-primary-500 hover:bg-neutral-800 transition-all cursor-pointer group"
          >
            <div className="flex flex-col items-center gap-4">
              <div className="bg-neutral-800 p-4 rounded-full group-hover:bg-primary-600/20 transition-colors">
                 <Upload size={32} className="text-gray-400 group-hover:text-primary-400" />
              </div>
              <div className="space-y-1">
                <p className="font-medium">Select a video file</p>
                <p className="text-xs text-gray-500">MP4, WebM, or OGG supported</p>
              </div>
            </div>
            <input 
              type="file" 
              ref={fileInputRef}
              onChange={handleFileUpload} 
              accept="video/*" 
              className="hidden" 
            />
          </div>

          <div className="flex gap-4 justify-center text-xs text-gray-600">
             <span className="flex items-center gap-1"><SidebarIcon size={12}/> AI Sidebar</span>
             <span>•</span>
             <span>Privacy First (Local Playback)</span>
             <span>•</span>
             <span>Frame Analysis</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div 
      ref={containerRef}
      className={`relative w-full h-screen bg-black overflow-hidden group ${!showControls && isPlaying ? 'hide-cursor' : ''}`}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => isPlaying && setShowControls(false)}
    >
      <SettingsModal 
        isOpen={isSettingsOpen} 
        onClose={() => setIsSettingsOpen(false)} 
        apiKey={apiKey} 
        onSave={handleSaveApiKey} 
      />

      {/* Video Element */}
      <video
        ref={videoRef}
        src={videoSrc}
        className="w-full h-full object-contain"
        onClick={togglePlayPause}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        onEnded={() => setIsPlaying(false)}
      />

      {/* Main Overlay Gradient (Top) for readability */}
      <div className={`absolute top-0 left-0 right-0 h-24 bg-gradient-to-b from-black/70 to-transparent pointer-events-none transition-opacity duration-300 ${showControls ? 'opacity-100' : 'opacity-0'}`} />

      {/* Header / Title Overlay */}
      <div className={`absolute top-0 left-0 right-0 p-4 flex justify-between items-start transition-opacity duration-300 z-10 ${showControls ? 'opacity-100' : 'opacity-0'}`}>
         <div className="flex items-center gap-3">
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)} 
              className="bg-white/10 hover:bg-white/20 backdrop-blur-md p-2.5 rounded-xl text-white transition-all hover:scale-105 active:scale-95 shadow-lg border border-white/5"
            >
              <SidebarIcon size={20} />
            </button>
            <div className="bg-black/40 backdrop-blur-md px-3 py-1.5 rounded-lg border border-white/5">
               <h1 className="text-sm font-medium text-white truncate max-w-[200px] md:max-w-md">{fileName}</h1>
            </div>
         </div>
         <button onClick={() => { setVideoSrc(null); setIsPlaying(false); }} className="text-xs text-gray-400 hover:text-white bg-black/40 px-3 py-1.5 rounded-lg">
           Change Video
         </button>
      </div>

      {/* Sidebar Overlay/Slide-in */}
      <div className={`absolute top-0 left-0 h-full z-20 transition-transform duration-300 ease-[cubic-bezier(0.2,0,0,1)] ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <Sidebar 
          isOpen={true} // Controlled by parent transform
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          onClose={() => setIsSidebarOpen(false)}
          chatMessages={chatMessages}
          onSendMessage={handleSendMessage}
          isChatLoading={isChatLoading}
          todos={todos}
          onAddTodo={(text) => setTodos([...todos, { id: generateId(), text, completed: false }])}
          onToggleTodo={(id) => setTodos(todos.map(t => t.id === id ? { ...t, completed: !t.completed } : t))}
          onDeleteTodo={(id) => setTodos(todos.filter(t => t.id !== id))}
          note={note}
          onUpdateNote={setNote}
          events={events}
          currentTime={currentTime}
          onOpenSettings={() => setIsSettingsOpen(true)}
        />
      </div>

      {/* Bottom Controls */}
      <div className={`absolute bottom-0 left-0 right-0 z-10 transition-transform duration-300 ${showControls ? 'translate-y-0' : 'translate-y-full'}`}>
         <div className="w-full">
           <VideoControls
             isPlaying={isPlaying}
             onPlayPause={togglePlayPause}
             currentTime={currentTime}
             duration={duration}
             onSeek={handleSeek}
             volume={volume}
             onVolumeChange={handleVolumeChange}
             playbackRate={playbackRate}
             onPlaybackRateChange={handlePlaybackRateChange}
             isFullscreen={isFullscreen}
             onToggleFullscreen={toggleFullscreen}
             onSkip={handleSkip}
           />
         </div>
      </div>
      
      {/* Click Overlay (For play/pause) - only active when sidebar is closed so we don't click through sidebar */}
      {!isSidebarOpen && !isSettingsOpen && (
         <div className="absolute inset-0 z-0" onClick={togglePlayPause} />
      )}
    </div>
  );
};

export default App;