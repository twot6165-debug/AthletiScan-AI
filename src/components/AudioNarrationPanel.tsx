import React, { useState, useEffect, useRef } from "react";
import { 
  Volume2, VolumeX, Play, Pause, Square, 
  Settings, Sliders, ChevronDown, Check, Globe 
} from "lucide-react";
import { PlayReport } from "../types";

interface AudioNarrationPanelProps {
  report: PlayReport;
  currentLanguage: string; // e.g. "English", "Spanish", "French", "German", "Japanese"
}

export default function AudioNarrationPanel({ report, currentLanguage }: AudioNarrationPanelProps) {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoice, setSelectedVoice] = useState<SpeechSynthesisVoice | null>(null);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [rate, setRate] = useState<number>(1.0);
  const [pitch, setPitch] = useState<number>(1.0);
  const [readSection, setReadSection] = useState<string>("all");
  const [showSettings, setShowSettings] = useState<boolean>(false);
  const [supported, setSupported] = useState<boolean>(true);
  
  const synthRef = useRef<SpeechSynthesis | null>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  // Initialize synthesis and load voices
  useEffect(() => {
    if (typeof window !== "undefined" && window.speechSynthesis) {
      synthRef.current = window.speechSynthesis;
      setSupported(true);
      
      const loadVoices = () => {
        const availableVoices = window.speechSynthesis.getVoices();
        setVoices(availableVoices);
        
        // Try to pre-select a voice that matches the current language
        const langMap: Record<string, string[]> = {
          "english": ["en-US", "en-GB", "en"],
          "spanish": ["es-ES", "es-MX", "es"],
          "french": ["fr-FR", "fr"],
          "german": ["de-DE", "de"],
          "japanese": ["ja-JP", "ja"],
          "portuguese": ["pt-BR", "pt-PT", "pt"],
          "italian": ["it-IT", "it"],
          "chinese": ["zh-CN", "zh-TW", "zh"],
          "tagalog": ["fil-PH", "fil", "tl-PH", "tl"]
        };

        const targetLang = currentLanguage.toLowerCase();
        const preferredTags = langMap[targetLang] || ["en"];
        
        // Score voices based on language code contains preferred tags
        let bestMatch: SpeechSynthesisVoice | null = null;
        for (const tag of preferredTags) {
          const match = availableVoices.find(voice => 
            voice.lang.toLowerCase().includes(tag.toLowerCase())
          );
          if (match) {
            bestMatch = match;
            break;
          }
        }
        
        // Fallback to default voice or first available
        if (!bestMatch && availableVoices.length > 0) {
          bestMatch = availableVoices.find(voice => voice.default) || availableVoices[0];
        }
        
        setSelectedVoice(bestMatch || null);
      };

      loadVoices();
      if (window.speechSynthesis.addEventListener) {
        window.speechSynthesis.addEventListener("voiceschanged", loadVoices);
      } else {
        window.speechSynthesis.onvoiceschanged = loadVoices;
      }
    } else {
      setSupported(false);
    }

    return () => {
      if (synthRef.current) {
        synthRef.current.cancel();
      }
    };
  }, [currentLanguage]);

  // Clean stop on component unmount or report change
  useEffect(() => {
    handleStop();
  }, [report]);

  // Generate transcription text according to section selection
  const getNarrationText = (): string => {
    const header = `Verdict: ${report.verdict === "VIOLATION" ? "Rule violation committed" : "Clean good play"}. Official call is ${report.call || "Unspecified"}.`;
    const citation = report.ruleCitation ? `Cited article: ${report.ruleCitation}.` : "";
    const summary = report.summary ? `Summary of play actions: ${report.summary}` : "";
    const analysis = report.rulingExplanation ? `Full officiating analysis: ${report.rulingExplanation}` : "";
    const refGuide = report.refereeInstructions ? `Sight lines guide: ${report.refereeInstructions}` : "";
    const coaching = report.coachingAdvice ? `Coaching feedback: ${report.coachingAdvice}` : "";

    switch (readSection) {
      case "verdict":
        return `${header} ${citation}`;
      case "ruling":
        return `${header} ${analysis}`;
      case "guidelines":
        return `${refGuide} ${coaching}`;
      case "all":
      default:
        return `${header} ${citation} ${summary} ${analysis} ${refGuide} ${coaching}`;
    }
  };

  // Trigger Speech
  const handleSpeak = () => {
    if (!supported || !synthRef.current) return;

    // If currently paused, resume instead of starting new
    if (isPaused) {
      synthRef.current.resume();
      setIsPaused(false);
      setIsSpeaking(true);
      return;
    }

    // Cancel any previous speech
    synthRef.current.cancel();

    const textToSpeak = getNarrationText();
    if (!textToSpeak) return;

    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    utteranceRef.current = utterance;

    if (selectedVoice) {
      utterance.voice = selectedVoice;
    }
    
    utterance.rate = rate;
    utterance.pitch = pitch;

    utterance.onstart = () => {
      setIsSpeaking(true);
      setIsPaused(false);
    };

    utterance.onend = () => {
      setIsSpeaking(false);
      setIsPaused(false);
    };

    utterance.onerror = () => {
      setIsSpeaking(false);
      setIsPaused(false);
    };

    synthRef.current.speak(utterance);
  };

  const handlePause = () => {
    if (synthRef.current && isSpeaking) {
      synthRef.current.pause();
      setIsPaused(true);
    }
  };

  const handleStop = () => {
    if (synthRef.current) {
      synthRef.current.cancel();
      setIsSpeaking(false);
      setIsPaused(false);
    }
  };

  if (!supported) {
    return (
      <div className="bg-zinc-50 border border-zinc-200/60 rounded-xl p-3.5 text-zinc-500 text-[10.5px]">
        <VolumeX className="w-4 h-4 text-zinc-400 mb-1" />
        Vocal commentary service is not supported by your current browser environment. Try Chrome or Safari.
      </div>
    );
  }

  return (
    <div className="bg-[#0b0c11]/80 border border-zinc-800/80 rounded-2xl p-4 flex flex-col gap-3.5 shadow-lg">
      {/* Widget Header */}
      <div className="flex items-center justify-between gap-2.5">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-amber-500/10 text-amber-400 rounded-lg flex items-center justify-center border border-amber-500/20">
            <Volume2 className="w-3.5 h-3.5 animate-pulse" />
          </div>
          <div>
            <h5 className="text-[11.5px] font-bold font-display text-white tracking-tight leading-none">
              Audio Referee Desk
            </h5>
            <span className="text-[9px] font-mono text-zinc-500 font-bold uppercase tracking-widest block mt-0.5">
              Multilingual Narrative Speech
            </span>
          </div>
        </div>

        {/* Waves Animation if active speaking */}
        {isSpeaking && !isPaused && (
          <div className="flex items-end gap-0.5 h-4 px-1.5 py-0.5 bg-emerald-950/40 rounded-md border border-emerald-900/30">
            <div className="w-[2px] h-1.5 bg-emerald-500 rounded-full animate-[bounce_0.6s_infinite_100ms]" />
            <div className="w-[2px] h-3 bg-emerald-500 rounded-full animate-[bounce_0.6s_infinite_200ms]" />
            <div className="w-[2px] h-2 bg-emerald-500 rounded-full animate-[bounce_0.6s_infinite_300ms]" />
            <div className="w-[2px] h-3.5 bg-emerald-500 rounded-full animate-[bounce_0.6s_infinite_400ms]" />
            <div className="w-[2px] h-1 bg-emerald-500 rounded-full animate-[bounce_0.6s_infinite_50ms]" />
          </div>
        )}
      </div>

      {/* Primary Narrator Actions */}
      <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
        {/* Play / Pause Toggle Button */}
        <button
          onClick={isSpeaking && !isPaused ? handlePause : handleSpeak}
          className={`flex-1 sm:flex-initial px-3.5 py-1.5 rounded-lg font-sans font-bold text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-xs ${
            isSpeaking && !isPaused
              ? "bg-amber-600 hover:bg-amber-750 text-zinc-950"
              : "bg-amber-500 hover:bg-amber-400 text-zinc-950"
          }`}
          title={isSpeaking && !isPaused ? "Pause commentary" : "Play vocal explanation"}
        >
          {isSpeaking && !isPaused ? (
            <>
              <Pause className="w-3.5 h-3.5 fill-current" />
              Pause Voice
            </>
          ) : (
            <>
              <Play className="w-3.5 h-3.5 fill-current" />
              {isPaused ? "Resume Voice" : "Listen to Play"}
            </>
          )}
        </button>

        {/* Clear/Stop Button */}
        {(isSpeaking || isPaused) && (
          <button
            onClick={handleStop}
            className="px-3 py-1.5 bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-zinc-300 rounded-lg font-sans text-xs flex items-center justify-center gap-1 shrink-0 transition-colors"
            title="Stop narration"
          >
            <Square className="w-3 h-3 fill-current" />
            Stop
          </button>
        )}

        {/* Section Target Select */}
        <div className="flex-1 min-w-[130px] relative">
          <select
            value={readSection}
            onChange={(e) => {
              setReadSection(e.target.value);
              if (isSpeaking || isPaused) {
                // Restart with new paragraph context
                setTimeout(() => handleSpeak(), 150);
              }
            }}
            className="w-full text-xs bg-zinc-950 border border-zinc-805 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-amber-500 text-zinc-200 font-sans cursor-pointer appearance-none pr-8"
          >
            <option value="all">📚 Full Comprehensive Guide</option>
            <option value="verdict">⚖️ Decision & Rule Citation</option>
            <option value="ruling">🔬 Complete Officiating Breakdowns</option>
            <option value="guidelines">👁️ Sight Lines & Coaching Advice</option>
          </select>
          <div className="absolute right-2 pt-0.5 top-1/2 -translate-y-1/2 pointer-events-none text-zinc-500">
            <ChevronDown className="w-3.5 h-3.5" />
          </div>
        </div>

        {/* Settings toggle */}
        <button
          onClick={() => setShowSettings(!showSettings)}
          className={`p-2 rounded-lg border transition-colors cursor-pointer ${
            showSettings 
              ? "bg-[#181920] text-white border-zinc-700" 
              : "bg-zinc-900 text-zinc-400 border-zinc-800 hover:bg-zinc-800 hover:text-white"
          }`}
          title="Adjust voice voice parameters"
        >
          <Sliders className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Voice Selection & Parameters Drawer */}
      {showSettings && (
        <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-3.5 flex flex-col gap-3 text-xs shadow-md animate-fadeIn">
          {/* Custom Voice Match indicator */}
          <div className="flex items-center justify-between border-b border-dashed border-zinc-800 pb-2 flex-wrap gap-1">
            <span className="text-[10px] uppercase font-mono font-bold tracking-widest text-zinc-500">
              Voice settings configured
            </span>
            <span className="text-[10.5px] font-sans font-bold text-zinc-300 bg-zinc-900 px-2 py-0.5 rounded-md border border-zinc-800 flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5 text-amber-500" />
              Lang: {currentLanguage}
            </span>
          </div>

          {/* System voice dropdown */}
          <div className="flex flex-col gap-1">
            <label className="font-mono font-bold text-[10px] uppercase tracking-wider text-zinc-500">
              System Accent Voice
            </label>
            <div className="relative">
              <select
                value={selectedVoice?.name || ""}
                onChange={(e) => {
                  const name = e.target.value;
                  const chosen = voices.find(v => v.name === name);
                  if (chosen) setSelectedVoice(chosen);
                }}
                className="w-full text-xs bg-zinc-900 border border-zinc-800 rounded-lg px-2 py-1.5 focus:outline-none text-white font-sans cursor-pointer focus:border-amber-500"
              >
                {voices.length === 0 ? (
                  <option>Loading system voices...</option>
                ) : (
                  voices.map((v, i) => (
                    <option key={i} value={v.name} className="bg-zinc-950 text-white text-xs">
                      {v.name} ({v.lang}) {v.localService ? "[Offline]" : ""}
                    </option>
                  ))
                )}
              </select>
            </div>
          </div>

          {/* Speed & Pitch Control */}
          <div className="grid grid-cols-2 gap-3.5">
            {/* Speed Rate */}
            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between text-[10px] text-zinc-500 font-bold uppercase tracking-wider">
                <span>Speed</span>
                <span className="font-mono text-amber-500">{rate}x</span>
              </div>
              <input
                type="range"
                min="0.5"
                max="2.0"
                step="0.1"
                value={rate}
                onChange={(e) => setRate(parseFloat(e.target.value))}
                className="w-full h-1 bg-zinc-805 rounded-lg appearance-none cursor-pointer accent-amber-500"
              />
            </div>

            {/* Voice Pitch */}
            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between text-[10px] text-zinc-500 font-bold uppercase tracking-wider">
                <span>Pitch</span>
                <span className="font-mono text-amber-500">{pitch}</span>
              </div>
              <input
                type="range"
                min="0.5"
                max="1.5"
                step="0.1"
                value={pitch}
                onChange={(e) => setPitch(parseFloat(e.target.value))}
                className="w-full h-1 bg-zinc-805 rounded-lg appearance-none cursor-pointer accent-amber-500"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
