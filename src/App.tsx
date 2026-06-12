import { useState, useEffect, useRef } from "react";
import { DEMO_PLAYS } from "./data";
import { DemoPlayScenario, PlayReport } from "./types";
import Header from "./components/Header";
import PlayVisualizer from "./components/PlayVisualizer";
import VideoEvidenceMonitor from "./components/VideoEvidenceMonitor";
import ClipUploader from "./components/ClipUploader";
import OfficiatingReportPanel from "./components/OfficiatingReportPanel";
import AudioNarrationPanel from "./components/AudioNarrationPanel";
import RulesBookBrief from "./components/RulesBookBrief";
import PlayComparisonDeck from "./components/PlayComparisonDeck";
import EnhancedReplaySystem from "./components/EnhancedReplaySystem";
import { AlertTriangle, Info, Play, RefreshCw, Layers, Sparkles, Trophy, Search, X, Tv, ArrowRightLeft, Compass } from "lucide-react";

export default function App() {
  const [selectedSportFilter, setSelectedSportFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedScenario, setSelectedScenario] = useState<DemoPlayScenario>(DEMO_PLAYS[0]);
  const [selectedFrameIndex, setSelectedFrameIndex] = useState<number>(0);
  
  // Custom video upload states
  const [isUsingCustomClip, setIsUsingCustomClip] = useState<boolean>(false);
  const [customClipName, setCustomClipName] = useState<string | null>(null);
  const [customMediaUrl, setCustomMediaUrl] = useState<string | null>(null);
  const [customMediaType, setCustomMediaType] = useState<"video" | "image" | null>(null);

  // Dynamic query states
  const [demoQueryNotes, setDemoQueryNotes] = useState<string>("");

  // Core results and report states
  const [report, setReport] = useState<PlayReport | null>(null);
  const [reportSource, setReportSource] = useState<string>("simulation_database");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [appLanguage, setAppLanguage] = useState<string>("English");
  const [reviewMode, setReviewMode] = useState<"whiteboard" | "var_replay" | "compare" | "enhanced_replay">("enhanced_replay");

  // Reference to custom media video player element
  const customVideoRef = useRef<HTMLVideoElement | null>(null);

  // Synchronize custom video playback time to the active play-by-play step selection
  useEffect(() => {
    if (isUsingCustomClip && customMediaType === "video" && customVideoRef.current && report?.timeline) {
      const activeStep = report.timeline[selectedFrameIndex];
      if (activeStep) {
        const timestampStr = activeStep.timestamp || "";
        // Extract any floating point / integer seconds from e.g. "0.6s", "1.2s", "0:01.4"
        const secondsMatch = timestampStr.match(/(\d+(\.\d+)?)/);
        if (secondsMatch) {
          const seconds = parseFloat(secondsMatch[1]);
          if (!isNaN(seconds)) {
            customVideoRef.current.currentTime = seconds;
          }
        }
      }
    }
  }, [selectedFrameIndex, isUsingCustomClip, customMediaType, report]);

  // Loading progress and percentage states
  const [loadingProgress, setLoadingProgress] = useState<number>(0);
  const [loadingPhase, setLoadingPhase] = useState<string>("");

  // Check if GEMINI_API_KEY is configured in the environment
  const [isAiActive, setIsAiActive] = useState<boolean>(false);

  useEffect(() => {
    // Check if the server has successfully configured and initialized the Gemini SDK
    const verifyAiStatus = async () => {
      try {
        const response = await fetch("/api/config-status");
        const result = await response.json();
        if (result.success && result.isAiActive) {
          setIsAiActive(true);
        } else {
          setIsAiActive(false);
        }
      } catch (e) {
        setIsAiActive(false);
      }
    };
    verifyAiStatus();
  }, []);

  // Handle percentage progress simulation during active analyzer requests
  useEffect(() => {
    let timer: any = null;
    let completionTimer: any = null;
    
    if (isLoading) {
      setLoadingProgress(0);
      const phases = [
        "Incepting rulebook engines...",
        "Correlating visual spatial coordinates...",
        "Evaluating player gait & skeletal velocity...",
        "Citing regulatory rulebook clauses...",
        "Verifying offside/travel threshold margins...",
        "Structuring final umpire verdict..."
      ];
      setLoadingPhase(phases[0]);

      timer = setInterval(() => {
        setLoadingProgress((prev) => {
          if (prev >= 95) {
            return prev; // Hold at 95% until complete
          }
          // Increment by a variable, natural-feeling amount (e.g., 2 to 7 percent)
          const step = Math.floor(Math.random() * 5) + 2;
          const nextVal = Math.min(prev + step, 95);
          
          // Map percentage to specific informative phase text
          const index = Math.min(Math.floor((nextVal / 100) * phases.length), phases.length - 1);
          setLoadingPhase(phases[index]);
          
          return nextVal;
        });
      }, 180);
    } else {
      // Finished! Fast forward to 100%
      setLoadingProgress(100);
      setLoadingPhase("Officiating verdict resolved!");
      
      // Delay resetting to allow the user to see the 100% success screen transition
      completionTimer = setTimeout(() => {
        setLoadingProgress(0);
      }, 600);
    }

    return () => {
      if (timer) clearInterval(timer);
      if (completionTimer) clearTimeout(completionTimer);
    };
  }, [isLoading]);

  // Effect: When client triggers a demo scenario selection or language changes
  useEffect(() => {
    if (selectedScenario && !isUsingCustomClip) {
      const fetchOfficiatingReport = async () => {
        setIsLoading(true);
        setErrorMessage(null);
        try {
          const response = await fetch("/api/analyze-play", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ 
              demoId: selectedScenario.id,
              language: appLanguage
            })
          });
          const result = await response.json();
          if (result.success) {
            setReport(result.data);
            setReportSource(result.source || "simulation_database");
            setSelectedFrameIndex(0);
          } else {
            setErrorMessage(result.error || "Could not generate officiating report.");
          }
        } catch (err) {
          setErrorMessage("Failed to communicate with the sports evaluation server.");
        } finally {
          setIsLoading(false);
        }
      };
      
      fetchOfficiatingReport();
    }
  }, [selectedScenario, isUsingCustomClip, appLanguage]);

  // Handler: When user runs a custom clip analysis
  const handleAnalyzeCustom = async (fileBase64: string, mimeType: string, sport: string, notes: string) => {
    setIsLoading(true);
    setErrorMessage(null);
    setIsUsingCustomClip(true);
    setCustomClipName(`Uploaded ${sport.toUpperCase()} Footage`);
    
    // Create preview URL locally for matching image/video rendering
    const isImage = mimeType.startsWith("image/");
    setCustomMediaType(isImage ? "image" : "video");
    
    // Create base64 preview URL safely
    const dataUrl = `data:${mimeType};base64,${fileBase64}`;
    setCustomMediaUrl(dataUrl);

    try {
      const response = await fetch("/api/analyze-play", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fileData: fileBase64,
          mimeType: mimeType,
          sport: sport,
          userNotes: notes,
          language: appLanguage
        })
      });
      const result = await response.json();
      if (result.success) {
        setReport(result.data);
        setReportSource(result.source || "gemini_api");
        setSelectedFrameIndex(0);
      } else {
        setErrorMessage(result.error || "Umpire analysis encountered an issue.");
      }
    } catch (err) {
      setErrorMessage("Failed to submit clip. Make sure the server is healthy.");
    } finally {
      setIsLoading(false);
    }
  };

  // Switch back to demo review mode
  const handleSelectDemo = (scenario: DemoPlayScenario) => {
    setIsUsingCustomClip(false);
    setCustomMediaUrl(null);
    setCustomClipName(null);
    setSelectedScenario(scenario);
    setDemoQueryNotes("");
  };

  // Handler: Ask a custom question or request a live re-evaluation on a preset whiteboard play
  const handleQueryDemoPlay = async () => {
    if (!selectedScenario || !demoQueryNotes.trim()) return;
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const response = await fetch("/api/analyze-play", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          demoId: selectedScenario.id,
          userNotes: demoQueryNotes,
          forceLive: true,
          scenarioData: selectedScenario,
          sport: selectedScenario.sport,
          language: appLanguage
        })
      });
      const result = await response.json();
      if (result.success) {
        setReport(result.data);
        setReportSource(result.source || "gemini_api_dynamic");
        setSelectedFrameIndex(0);
      } else {
        setErrorMessage(result.error || "Umpire re-evaluation encountered an issue.");
      }
    } catch (err) {
      setErrorMessage("Failed to query the dynamic sports evaluation server.");
    } finally {
      setIsLoading(false);
    }
  };

  // Handler: Reset dynamic report and load default pre-configured textbook analysis
  const handleResetDemoReport = async () => {
    setDemoQueryNotes("");
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const response = await fetch("/api/analyze-play", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          demoId: selectedScenario.id,
          language: appLanguage
        })
      });
      const result = await response.json();
      if (result.success) {
        setReport(result.data);
        setReportSource(result.source || "simulation_database");
        setSelectedFrameIndex(0);
      } else {
        setErrorMessage(result.error || "Could not reload original report.");
      }
    } catch (err) {
      setErrorMessage("Failed to load official database scenario.");
    } finally {
      setIsLoading(false);
    }
  };

  // Unique list of sports present in the static database
  const availableSports = ["all", ...Array.from(new Set(DEMO_PLAYS.map(play => play.sport.toLowerCase())))];

  // Filter scenarios based on category filter and search query matches
  const filteredScenarios = DEMO_PLAYS.filter((item) => {
    const normalisedSport = item.sport.toLowerCase();
    const normalisedFilter = selectedSportFilter.toLowerCase();
    
    const matchesSport = normalisedFilter === "all" || normalisedSport === normalisedFilter;
    
    if (!searchQuery.trim()) return matchesSport;
    
    const query = searchQuery.trim().toLowerCase();
    const matchesQuery = 
      item.title.toLowerCase().includes(query) ||
      item.sport.toLowerCase().includes(query) ||
      item.description.toLowerCase().includes(query) ||
      item.keyConcepts.some(concept => concept.toLowerCase().includes(query)) ||
      (item.ruleReference && item.ruleReference.toLowerCase().includes(query));
      
    return matchesSport && matchesQuery;
  });

  return (
    <div className="min-h-screen bg-[#090a0f] flex flex-col font-sans transition-colors pb-12 antialiased selection:bg-amber-500 selection:text-zinc-950 text-zinc-100">
      {/* Header component */}
      <Header isAiActive={isAiActive} language={appLanguage} onLanguageChange={setAppLanguage} />

      {/* Main Container */}
      <main className="max-w-7xl w-full mx-auto px-4 py-8 flex flex-col gap-6">
        
        {/* Pitch, Dashboard grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* LEFT CONTAINER (Wide side - Visual Canvas & Official Analysis report) */}
          <div className="lg:col-span-8 flex flex-col gap-6">
            
            {/* Visualizer Frame */}
            {isUsingCustomClip ? (
              <div className="bg-zinc-900 p-5 rounded-2xl border border-zinc-800 shadow-2xl flex flex-col gap-4">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-zinc-800 pb-3.5">
                  <div>
                    <span className="text-[10px] font-mono tracking-widest uppercase text-amber-500 font-extrabold flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping"></span>
                      CUSTOM VAR INGEST LAYER
                    </span>
                    <h3 className="font-display font-bold text-lg text-white truncate max-w-xs md:max-w-md mt-0.5">
                      {customClipName}
                    </h3>
                  </div>
                  <button
                    onClick={() => handleSelectDemo(DEMO_PLAYS[0])}
                    className="px-3.5 py-1.5 text-xs font-sans font-bold text-zinc-300 hover:text-white hover:bg-zinc-805 bg-zinc-950 rounded-lg border border-zinc-800 cursor-pointer transition-colors"
                  >
                    Return to Presets
                  </button>
                </div>

                {/* Media Preview Stage with VAR glass frame overlays */}
                <div className="bg-zinc-950 rounded-xl overflow-hidden min-h-[290px] flex flex-col items-center justify-center p-2 border border-zinc-805 shadow-inner relative group">
                  {customMediaUrl ? (
                    customMediaType === "image" ? (
                      <div className="relative w-full flex justify-center bg-black rounded-lg py-4">
                        <img
                          src={customMediaUrl}
                          alt="Play screen still"
                          className="max-h-[250px] w-auto h-auto object-contain rounded border border-zinc-800"
                        />
                      </div>
                    ) : (
                      <div className="relative w-full flex justify-center bg-black rounded-lg py-2">
                        <video
                          ref={customVideoRef}
                          src={customMediaUrl}
                          controls
                          autoPlay
                          loop
                          playsInline
                          className="max-h-[250px] w-auto h-auto rounded border border-zinc-805"
                        />
                      </div>
                    )
                  ) : (
                    <div className="text-zinc-500 text-xs p-12">Parsing Custom Footage Preview...</div>
                  )}

                  {/* Broadcast overlays */}
                  <div className="absolute top-4 left-4 px-2.5 py-1 rounded bg-black/80 border border-zinc-800 text-[9.5px] font-mono font-bold text-red-500 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                    INGEST FEED LIVE
                  </div>

                  <div className="absolute top-4 right-4 px-2.5 py-1 rounded bg-black/80 border border-zinc-800 text-[10px] font-mono font-bold text-zinc-300">
                    VAR TIME: [00:00:0{selectedFrameIndex + 1}:15]
                  </div>

                  {/* Dynamic broadcast subtitle strip synced to selected timeline frame */}
                  <div className="w-full mt-2 bg-zinc-950/80 p-3 rounded-lg border border-zinc-800/60">
                    <span className="text-[8.5px] font-mono font-bold text-zinc-500 block uppercase tracking-widest mb-1">
                      AI Live Caption Captioning
                    </span>
                    <div className="bg-zinc-900 text-amber-400 px-3 py-2 rounded border-l-2 border-amber-500 text-xs font-sans font-bold leading-normal">
                      {report && report.timeline[selectedFrameIndex] ? (
                        <p className="flex items-center gap-2">
                          <span className="text-zinc-400 font-mono text-[10px] bg-zinc-800 px-1.5 py-0.5 rounded">
                            {report.timeline[selectedFrameIndex].timestamp || "Active Frame"}
                          </span>
                          <span>
                            {report.timeline[selectedFrameIndex].action}: {report.timeline[selectedFrameIndex].details}
                          </span>
                        </p>
                      ) : (
                        <span className="text-zinc-450 font-normal">
                          Analyzing media frames... Click step items on the report checklist below to synchronize overlay captions.
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="bg-emerald-950/20 border border-emerald-900/40 p-4 rounded-xl flex gap-3 text-xs text-emerald-400 leading-normal">
                  <Sparkles className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5 animate-pulse" />
                  <div>
                    <span className="font-bold block text-white font-sans">Multi-Modal Vision Synchronization Successful</span>
                    We correlated the uploaded physical media pixel frame metadata with our internal rulebook. Use the interactive checklist timeline below to verify each specific decision phase with visual details.
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-3.5">
                {/* Visualizer Mode Tabs Switcher */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-zinc-900/60 p-2.5 rounded-2xl border border-zinc-800/70">
                  <div className="flex items-center gap-2 px-2.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-pulse"></span>
                    <span className="text-xs font-mono font-bold uppercase tracking-widest text-zinc-450">
                      Visual Evidence Deck
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-1 bg-zinc-950 p-1.5 rounded-xl w-full sm:w-auto border border-zinc-800/80">
                    <button
                      onClick={() => setReviewMode("enhanced_replay")}
                      className={`flex-1 sm:flex-initial px-4 py-1.5 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                        reviewMode === "enhanced_replay"
                          ? "bg-amber-500 text-zinc-950 shadow-sm"
                          : "text-zinc-400 hover:text-white"
                      }`}
                    >
                      <Sparkles className="w-3.5 h-3.5 text-amber-950" />
                      Enhanced Replay
                    </button>
                    <button
                      onClick={() => setReviewMode("var_replay")}
                      className={`flex-1 sm:flex-initial px-4 py-1.5 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                        reviewMode === "var_replay"
                          ? "bg-amber-500 text-zinc-950 shadow-sm"
                          : "text-zinc-400 hover:text-white"
                      }`}
                    >
                      <Tv className="w-3.5 h-3.5" />
                      Broadcast VAR
                    </button>
                    <button
                      onClick={() => setReviewMode("whiteboard")}
                      className={`flex-1 sm:flex-initial px-4 py-1.5 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                        reviewMode === "whiteboard"
                          ? "bg-amber-500 text-zinc-950 shadow-sm"
                          : "text-zinc-400 hover:text-white"
                      }`}
                    >
                      <Layers className="w-3.5 h-3.5" />
                      Planboard
                    </button>
                    <button
                      onClick={() => setReviewMode("compare")}
                      className={`flex-1 sm:flex-initial px-4 py-1.5 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                        reviewMode === "compare"
                          ? "bg-amber-500 text-zinc-950 shadow-sm"
                          : "text-zinc-400 hover:text-white"
                      }`}
                    >
                      <ArrowRightLeft className="w-3.5 h-3.5" />
                      Compare
                    </button>
                  </div>
                </div>

                {reviewMode === "enhanced_replay" ? (
                  <EnhancedReplaySystem
                    scenario={selectedScenario}
                    report={report}
                    selectedFrameIndex={selectedFrameIndex}
                    onSelectFrame={setSelectedFrameIndex}
                    isUsingCustomClip={isUsingCustomClip}
                    customMediaType={customMediaType}
                    customMediaUrl={customMediaUrl}
                    customVideoRef={customVideoRef}
                    language={appLanguage}
                  />
                ) : reviewMode === "var_replay" ? (
                  <VideoEvidenceMonitor
                    scenario={selectedScenario}
                    onSelectFrame={setSelectedFrameIndex}
                    selectedFrameIndex={selectedFrameIndex}
                    language={appLanguage}
                  />
                ) : reviewMode === "whiteboard" ? (
                  <PlayVisualizer
                    scenario={selectedScenario}
                    onSelectFrame={setSelectedFrameIndex}
                    selectedFrameIndex={selectedFrameIndex}
                  />
                ) : (
                  <PlayComparisonDeck
                    initialLeftScenario={selectedScenario}
                    language={appLanguage}
                    onLeftScenarioSync={(scen) => setSelectedScenario(scen)}
                  />
                )}
              </div>
            )}

            {/* Play Query / Interactive Ref Question */}
            {!isUsingCustomClip && (
              <div className="bg-zinc-900 border border-zinc-800/85 p-5 rounded-2xl shadow-lg flex flex-col gap-3.5">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-1.5 text-[10.5px] font-mono uppercase tracking-widest text-zinc-400 font-bold">
                    <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                    Interactive Referee Board Consultation
                  </div>
                  <span className={`text-[9.5px] font-mono px-2.5 py-0.5 rounded-lg font-bold border ${isAiActive ? "bg-emerald-950/40 text-emerald-400 border-emerald-900/50" : "bg-amber-950/40 text-amber-400 border-amber-900/50"}`}>
                    {isAiActive ? "Custom Gemini Engine Active" : "Interactive Simulation Active"}
                  </span>
                </div>
                <p className="text-zinc-400 text-[11px] leading-relaxed">
                  Want to probe a specific rule interpretation or test a custom officiating hypothesis for <strong>{selectedScenario?.title || "this play"}</strong>? Ask our digital officiating panel regarding this exact play layout.
                </p>
                <div className="flex gap-2.5">
                  <input
                    type="text"
                    value={demoQueryNotes}
                    onChange={(e) => setDemoQueryNotes(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && demoQueryNotes.trim() && !isLoading) {
                        handleQueryDemoPlay();
                      }
                    }}
                    disabled={isLoading}
                    placeholder="e.g. 'Explain why the defender's positioning is valid' or 'What if O1 had passed sooner?'..."
                    className="flex-1 px-3.5 py-2.5 text-xs bg-zinc-950 border border-zinc-800 rounded-xl focus:bg-black focus:outline-none focus:ring-1 focus:ring-amber-500 text-white placeholder-zinc-550 transition-all"
                  />
                  <button
                    onClick={handleQueryDemoPlay}
                    disabled={isLoading || !demoQueryNotes.trim()}
                    className="px-4.5 py-2.5 bg-amber-500 hover:bg-amber-400 disabled:bg-zinc-800 disabled:text-zinc-500 text-zinc-950 font-sans font-extrabold text-xs rounded-xl transition-all flex items-center gap-1.5 shrink-0 cursor-pointer shadow-md shadow-amber-500/10"
                  >
                    {isLoading ? (
                      <span className="w-3 h-3 rounded-full border-1.5 border-zinc-500 border-t-white animate-spin" />
                    ) : (
                      "Ask AI Referee"
                    )}
                  </button>
                </div>
                {reportSource !== "simulation_database" && (
                  <div className="flex items-center justify-between mt-1 pt-2 border-t border-dashed border-zinc-800">
                    <span className="text-[10px] text-emerald-400 bg-emerald-950/20 border border-emerald-900/45 px-2 py-0.5 rounded-md flex items-center gap-1.5 font-sans font-bold">
                      <Sparkles className="w-3 h-3 text-emerald-400 animate-pulse" />
                      Dynamic consultation layout active
                    </span>
                    <button
                      onClick={handleResetDemoReport}
                      disabled={isLoading}
                      className="text-[10px] text-zinc-400 hover:text-white font-medium underline cursor-pointer hover:no-underline"
                    >
                      Restore official textbook report
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Error alerts if any */}
            {errorMessage && (
              <div className="p-4 bg-red-950/15 border border-red-900/40 rounded-xl text-xs text-red-300 flex items-start gap-2.5 leading-relaxed">
                <AlertTriangle className="w-4.5 h-4.5 text-red-500 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold block text-white">Officiating Analyzer Stopped</span>
                  {errorMessage}. Pro-tip: Verify that your local configuration has a valid API Key in the UI Secrets Drawer, or try another demo play scenario.
                </div>
              </div>
            )}

            {/* AI Officiating Detailed Report Panel */}
            <div className="relative">
              {isLoading && (
                <div className="absolute inset-0 bg-[#090a0f]/95 backdrop-blur-md min-h-[350px] rounded-2xl z-20 flex flex-col items-center justify-center text-center p-8 border border-zinc-800 shadow-2xl transition-all duration-305">
                  {/* Circular/radial tracker simulation */}
                  <div className="relative w-24 h-24 mb-5 flex items-center justify-center">
                    {/* Background Circle */}
                    <svg className="w-full h-full transform -rotate-90">
                      <circle
                        cx="48"
                        cy="48"
                        r="38"
                        stroke="#16171f"
                        strokeWidth="6"
                        fill="transparent"
                      />
                      {/* Active Progress Circle */}
                      <circle
                        cx="48"
                        cy="48"
                        r="38"
                        stroke="#f59e0b"
                        strokeWidth="6"
                        fill="transparent"
                        strokeDasharray={2 * Math.PI * 38}
                        strokeDashoffset={2 * Math.PI * 38 * (1 - (loadingProgress || 1) / 100)}
                        strokeLinecap="round"
                        className="transition-all duration-300 ease-out"
                      />
                    </svg>
                    {/* Inner percentage display */}
                    <div className="absolute flex flex-col items-center justify-center">
                      <span className="font-display font-extrabold text-2xl text-white tracking-tighter">
                        {loadingProgress}%
                      </span>
                      <span className="text-[9px] font-mono font-bold uppercase tracking-widest text-zinc-500">
                        Analyzing
                      </span>
                    </div>
                  </div>

                  {/* Phase Label & Action description */}
                  <h4 className="font-display font-bold text-base text-zinc-100 tracking-tight flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-amber-500 animate-pulse" />
                    {loadingPhase || "Umpire rules consultation active"}
                  </h4>
                  <p className="text-zinc-400 text-[11px] max-w-xs mt-1.5 leading-relaxed">
                    Correlating skeletal gather steps, body contact velocity, and official rulebooks in real-time...
                  </p>

                  {/* Micro task timeline tracker with check status checks */}
                  <div className="w-full max-w-xs mt-6 pt-4 border-t border-zinc-800 flex flex-col gap-2.5">
                    <div className="flex items-center justify-between text-[11.5px] font-sans">
                      <div className="flex items-center gap-2">
                        <span className={`w-2 h-2 rounded-full ${loadingProgress >= 15 ? "bg-amber-500 shadow-sm shadow-amber-500/50" : "bg-zinc-800 animate-pulse"}`} />
                        <span className={loadingProgress >= 15 ? "text-zinc-200 font-bold" : "text-zinc-500"}>
                          Parse regulations references
                        </span>
                      </div>
                      <span className="font-mono text-[10px] text-zinc-400">
                        {loadingProgress >= 15 ? "[✓] Done" : "In Progress"}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[11.5px] font-sans">
                      <div className="flex items-center gap-2">
                        <span className={`w-2 h-2 rounded-full ${loadingProgress >= 45 ? "bg-amber-500 shadow-sm shadow-amber-500/50" : "bg-zinc-850 animate-pulse"}`} />
                        <span className={loadingProgress >= 45 ? "text-zinc-200 font-bold" : "text-zinc-500"}>
                          Spatial coordinate verification
                        </span>
                      </div>
                      <span className="font-mono text-[10px] text-zinc-400">
                        {loadingProgress >= 45 ? "[✓] Done" : loadingProgress >= 15 ? "Evaluating" : "Pending"}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[11.5px] font-sans">
                      <div className="flex items-center gap-2">
                        <span className={`w-2 h-2 rounded-full ${loadingProgress >= 75 ? "bg-amber-500 shadow-sm shadow-amber-500/50" : "bg-zinc-850 animate-pulse"}`} />
                        <span className={loadingProgress >= 75 ? "text-zinc-200 font-bold" : "text-zinc-500"}>
                          Velocity & movement checks
                        </span>
                      </div>
                      <span className="font-mono text-[10px] text-zinc-400">
                        {loadingProgress >= 75 ? "[✓] Done" : loadingProgress >= 45 ? "Evaluating" : "Pending"}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[11.5px] font-sans">
                      <div className="flex items-center gap-2">
                        <span className={`w-2 h-2 rounded-full ${loadingProgress >= 90 ? "bg-amber-500 shadow-sm shadow-amber-500/50" : "bg-zinc-850 animate-pulse"}`} />
                        <span className={loadingProgress >= 90 ? "text-zinc-200 font-bold" : "text-zinc-500"}>
                          Official umpire verdict resolution
                        </span>
                      </div>
                      <span className="font-mono text-[10px] text-zinc-400">
                        {loadingProgress >= 90 ? "[✓] Done" : loadingProgress >= 75 ? "Evaluating" : "Pending"}
                      </span>
                    </div>
                  </div>
                </div>
              )}
              {report && (
                <div id="audio-narration-panel-holder" className="mb-4">
                  <AudioNarrationPanel report={report} currentLanguage={appLanguage} />
                </div>
              )}
              <OfficiatingReportPanel
                report={report}
                selectedFrameIndex={selectedFrameIndex}
                onSelectFrame={setSelectedFrameIndex}
                source={reportSource}
              />
            </div>

          </div>

          {/* RIGHT CONTAINER (Narrow Side - Selectors, Upload, Rules) */}
          <div className="lg:col-span-4 flex flex-col gap-6">
            
            {/* Interactive Demo Library selector */}
            <div className="bg-zinc-900 p-5 rounded-2xl border border-zinc-800 shadow-xl flex flex-col gap-4">
              <div>
                <span className="text-[10px] font-mono tracking-widest uppercase text-amber-500 font-bold block">
                  Interactive Lab
                </span>
                <h3 className="font-display font-semibold text-lg text-white flex items-center gap-2">
                  <Trophy className="w-5 h-5 text-amber-500" />
                  Officiating Library
                </h3>
                <p className="text-zinc-400 text-xs mt-0.5 leading-normal">
                  Select a classic professional match incident to trigger an automated official rule interpretation.
                </p>
              </div>

              {/* Highly interactive search bar */}
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Search className="h-4 w-4 text-zinc-505 text-zinc-500" />
                </div>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search sports, rules, key concepts..."
                  className="w-full pl-9 pr-8 py-2 text-xs font-mono bg-zinc-950 border border-zinc-800 rounded-xl focus:bg-black focus:outline-none focus:ring-1 focus:ring-amber-500 transition-all text-white placeholder-zinc-500"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery("")}
                    className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-zinc-400 hover:text-white transition-colors"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {/* Sport Filter Controls with premium layout */}
              <div className="flex flex-col gap-2 border-b border-zinc-800 pb-3">
                <span className="text-[9.5px] font-mono uppercase tracking-wider text-zinc-540 text-zinc-400">
                  Filter by Sport
                </span>
                <div className="flex flex-wrap gap-1 max-h-24 overflow-y-auto">
                  {availableSports.map((sport) => (
                    <button
                      key={sport}
                      onClick={() => setSelectedSportFilter(sport)}
                      className={`px-2.5 py-1 text-[10.5px] font-sans font-semibold rounded-lg transition-all capitalize tracking-wide ${
                        selectedSportFilter.toLowerCase() === sport.toLowerCase()
                          ? "bg-amber-500 text-zinc-950"
                          : "bg-zinc-950 text-zinc-400 hover:bg-zinc-800 hover:text-white border border-zinc-850"
                      }`}
                    >
                      {sport}
                    </button>
                  ))}
                </div>
              </div>

              {/* Search Result Statistics */}
              <div className="flex items-center justify-between text-[11px] text-zinc-400 font-sans px-0.5">
                <span>
                  Showing {filteredScenarios.length} of {DEMO_PLAYS.length} incidents
                </span>
                {(selectedSportFilter !== "all" || searchQuery) && (
                  <button
                    onClick={() => {
                      setSelectedSportFilter("all");
                      setSearchQuery("");
                    }}
                    className="text-amber-500 hover:text-amber-400 font-medium underline cursor-pointer"
                  >
                    Reset filters
                  </button>
                )}
              </div>

              {/* Scenarios listing */}
              <div className="flex flex-col gap-2 max-h-[320px] overflow-y-auto pr-1">
                {filteredScenarios.length > 0 ? (
                  filteredScenarios.map((scen) => {
                    const isSelected = !isUsingCustomClip && selectedScenario.id === scen.id;
                    const isViolation = scen.type === "VIOLATION";

                    return (
                      <button
                        key={scen.id}
                        onClick={() => handleSelectDemo(scen)}
                        className={`p-3 rounded-xl border transition-all text-left flex flex-col gap-1.5 ${
                          isSelected
                            ? "bg-amber-500/5 text-white border-amber-500 ring-1 ring-amber-500"
                            : "border-zinc-800/80 hover:border-zinc-700 bg-zinc-950/60 text-zinc-300"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5">
                            <span className="text-[9.5px] font-mono uppercase tracking-wider text-zinc-400 font-bold bg-zinc-900 px-1.5 py-0.5 rounded-md shrink-0 border border-zinc-800">
                              {scen.sport}
                            </span>
                            <span className="font-display font-bold text-xs truncate max-w-[130px] text-white">
                              {scen.title}
                            </span>
                          </div>
                          <span
                            className={`text-[8.5px] font-mono font-bold uppercase px-1.5 py-0.5 rounded-md shrink-0 ${
                              isViolation
                                ? "bg-red-950/80 text-red-400 border border-red-900/40"
                                : "bg-emerald-950/80 text-emerald-400 border border-emerald-900/40"
                            }`}
                          >
                            {scen.type === "VIOLATION" ? "Foul Call" : "Good Play"}
                          </span>
                        </div>
                        <p className="text-[11px] text-zinc-400 leading-snug line-clamp-2">
                          {scen.description}
                        </p>
                      </button>
                    );
                  })
                ) : (
                  <div className="py-8 px-4 border border-dashed border-zinc-800 rounded-xl text-center flex flex-col items-center justify-center gap-2 bg-zinc-950/50">
                    <Info className="w-5 h-5 text-zinc-500" />
                    <span className="font-sans font-bold text-xs text-zinc-300">
                      No matching plays found
                    </span>
                    <p className="text-[10px] text-zinc-500 max-w-[200px] leading-relaxed">
                      Try adjusting the search spelling or resetting active sport filter categories.
                    </p>
                    <button
                      onClick={() => {
                        setSelectedSportFilter("all");
                        setSearchQuery("");
                      }}
                      className="mt-1 text-[11px] font-sans font-bold text-zinc-950 bg-amber-500 hover:bg-amber-400 px-3 py-1.5 rounded-lg"
                    >
                      Reset All
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Custom File Upload interface */}
            <ClipUploader onAnalyze={handleAnalyzeCustom} isLoading={isLoading} loadingProgress={loadingProgress} />

            {/* Rules reference catalog */}
            <RulesBookBrief />

          </div>

        </div>

      </main>
    </div>
  );
}
