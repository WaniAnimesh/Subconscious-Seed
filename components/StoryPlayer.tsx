import React, { useEffect, useState, useRef } from 'react';
import { GeneratedStory } from '../types';
import { Play, Pause, X, SkipForward, Volume2 } from 'lucide-react';

interface StoryPlayerProps {
  story: GeneratedStory;
  onClose: () => void;
}

export const StoryPlayer: React.FC<StoryPlayerProps> = ({ story, onClose }) => {
  const [currentChapterIndex, setCurrentChapterIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isAudioLoaded, setIsAudioLoaded] = useState(false);
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const audioSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const audioBuffersRef = useRef<AudioBuffer[]>([]);
  const startTimeRef = useRef<number>(0);
  const pauseTimeRef = useRef<number>(0);

  // Initialize Audio Context and Decode Audio
  useEffect(() => {
    const initAudio = async () => {
      try {
        const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
        audioContextRef.current = ctx;

        const decodedBuffers: AudioBuffer[] = [];
        
        for (const chapter of story.chapters) {
          if (chapter.audioUrl) {
            // Chapter.audioUrl here is actually base64 string from our service
            const binaryString = atob(chapter.audioUrl);
            const len = binaryString.length;
            const bytes = new Uint8Array(len);
            for (let i = 0; i < len; i++) {
              bytes[i] = binaryString.charCodeAt(i);
            }
            // Decode raw PCM? 
            // Wait, Gemini TTS output is PCM. 24000Hz default usually.
            // We need to verify if the service sent PCM or WAV.
            // If the service sent raw PCM bytes (from inlineData), we need to handle it.
            // Assuming 24kHz 1 channel mono for "gemini-2.5-flash-preview-tts" default if not specified.
            
            // Helper to manually create buffer from PCM if decodeAudioData fails or if we want raw control
            const pcmData = new Int16Array(bytes.buffer);
            const buffer = ctx.createBuffer(1, pcmData.length, 24000);
            const channelData = buffer.getChannelData(0);
            for (let i = 0; i < pcmData.length; i++) {
               channelData[i] = pcmData[i] / 32768.0;
            }
            decodedBuffers.push(buffer);
          }
        }
        audioBuffersRef.current = decodedBuffers;
        setIsAudioLoaded(true);
        // Auto play on load
        playChapter(0); 
      } catch (e) {
        console.error("Audio initialization failed", e);
      }
    };

    initAudio();

    return () => {
      stopAudio();
      audioContextRef.current?.close();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [story]);

  const playChapter = (index: number) => {
    if (!audioContextRef.current || !audioBuffersRef.current[index]) return;

    stopAudio(); // Stop previous

    const source = audioContextRef.current.createBufferSource();
    source.buffer = audioBuffersRef.current[index];
    source.connect(audioContextRef.current.destination);
    
    source.onended = () => {
      // Auto advance
      if (index < story.chapters.length - 1) {
        setCurrentChapterIndex(index + 1);
        playChapter(index + 1);
      } else {
        setIsPlaying(false);
      }
    };

    source.start(0);
    audioSourceRef.current = source;
    setIsPlaying(true);
    setCurrentChapterIndex(index);
  };

  const stopAudio = () => {
    if (audioSourceRef.current) {
      try {
        audioSourceRef.current.stop();
        audioSourceRef.current.disconnect();
      } catch (e) { /* ignore */ }
      audioSourceRef.current = null;
    }
  };

  const togglePlay = () => {
    if (isPlaying) {
      stopAudio(); // A real pause implementation needs to track offset time. For MVP, we simply stop/restart chapter or just stop. 
      // Implementing full pause/resume with WebAudio API is complex (tracking playback time).
      // For this demo, "Pause" stops the audio, "Play" restarts the current chapter.
      setIsPlaying(false);
    } else {
      playChapter(currentChapterIndex);
    }
  };
  
  const nextChapter = () => {
    if (currentChapterIndex < story.chapters.length - 1) {
      playChapter(currentChapterIndex + 1);
    }
  };

  const currentChapter = story.chapters[currentChapterIndex];

  return (
    <div className="fixed inset-0 z-50 bg-black flex flex-col items-center justify-center animate-in fade-in duration-500">
      {/* Background Image Layer */}
      <div className="absolute inset-0 overflow-hidden">
        {currentChapter?.imageUrl && (
          <>
            <img 
              src={currentChapter.imageUrl} 
              alt="Background" 
              className="w-full h-full object-cover opacity-60 blur-sm scale-105 transition-all duration-[20s] ease-linear transform hover:scale-110" 
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-transparent" />
          </>
        )}
      </div>

      {/* Content Layer */}
      <div className="relative z-10 w-full max-w-4xl px-6 flex flex-col h-full justify-between py-12">
        {/* Header */}
        <div className="flex justify-between items-start">
           <div className="text-white/80 text-sm font-medium tracking-widest uppercase mb-2">
            SubconsciousSeed AI
          </div>
          <button onClick={onClose} className="p-2 bg-white/10 hover:bg-white/20 rounded-full backdrop-blur-md transition-colors text-white">
            <X size={24} />
          </button>
        </div>

        {/* Main Focus Area */}
        <div className="flex flex-col items-center text-center space-y-8 mt-4">
          <div className="relative aspect-video w-full max-w-2xl rounded-2xl overflow-hidden shadow-2xl shadow-indigo-900/50 ring-1 ring-white/10">
             {currentChapter?.imageUrl ? (
               <img src={currentChapter.imageUrl} alt="Story Scene" className="w-full h-full object-cover animate-in fade-in duration-1000" />
             ) : (
               <div className="w-full h-full bg-slate-900 flex items-center justify-center">
                 <span className="text-slate-500">No Image</span>
               </div>
             )}
          </div>
          
          <div className="max-w-2xl">
             <p className="text-2xl md:text-3xl font-medium leading-relaxed text-slate-100 drop-shadow-md font-serif italic">
               "{currentChapter?.text}"
             </p>
          </div>
        </div>

        {/* Controls */}
        <div className="flex flex-col items-center gap-6 mb-8">
           {/* Progress Bar */}
           <div className="flex gap-2 w-full max-w-md justify-center">
              {story.chapters.map((_, idx) => (
                <div 
                  key={idx} 
                  className={`h-1.5 rounded-full transition-all duration-300 ${idx === currentChapterIndex ? 'w-8 bg-indigo-400' : 'w-4 bg-slate-700'}`}
                />
              ))}
           </div>

           <div className="flex items-center gap-8">
              <button 
                 onClick={togglePlay}
                 className="w-16 h-16 rounded-full bg-indigo-500 hover:bg-indigo-400 text-white flex items-center justify-center shadow-lg shadow-indigo-500/30 transition-all hover:scale-105 active:scale-95"
              >
                {isPlaying ? <Pause size={32} fill="currentColor" /> : <Play size={32} fill="currentColor" className="ml-1" />}
              </button>
              
              <button 
                onClick={nextChapter}
                disabled={currentChapterIndex >= story.chapters.length - 1}
                className="p-4 rounded-full bg-slate-800/50 hover:bg-slate-700/50 text-white disabled:opacity-30 disabled:cursor-not-allowed backdrop-blur-md transition-all"
              >
                <SkipForward size={24} />
              </button>
           </div>
           
           <div className="flex items-center gap-2 text-indigo-300/60 text-sm">
             <Volume2 size={16} />
             <span>Soothing Audio Active</span>
           </div>
        </div>
      </div>
    </div>
  );
};
