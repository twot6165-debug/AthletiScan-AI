import { useState, useEffect, useRef } from "react";
import { DemoPlayScenario, PlayReport, VisualFrame, TacticalPlayer } from "../types";
import { DEMO_PLAYS } from "../data";
import { 
  Play, 
  Pause, 
  RotateCcw, 
  Tv, 
  Layers, 
  AlertTriangle, 
  CheckCircle, 
  Sliders, 
  Link, 
  Link2Off,
  Sparkles,
  ArrowRightLeft,
  BookOpen,
  Info
} from "lucide-react";

interface PlayComparisonDeckProps {
  initialLeftScenario: DemoPlayScenario;
  language: string;
  onLeftScenarioSync?: (scen: DemoPlayScenario) => void;
}

export default function PlayComparisonDeck({
  initialLeftScenario,
  language,
  onLeftScenarioSync
}: PlayComparisonDeckProps) {
  // Scenario states for left and right
  const [leftScenario, setLeftScenario] = useState<DemoPlayScenario>(initialLeftScenario);
  
  // Choose a default right scenario that is related to the left one (e.g., if Left is basketball travel, Right is basketball good)
  const getSuggestedRightScenario = (leftScen: DemoPlayScenario) => {
    const matchingSport = leftScen.sport.toLowerCase();
    const sibling = DEMO_PLAYS.find(p => p.sport.toLowerCase() === matchingSport && p.id !== leftScen.id);
    return sibling || DEMO_PLAYS.find(p => p.id !== leftScen.id) || DEMO_PLAYS[0];
  };

  const [rightScenario, setRightScenario] = useState<DemoPlayScenario>(() => getSuggestedRightScenario(initialLeftScenario));

  // Frame indices
  const [leftFrameIndex, setLeftFrameIndex] = useState<number>(0);
  const [rightFrameIndex, setRightFrameIndex] = useState<number>(0);

  // Playback state
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [linkPlayheads, setLinkPlayheads] = useState<boolean>(true); // Sync scrubbing / playback together
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(0.5); // 0.25x, 0.5x, 1x

  // Officiating reports for both plays
  const [leftReport, setLeftReport] = useState<PlayReport | null>(null);
  const [rightReport, setRightReport] = useState<PlayReport | null>(null);
  const [isReportsLoading, setIsReportsLoading] = useState<boolean>(false);

  // Timers
  const playbackTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Sync state if initial left scenario changes from outside
  useEffect(() => {
    setLeftScenario(initialLeftScenario);
    setRightScenario(getSuggestedRightScenario(initialLeftScenario));
    setLeftFrameIndex(0);
    setRightFrameIndex(0);
  }, [initialLeftScenario]);

  // Fetch reports for both sides of comparison
  useEffect(() => {
    const fetchComparisonReports = async () => {
      setIsReportsLoading(true);
      try {
        const [leftRes, rightRes] = await Promise.all([
          fetch("/api/analyze-play", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ demoId: leftScenario.id, language })
          }),
          fetch("/api/analyze-play", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ demoId: rightScenario.id, language })
          })
        ]);

        const leftData = await leftRes.json();
        const rightData = await rightRes.json();

        if (leftData.success) setLeftReport(leftData.data);
        if (rightData.success) setRightReport(rightData.data);
      } catch (err) {
        console.error("Failed to fetch comparisons officiating reports:", err);
      } finally {
        setIsReportsLoading(false);
      }
    };

    fetchComparisonReports();
  }, [leftScenario, rightScenario, language]);

  // Dual Play Head system
  useEffect(() => {
    if (isPlaying) {
      const delay = 1200 / playbackSpeed;
      playbackTimerRef.current = setTimeout(() => {
        setLeftFrameIndex((prevLeft) => {
          const totalLeft = leftScenario.frames.length;
          const nextLeft = prevLeft >= totalLeft - 1 ? 0 : prevLeft + 1;

          if (linkPlayheads) {
            // Lock right playhead to follow proportional progression or exact same step
            const totalRight = rightScenario.frames.length;
            setRightFrameIndex((prevRight) => {
              return prevRight >= totalRight - 1 ? 0 : prevRight + 1;
            });
          }
          return nextLeft;
        });

        if (!linkPlayheads) {
          setRightFrameIndex((prevRight) => {
            const totalRight = rightScenario.frames.length;
            return prevRight >= totalRight - 1 ? 0 : prevRight + 1;
          });
        }
      }, delay);
    }

    return () => {
      if (playbackTimerRef.current) {
        clearTimeout(playbackTimerRef.current);
      }
    };
  }, [isPlaying, leftFrameIndex, rightFrameIndex, leftScenario, rightScenario, linkPlayheads, playbackSpeed]);

  const handleReset = () => {
    setIsPlaying(false);
    setLeftFrameIndex(0);
    setRightFrameIndex(0);
  };

  // Quick compare shortcuts
  const comparisonShortcuts = [
    {
      title: "Basketball: Travel vs Clean Layup",
      leftId: "basketball_travel",
      rightId: "basketball_good"
    },
    {
      title: "Soccer: Offside vs Onside Run",
      leftId: "soccer_offside",
      rightId: "soccer_good"
    }
  ];

  const handleShortcutClick = (leftId: string, rightId: string) => {
    const leftScen = DEMO_PLAYS.find(p => p.id === leftId) || DEMO_PLAYS[0];
    const rightScen = DEMO_PLAYS.find(p => p.id === rightId) || DEMO_PLAYS[1];
    setLeftScenario(leftScen);
    setRightScenario(rightScen);
    setLeftFrameIndex(0);
    setRightFrameIndex(0);
    setIsPlaying(false);
    if (onLeftScenarioSync) {
      onLeftScenarioSync(leftScen);
    }
  };

  // Dimensions of SVG arena
  const width = 450;
  const height = 240;

  // Render court background based on sport
  const renderCourtBackground = (sport: string) => {
    const lowerSport = sport.toLowerCase();
    if (lowerSport === "basketball") {
      return (
        <>
          <rect width={width} height={height} fill="#18181b" stroke="#333333" strokeWidth={2} />
          <rect x={width - 150} y={height / 2 - 50} width={150} height={100} fill="rgba(63, 63, 70, 0.1)" stroke="#52525b" strokeWidth={1} />
          <circle cx={width - 150} cy={height / 2} r={40} fill="none" stroke="#52525b" strokeWidth={1} />
          <path d={`M ${width} 15 A 210 210 0 0 0 ${width} 225`} fill="none" stroke="#e4e4e7" strokeWidth={1.5} strokeDasharray="3,3" />
          <line x1={width - 15} y1={height / 2 - 20} x2={width - 15} y2={height / 2 + 20} stroke="#a1a1aa" strokeWidth={3} />
          <circle cx={width - 25} cy={height / 2} r={10} fill="none" stroke="#ea580c" strokeWidth={2} />
        </>
      );
    } else if (lowerSport === "soccer") {
      return (
        <>
          <rect width={width} height={height} fill="#09090b" stroke="#333333" strokeWidth={2} />
          <rect x={width - 120} y={height / 2 - 80} width={120} height={160} fill="rgba(63, 63, 70, 0.15)" stroke="#52525b" strokeWidth={1} />
          <rect x={width - 40} y={height / 2 - 45} width={40} height={90} fill="none" stroke="#3f3f46" strokeWidth={1} />
          <line x1={0} y1={0} x2={0} y2={height} stroke="#3f3f46" strokeWidth={1.5} />
          <path d={`M 0 ${height / 2 - 60} A 60 0 0 0 1 0 ${height / 2 + 60}`} fill="none" stroke="#3f3f46" strokeWidth={1} />
          <circle cx={width - 90} cy={height / 2} r={3} fill="#a1a1aa" />
        </>
      );
    } else if (lowerSport === "athletics") {
      return (
        <>
          <rect width={width} height={height} fill="#1c0a0a" stroke="#441a1a" strokeWidth={2} />
          <line x1={0} y1={height * 0.25} x2={width} y2={height * 0.25} stroke="#582a2a" strokeWidth={1} strokeDasharray="6,3" />
          <line x1={0} y1={height * 0.5} x2={width} y2={height * 0.5} stroke="#582a2a" strokeWidth={1.5} />
          <line x1={0} y1={height * 0.75} x2={width} y2={height * 0.75} stroke="#582a2a" strokeWidth={1} strokeDasharray="6,3" />
          <line x1={width - 80} y1={0} x2={width - 80} y2={height} stroke="#ef4444" strokeWidth={2} className="opacity-80" />
        </>
      );
    } else if (lowerSport === "volleyball") {
      return (
        <>
          <rect width={width} height={height} fill="#111827" stroke="#333333" strokeWidth={2} />
          <line x1={width / 2} y1={0} x2={width / 2} y2={height} stroke="#eab308" strokeWidth={3} />
          <line x1={width / 2 - 60} y1={0} x2={width / 2 - 60} y2={height} stroke="#4b5563" strokeWidth={1.5} strokeDasharray="4,2" />
          <line x1={width / 2 + 60} y1={0} x2={width / 2 + 60} y2={height} stroke="#4b5563" strokeWidth={1.5} strokeDasharray="4,2" />
        </>
      );
    } else {
      // General coordinate field
      return (
        <>
          <rect width={width} height={height} fill="#0d0e12" stroke="#222530" strokeWidth={2} />
          <line x1={width / 2} y1={0} x2={width / 2} y2={height} stroke="#222530" strokeWidth={1} />
          <circle cx={width / 2} cy={height / 2} r={55} fill="none" stroke="#222530" strokeWidth={1.2} strokeDasharray="4,4" />
        </>
      );
    }
  };

  // Get matching team styling for cinematic theme
  const getPlayerVARSkin = (team: string) => {
    switch (team) {
      case "A":
        return { fill: "rgb(29, 78, 216)", glow: "rgba(37, 99, 235, 0.4)", text: "#ffffff" }; 
      case "B":
        return { fill: "rgb(185, 28, 28)", glow: "rgba(220, 38, 38, 0.4)", text: "#ffffff" };
      case "referee":
        return { fill: "#facc15", glow: "rgba(250, 204, 21, 0.4)", text: "#000000" };
      case "ball":
        return { fill: "#ff7a00", glow: "rgba(255, 122, 0, 0.6)", text: "#ffffff" };
      default:
        return { fill: "#52525b", glow: "rgba(82, 82, 91, 0.3)", text: "#ffffff" };
    }
  };

  const getLangCode = () => {
    const code = language.toLowerCase();
    const map: Record<string, string> = {
      spanish: "es",
      french: "fr",
      german: "de",
      japanese: "ja",
      portuguese: "pt",
      italian: "it",
      chinese: "zh",
      tagalog: "tl"
    };
    return map[code] || "en";
  };

  const currentLeftFrame = leftScenario.frames[leftFrameIndex] || leftScenario.frames[0];
  const currentRightFrame = rightScenario.frames[rightFrameIndex] || rightScenario.frames[0];

  return (
    <div className="bg-zinc-950 text-white rounded-2xl border border-zinc-900 shadow-2xl overflow-hidden flex flex-col font-sans" id="play-comparison-split-deck">
      
      {/* Tab Header bar with split mode title */}
      <div className="bg-zinc-900/90 border-b border-zinc-805 px-4 py-3 pb-3.5 flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-2.5">
          <div className="flex items-center justify-center w-7 h-7 bg-amber-500 rounded-lg">
            <ArrowRightLeft className="w-4 h-4 text-zinc-950" />
          </div>
          <div>
            <div className="flex items-center gap-1.5 leading-none">
              <span className="text-[10px] font-mono tracking-widest font-extrabold text-amber-500 uppercase">
                COMPARATIVE MULTI-SCREEN LAB
              </span>
              <span className="text-[8px] bg-amber-500/20 border border-amber-500/30 px-1 rounded font-mono font-bold text-amber-300">
                RULE COMPARATOR
              </span>
            </div>
            <h4 className="text-[11.5px] font-sans font-medium text-zinc-400 mt-0.5">
              Analyze side-by-side variations in coordinates, movement steps, and visual parameters.
            </h4>
          </div>
        </div>

        {/* Sync Controls / Link Toggle */}
        <div className="flex items-center gap-3 bg-zinc-950/80 border border-zinc-800 p-1 px-2 rounded-xl">
          <button
            onClick={() => setLinkPlayheads(!linkPlayheads)}
            className={`flex items-center gap-1.5 px-3 py-1 text-[11px] font-mono font-bold rounded-lg transition-all ${
              linkPlayheads
                ? "bg-amber-500 text-zinc-950"
                : "text-zinc-400 hover:text-white"
            }`}
            title="When active, scrubbing or playing progresses both screens together"
          >
            {linkPlayheads ? (
              <>
                <Link className="w-3.5 h-3.5" />
                LINKED PLAYHEADS
              </>
            ) : (
              <>
                <Link2Off className="w-3.5 h-3.5" />
                INDEPENDENT HEADS
              </>
            )}
          </button>
        </div>
      </div>

      {/* Suggested Quick Comparison Pairs banner */}
      <div className="bg-amber-500/5 px-4 py-2 border-b border-zinc-900/80 flex flex-wrap items-center gap-2">
        <span className="text-[10px] font-mono text-amber-500/90 font-bold uppercase tracking-wider">
          Suggested Comparisons:
        </span>
        <div className="flex flex-wrap gap-2">
          {comparisonShortcuts.map((sh, idx) => (
            <button
              key={idx}
              onClick={() => handleShortcutClick(sh.leftId, sh.rightId)}
              className="text-[10.5px] font-medium text-zinc-300 bg-zinc-900 border border-zinc-800 hover:border-amber-500/50 hover:bg-zinc-850 px-2.5 py-1 rounded transition-all cursor-pointer"
            >
              {sh.title}
            </button>
          ))}
        </div>
      </div>

      {/* Side by Side Monitor Deck grids */}
      <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-zinc-900 bg-zinc-950">
        
        {/* LEFT COLUMN: SCENARIO A MONITOR */}
        <div className="p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2 border-b border-zinc-905 pb-2">
            <div className="flex flex-col w-full">
              <span className="text-[9px] font-mono tracking-widest font-extrabold text-blue-400 uppercase">
                SCENARIO ALPHA (LEFT)
              </span>
              <select
                value={leftScenario.id}
                onChange={(e) => {
                  const s = DEMO_PLAYS.find(p => p.id === e.target.value);
                  if (s) {
                    setLeftScenario(s);
                    setLeftFrameIndex(0);
                    if (onLeftScenarioSync) onLeftScenarioSync(s);
                  }
                }}
                className="bg-zinc-900 text-white font-sans font-bold text-sm border border-zinc-800 rounded-lg p-1 px-1.5 focus:outline-none focus:ring-1 focus:ring-amber-500 cursor-pointer w-full mt-1"
              >
                {DEMO_PLAYS.map(play => (
                  <option key={play.id} value={play.id}>
                    [{play.sport.toUpperCase()}] {play.title} ({play.type === "VIOLATION" ? "Foul" : "Good"})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* SVG Canvas Alpha */}
          <div className="aspect-[16/10] bg-black border border-zinc-900 rounded-xl relative overflow-hidden flex flex-col">
            {/* HUD Indicators */}
            <div className="absolute top-2 left-2 z-10 bg-black/75 border border-zinc-800 px-1.5 py-0.5 rounded text-[8.5px] font-mono font-bold text-zinc-400">
              FRAME {leftFrameIndex + 1}/{leftScenario.frames.length}
            </div>
            
            <div className="absolute top-2 right-2 z-10 bg-black/75 border border-zinc-805 px-1.5 py-0.5 rounded text-[8.5px] font-mono font-bold text-blue-400">
              {leftScenario.ruleReference}
            </div>

            <div className="w-full h-full flex items-center justify-center">
              <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto aspect-[15/8] overflow-hidden">
                {renderCourtBackground(leftScenario.sport)}
                
                {/* Active Highlight Marker */}
                {currentLeftFrame.highlight && (
                  <g>
                    {currentLeftFrame.highlight.type === "circle" && (
                      <circle
                        cx={currentLeftFrame.highlight.x}
                        cy={currentLeftFrame.highlight.y}
                        r={currentLeftFrame.highlight.r || 22}
                        fill="rgba(59, 130, 246, 0.15)"
                        stroke="#3b82f6"
                        strokeWidth={1.5}
                        strokeDasharray="3,3"
                      />
                    )}
                    {currentLeftFrame.highlight.type === "rect" && (
                      <rect
                        x={currentLeftFrame.highlight.x}
                        y={currentLeftFrame.highlight.y}
                        width={currentLeftFrame.highlight.width || 40}
                        height={currentLeftFrame.highlight.height || 40}
                        fill="rgba(59, 130, 246, 0.15)"
                        stroke="#3b82f6"
                        strokeWidth={1.5}
                        strokeDasharray="3,3"
                      />
                    )}
                    {currentLeftFrame.highlight.type === "line" && (
                      <line
                        x1={currentLeftFrame.highlight.x}
                        y1={currentLeftFrame.highlight.y}
                        x2={currentLeftFrame.highlight.x2 || currentLeftFrame.highlight.x}
                        y2={currentLeftFrame.highlight.y2 || currentLeftFrame.highlight.y}
                        stroke="#3b82f6"
                        strokeWidth={2}
                      />
                    )}
                  </g>
                )}

                {/* Draw Player Spheres */}
                {currentLeftFrame.players.map((plyr: TacticalPlayer) => {
                  const skin = getPlayerVARSkin(plyr.team);
                  const isBall = plyr.team === "ball";
                  return (
                    <g key={plyr.id}>
                      <circle cx={plyr.x} cy={plyr.y} r={isBall ? 8 : 12} fill="transparent" stroke={skin.glow} strokeWidth={4} className="opacity-40" />
                      <circle cx={plyr.x} cy={plyr.y} r={isBall ? 7 : 11} fill={skin.fill} stroke="rgba(255,255,255,0.3)" strokeWidth={1} />
                      {!isBall && (
                        <text x={plyr.x} y={plyr.y + 3} fontFamily="sans-serif" fontSize={7.5} fontWeight="bold" fill={skin.text} textAnchor="middle">
                          {plyr.label}
                        </text>
                      )}
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Frame Description overlay bar */}
            <div className="absolute bottom-0 inset-x-0 bg-black/85 p-2 px-3 border-t border-zinc-900 text-[11px] leading-relaxed select-none text-zinc-200">
              {currentLeftFrame.description}
            </div>
          </div>

          {/* Quick scrubber track for Left Play */}
          <div className="flex flex-col gap-1 bg-zinc-900/60 p-2.5 rounded-xl border border-zinc-900">
            <div className="flex items-center justify-between text-[10px] font-mono font-bold text-zinc-500 uppercase">
              <span>ALPHA PLAY SCRUBBER</span>
              <span className="text-zinc-400">STEP {leftFrameIndex + 1} OF {leftScenario.frames.length}</span>
            </div>
            <input
              type="range"
              min={0}
              max={leftScenario.frames.length - 1}
              value={leftFrameIndex}
              onChange={(e) => {
                const targetIdx = parseInt(e.target.value);
                setLeftFrameIndex(targetIdx);
                if (linkPlayheads) {
                  // Synchronously bind Right scrubber relative to its bounds
                  const rightFramesCount = rightScenario.frames.length;
                  const linkedIdx = Math.min(targetIdx, rightFramesCount - 1);
                  setRightFrameIndex(linkedIdx);
                }
              }}
              className="w-full accent-amber-500 h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer mt-1"
            />
          </div>
        </div>

        {/* RIGHT COLUMN: SCENARIO B MONITOR */}
        <div className="p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2 border-b border-zinc-905 pb-2">
            <div className="flex flex-col w-full">
              <span className="text-[9px] font-mono tracking-widest font-extrabold text-rose-400 uppercase">
                SCENARIO BETA (RIGHT)
              </span>
              <select
                value={rightScenario.id}
                onChange={(e) => {
                  const s = DEMO_PLAYS.find(p => p.id === e.target.value);
                  if (s) {
                    setRightScenario(s);
                    setRightFrameIndex(0);
                  }
                }}
                className="bg-zinc-900 text-white font-sans font-bold text-sm border border-zinc-800 rounded-lg p-1 px-1.5 focus:outline-none focus:ring-1 focus:ring-amber-500 cursor-pointer w-full mt-1"
              >
                {DEMO_PLAYS.map(play => (
                  <option key={play.id} value={play.id}>
                    [{play.sport.toUpperCase()}] {play.title} ({play.type === "VIOLATION" ? "Foul" : "Good"})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* SVG Canvas Beta */}
          <div className="aspect-[16/10] bg-black border border-zinc-900 rounded-xl relative overflow-hidden flex flex-col">
            {/* HUD Indicators */}
            <div className="absolute top-2 left-2 z-10 bg-black/75 border border-zinc-800 px-1.5 py-0.5 rounded text-[8.5px] font-mono font-bold text-zinc-400">
              FRAME {rightFrameIndex + 1}/{rightScenario.frames.length}
            </div>
            
            <div className="absolute top-2 right-2 z-10 bg-black/75 border border-zinc-805 px-1.5 py-0.5 rounded text-[8.5px] font-mono font-bold text-amber-500">
              {rightScenario.ruleReference}
            </div>

            <div className="w-full h-full flex items-center justify-center">
              <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto aspect-[15/8] overflow-hidden">
                {renderCourtBackground(rightScenario.sport)}
                
                {/* Active Highlight Marker */}
                {currentRightFrame.highlight && (
                  <g>
                    {currentRightFrame.highlight.type === "circle" && (
                      <circle
                        cx={currentRightFrame.highlight.x}
                        cy={currentRightFrame.highlight.y}
                        r={currentRightFrame.highlight.r || 22}
                        fill="rgba(245, 158, 11, 0.15)"
                        stroke="#f59e0b"
                        strokeWidth={1.5}
                        strokeDasharray="3,3"
                      />
                    )}
                    {currentRightFrame.highlight.type === "rect" && (
                      <rect
                        x={currentRightFrame.highlight.x}
                        y={currentRightFrame.highlight.y}
                        width={currentRightFrame.highlight.width || 40}
                        height={currentRightFrame.highlight.height || 40}
                        fill="rgba(245, 158, 11, 0.15)"
                        stroke="#f59e0b"
                        strokeWidth={1.5}
                        strokeDasharray="3,3"
                      />
                    )}
                    {currentRightFrame.highlight.type === "line" && (
                      <line
                        x1={currentRightFrame.highlight.x}
                        y1={currentRightFrame.highlight.y}
                        x2={currentRightFrame.highlight.x2 || currentRightFrame.highlight.x}
                        y2={currentRightFrame.highlight.y2 || currentRightFrame.highlight.y}
                        stroke="#f59e0b"
                        strokeWidth={2}
                      />
                    )}
                  </g>
                )}

                {/* Draw Player Spheres */}
                {currentRightFrame.players.map((plyr: TacticalPlayer) => {
                  const skin = getPlayerVARSkin(plyr.team);
                  const isBall = plyr.team === "ball";
                  return (
                    <g key={plyr.id}>
                      <circle cx={plyr.x} cy={plyr.y} r={isBall ? 8 : 12} fill="transparent" stroke={skin.glow} strokeWidth={4} className="opacity-40" />
                      <circle cx={plyr.x} cy={plyr.y} r={isBall ? 7 : 11} fill={skin.fill} stroke="rgba(255,255,255,0.3)" strokeWidth={1} />
                      {!isBall && (
                        <text x={plyr.x} y={plyr.y + 3} fontFamily="sans-serif" fontSize={7.5} fontWeight="bold" fill={skin.text} textAnchor="middle">
                          {plyr.label}
                        </text>
                      )}
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Frame Description overlay bar */}
            <div className="absolute bottom-0 inset-x-0 bg-black/85 p-2 px-3 border-t border-zinc-900 text-[11px] leading-relaxed select-none text-zinc-200">
              {currentRightFrame.description}
            </div>
          </div>

          {/* Quick scrubber track for Right Play */}
          <div className="flex flex-col gap-1 bg-zinc-900/60 p-2.5 rounded-xl border border-zinc-900">
            <div className="flex items-center justify-between text-[10px] font-mono font-bold text-zinc-500 uppercase">
              <span>BETA PLAY SCRUBBER</span>
              <span className="text-zinc-400">STEP {rightFrameIndex + 1} OF {rightScenario.frames.length}</span>
            </div>
            <input
              type="range"
              min={0}
              max={rightScenario.frames.length - 1}
              value={rightFrameIndex}
              onChange={(e) => {
                const targetIdx = parseInt(e.target.value);
                setRightFrameIndex(targetIdx);
                if (linkPlayheads) {
                  // Synchronously bind Left scrubber relative to its bounds
                  const leftFramesCount = leftScenario.frames.length;
                  const linkedIdx = Math.min(targetIdx, leftFramesCount - 1);
                  setLeftFrameIndex(linkedIdx);
                }
              }}
              className="w-full accent-amber-500 h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer mt-1"
              disabled={linkPlayheads}
            />
          </div>
        </div>

      </div>

      {/* Main Dual control bar */}
      <div className="p-4 border-t border-zinc-900 flex flex-wrap items-center justify-between gap-4 bg-zinc-900/40">
        
        {/* Playhead tools */}
        <div className="flex items-center gap-3">
          <button
            onClick={handleReset}
            className="p-2 rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-400 hover:text-white hover:bg-zinc-850 cursor-pointer"
            title="Reset Both Playheads"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className={`px-5 py-2 rounded-lg font-mono font-bold text-xs uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer ${
              isPlaying
                ? "bg-amber-505 text-zinc-950 bg-amber-500 hover:bg-amber-400"
                : "bg-white text-zinc-950 hover:bg-zinc-100"
            }`}
          >
            {isPlaying ? (
              <>
                <Pause className="w-3.5 h-3.5 fill-current" /> PAUSE PLAYBACKS
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-current" /> RUN SYNCHRONIZED
              </>
            )}
          </button>
        </div>

        {/* Playback speed selector */}
        <div className="flex items-center gap-1.5 bg-zinc-900 p-0.5 rounded-lg border border-zinc-800/80">
          <span className="text-[9px] font-mono text-zinc-500 px-2 font-semibold">SPEED</span>
          {[0.25, 0.5, 1.0].map((speed) => (
            <button
              key={speed}
              onClick={() => setPlaybackSpeed(speed)}
              className={`px-2 py-1 text-[10px] font-mono font-bold rounded cursor-pointer ${
                playbackSpeed === speed
                  ? "bg-amber-500 text-zinc-950"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              {speed === 1.0 ? "1x" : `${speed}x`}
            </button>
          ))}
        </div>
      </div>

      {/* COMPARATIVE FACT DECK */}
      <div className="p-4 border-t border-zinc-900 bg-zinc-950 flex flex-col gap-4">
        <h5 className="font-mono text-xs font-bold text-zinc-400 tracking-wider uppercase flex items-center gap-2 border-b border-zinc-900 pb-2">
          <Sliders className="w-4 h-4 text-amber-500" />
          Skeletal and Decision Rules Comparison Matrix
        </h5>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          
          {/* Left Play analysis outcome */}
          <div className="bg-zinc-900/40 p-4 rounded-xl border border-zinc-900/60 flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-white truncate max-w-[180px]">
                {leftScenario.title}
              </span>
              {leftScenario.type === "VIOLATION" ? (
                <span className="px-2 py-0.5 rounded text-[9.5px] font-mono font-bold uppercase bg-red-950/80 text-red-400 border border-red-900">
                  REF COLLAR FOUL RULING
                </span>
              ) : (
                <span className="px-2 py-0.5 rounded text-[9.5px] font-mono font-bold uppercase bg-emerald-950/80 text-emerald-400 border border-emerald-900">
                  LEGAL PLAY DECK
                </span>
              )}
            </div>

            <div className="text-xs text-zinc-400 font-sans leading-relaxed mt-1 flex flex-col gap-2">
              <div className="grid grid-cols-3 text-[11px] border-b border-zinc-800 pb-1.5 font-mono">
                <span className="text-zinc-500">CITED CLAUSE</span>
                <span className="col-span-2 text-zinc-300 font-sans font-bold">{leftScenario.ruleReference}</span>
              </div>
              <p className="text-[11.5px] text-zinc-300">
                {leftReport ? leftReport.summary : leftScenario.description}
              </p>
              {leftReport && (
                <div className="bg-zinc-950/50 p-2.5 rounded-lg border border-zinc-800/80 mt-1">
                  <span className="text-[9px] font-mono text-amber-500 uppercase font-bold tracking-widest block mb-0.5">
                    Official Ruling Explanation
                  </span>
                  <p className="text-[11px] text-zinc-400 font-sans leading-relaxed">
                    {leftReport.rulingExplanation}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Right Play analysis outcome */}
          <div className="bg-zinc-900/40 p-4 rounded-xl border border-zinc-900/60 flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-white truncate max-w-[180px]">
                {rightScenario.title}
              </span>
              {rightScenario.type === "VIOLATION" ? (
                <span className="px-2 py-0.5 rounded text-[9.5px] font-mono font-bold uppercase bg-red-950/80 text-red-400 border border-red-900">
                  REF COLLAR FOUL RULING
                </span>
              ) : (
                <span className="px-2 py-0.5 rounded text-[9.5px] font-mono font-bold uppercase bg-emerald-950/80 text-emerald-400 border border-emerald-900">
                  LEGAL PLAY DECK
                </span>
              )}
            </div>

            <div className="text-xs text-zinc-400 font-sans leading-relaxed mt-1 flex flex-col gap-2">
              <div className="grid grid-cols-3 text-[11px] border-b border-zinc-800 pb-1.5 font-mono">
                <span className="text-zinc-500">CITED CLAUSE</span>
                <span className="col-span-2 text-zinc-300 font-sans font-bold">{rightScenario.ruleReference}</span>
              </div>
              <p className="text-[11.5px] text-zinc-300">
                {rightReport ? rightReport.summary : rightScenario.description}
              </p>
              {rightReport && (
                <div className="bg-zinc-950/50 p-2.5 rounded-lg border border-zinc-800/80 mt-1">
                  <span className="text-[9px] font-mono text-amber-500 uppercase font-bold tracking-widest block mb-0.5">
                    Official Ruling Explanation
                  </span>
                  <p className="text-[11px] text-zinc-400 font-sans leading-relaxed">
                    {rightReport.rulingExplanation}
                  </p>
                </div>
              )}
            </div>
          </div>

        </div>

        {/* Dynamic AI advice box emphasizing variations */}
        <div className="mt-1.5 bg-zinc-900/50 p-3 rounded-xl border border-zinc-800/60 flex gap-2.5 items-start">
          <Sparkles className="w-4 h-4 text-amber-400 shrink-0 mt-0.5 animate-pulse" />
          <div className="text-xs font-sans">
            <span className="font-extrabold text-white block">Officiating Margin Variance Analysis</span>
            <span className="text-zinc-400 leading-normal mt-0.5 block">
              Comparing these incidents reveals the micro-margins that dictate modern refereeing decisions. For instance, in {leftScenario.sport} plays, look closely at the step sequences or line clearances: a fraction of a second or literal pixel step is all that separates a critical rule infraction from a perfectly onside/legal continuation of the game. Use the playback controllers above to find the exact frame of infraction!
            </span>
          </div>
        </div>

      </div>

    </div>
  );
}
