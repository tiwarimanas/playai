import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, Volume2, VolumeX, Maximize, Minimize, FastForward, Rewind } from 'lucide-react';
import { formatTime } from '../utils';

interface VideoControlsProps {
  isPlaying: boolean;
  onPlayPause: () => void;
  currentTime: number;
  duration: number;
  onSeek: (time: number) => void;
  volume: number;
  onVolumeChange: (volume: number) => void;
  playbackRate: number;
  onPlaybackRateChange: (rate: number) => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  onSkip: (seconds: number) => void;
}

const VideoControls: React.FC<VideoControlsProps> = ({
  isPlaying,
  onPlayPause,
  currentTime,
  duration,
  onSeek,
  volume,
  onVolumeChange,
  playbackRate,
  onPlaybackRateChange,
  isFullscreen,
  onToggleFullscreen,
  onSkip
}) => {
  const [isSpeedOpen, setIsSpeedOpen] = useState(false);
  const speedMenuRef = useRef<HTMLDivElement>(null);
  const speedBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        isSpeedOpen &&
        speedMenuRef.current &&
        !speedMenuRef.current.contains(event.target as Node) &&
        !speedBtnRef.current?.contains(event.target as Node)
      ) {
        setIsSpeedOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isSpeedOpen]);

  const handleSeekChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = parseFloat(e.target.value);
    onSeek(time);
  };

  const handleSpeedSelect = (rate: number) => {
    onPlaybackRateChange(rate);
    setIsSpeedOpen(false);
  };

  return (
    <div className="bg-gradient-to-t from-black/90 via-black/60 to-transparent px-4 pb-4 pt-12 rounded-b-xl flex flex-col gap-2 transition-opacity duration-300">
      
      {/* Timeline */}
      <div className="flex items-center gap-3 group">
        <span className="text-xs font-mono text-gray-300 w-12 text-right">{formatTime(currentTime)}</span>
        <div className="flex-1 relative h-1.5 bg-white/20 rounded-full cursor-pointer group-hover:h-2 transition-all">
          <input
            type="range"
            min={0}
            max={duration || 100}
            value={currentTime}
            onChange={handleSeekChange}
            className="absolute top-0 left-0 w-full h-full opacity-0 z-10 cursor-pointer"
          />
          <div 
            className="absolute top-0 left-0 h-full bg-primary-500 rounded-full pointer-events-none transition-all"
            style={{ width: `${(currentTime / (duration || 1)) * 100}%` }}
          />
          <div 
            className="absolute top-1/2 -translate-y-1/2 h-3 w-3 bg-white rounded-full shadow-md scale-0 group-hover:scale-100 transition-transform pointer-events-none"
             style={{ left: `${(currentTime / (duration || 1)) * 100}%` }}
          />
        </div>
        <span className="text-xs font-mono text-gray-300 w-12">{formatTime(duration)}</span>
      </div>

      {/* Buttons Row */}
      <div className="flex items-center justify-between mt-1">
        
        {/* Left Controls */}
        <div className="flex items-center gap-4">
          <button 
            onClick={onPlayPause} 
            className="text-white hover:text-primary-400 transition-colors p-2 rounded-full hover:bg-white/10"
            title={isPlaying ? "Pause (Space)" : "Play (Space)"}
          >
            {isPlaying ? <Pause size={24} fill="currentColor" /> : <Play size={24} fill="currentColor" />}
          </button>
          
          <div className="flex items-center gap-2">
            <button onClick={() => onSkip(-10)} className="text-gray-300 hover:text-white transition-colors p-2 rounded-full hover:bg-white/10 relative group/skip" title="Rewind 10s">
              <span className="absolute -top-10 left-1/2 -translate-x-1/2 bg-black/80 text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover/skip:opacity-100 transition-opacity whitespace-nowrap pointer-events-none border border-white/10">
                -10s
              </span>
              <Rewind size={20} />
            </button>
             <button onClick={() => onSkip(10)} className="text-gray-300 hover:text-white transition-colors p-2 rounded-full hover:bg-white/10 relative group/skip" title="Forward 10s">
              <span className="absolute -top-10 left-1/2 -translate-x-1/2 bg-black/80 text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover/skip:opacity-100 transition-opacity whitespace-nowrap pointer-events-none border border-white/10">
                +10s
              </span>
              <FastForward size={20} />
            </button>
          </div>

          {/* Volume Control - Enhanced */}
          <div className="flex items-center group relative bg-transparent hover:bg-white/10 rounded-full transition-colors pr-0 hover:pr-3">
            <button 
                onClick={() => onVolumeChange(volume === 0 ? 1 : 0)} 
                className="text-gray-300 hover:text-white p-2 rounded-full"
                title={volume === 0 ? "Unmute" : "Mute"}
            >
              {volume === 0 ? <VolumeX size={20} /> : <Volume2 size={20} />}
            </button>
            
            <div className="w-0 overflow-hidden group-hover:w-24 transition-all duration-300 ease-out flex items-center">
               <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={volume}
                onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
                className="w-20 h-1 bg-white/30 rounded-full appearance-none cursor-pointer accent-primary-500 ml-1 hover:h-1.5 transition-all"
                title={`Volume: ${Math.round(volume * 100)}%`}
              />
            </div>
          </div>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-4">
          {/* Speed Control - Click to Toggle */}
          <div className="relative">
             <button 
                ref={speedBtnRef}
                onClick={() => setIsSpeedOpen(!isSpeedOpen)}
                className={`flex items-center justify-center gap-1 text-sm font-medium px-3 py-1.5 rounded-lg transition-all border min-w-[60px] ${isSpeedOpen ? 'bg-primary-600/80 text-white border-primary-500/50' : 'text-gray-300 hover:text-white bg-white/5 hover:bg-primary-600/50 border-white/5'}`}
                title="Playback Speed"
             >
               <span>{playbackRate.toFixed(1)}x</span>
             </button>
             
             {/* Popover Menu */}
             {isSpeedOpen && (
               <div 
                 ref={speedMenuRef}
                 className="absolute bottom-full mb-3 left-1/2 -translate-x-1/2 bg-surface2/95 backdrop-blur-xl border border-white/10 rounded-xl p-1.5 flex flex-col gap-0.5 min-w-[100px] shadow-2xl origin-bottom animate-in fade-in slide-in-from-bottom-2 z-50"
               >
                  <div className="text-[10px] text-gray-500 uppercase font-bold px-2 py-1 text-center border-b border-white/5 mb-1">Speed</div>
                  {[0.5, 0.75, 1.0, 1.25, 1.5, 2.0, 3.0].map(rate => (
                    <button
                      key={rate}
                      onClick={() => handleSpeedSelect(rate)}
                      className={`text-xs px-3 py-2 rounded-lg text-left hover:bg-white/10 flex items-center justify-between transition-colors ${
                          playbackRate === rate 
                          ? 'bg-primary-600/20 text-primary-400 font-bold' 
                          : 'text-gray-300'
                      }`}
                    >
                      <span>{rate}x</span>
                      {playbackRate === rate && <div className="w-1.5 h-1.5 rounded-full bg-primary-400" />}
                    </button>
                  ))}
               </div>
             )}
          </div>

          <button 
            onClick={onToggleFullscreen} 
            className="text-gray-300 hover:text-white transition-colors p-2 rounded-full hover:bg-white/10"
            title={isFullscreen ? "Exit Fullscreen (f)" : "Fullscreen (f)"}
          >
            {isFullscreen ? <Minimize size={20} /> : <Maximize size={20} />}
          </button>
        </div>

      </div>
    </div>
  );
};

export default VideoControls;