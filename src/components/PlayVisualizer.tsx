import { useState, useEffect, useRef } from "react";
import { DemoPlayScenario, VisualFrame, TacticalPlayer } from "../types";
import { Play, Pause, ChevronLeft, ChevronRight, RotateCcw } from "lucide-react";

interface PlayVisualizerProps {
  scenario: DemoPlayScenario;
  onSelectFrame: (index: number) => void;
  selectedFrameIndex: number;
}

export default function PlayVisualizer({
  scenario,
  onSelectFrame,
  selectedFrameIndex
}: PlayVisualizerProps) {
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const playTimerRef = useRef<NodeJS.Timeout | null>(null);

  const totalFrames = scenario.frames.length;
  const currentFrame: VisualFrame = scenario.frames[selectedFrameIndex] || scenario.frames[0];

  useEffect(() => {
    // Clear playback when changing scenario
    setIsPlaying(false);
  }, [scenario]);

  useEffect(() => {
    if (isPlaying) {
      playTimerRef.current = setTimeout(() => {
        const nextIndex = selectedFrameIndex >= totalFrames - 1 ? 0 : selectedFrameIndex + 1;
        onSelectFrame(nextIndex);
      }, 1600); // 1.6s delay per step
    }

    return () => {
      if (playTimerRef.current) {
        clearTimeout(playTimerRef.current);
      }
    };
  }, [isPlaying, selectedFrameIndex, totalFrames, onSelectFrame]);

  const handlePrev = () => {
    setIsPlaying(false);
    onSelectFrame(Math.max(0, selectedFrameIndex - 1));
  };

  const handleNext = () => {
    setIsPlaying(false);
    onSelectFrame(Math.min(totalFrames - 1, selectedFrameIndex + 1));
  };

  const handleReset = () => {
    setIsPlaying(false);
    onSelectFrame(0);
  };

  // SVG dimensions for the whiteboard
  const width = 450;
  const height = 240;

  // Render tactical court backdrop based on sport
  const renderSportBackdrop = () => {
    const normalisedSport = scenario.sport.toLowerCase();
    if (normalisedSport === "basketball") {
      return (
        <>
          {/* Half-court outline */}
          <rect width={width} height={height} rx={8} fill="none" stroke="#e4e4e7" strokeWidth={1.5} />
          {/* Main Key / Paint */}
          <rect x={width - 120} y={height / 2 - 40} width={120} height={80} fill="none" stroke="#e4e4e7" strokeWidth={1.5} />
          {/* Restricted area arc */}
          <path d={`M ${width - 30} ${height / 2 - 20} A 20 20 0 0 1 ${width - 30} ${height / 2 + 20}`} fill="none" stroke="#e4e4e7" strokeWidth={1.5} />
          {/* 3 point arc */}
          <path d={`M ${width} 25 A 190 190 0 0 0 ${width} 215`} fill="none" stroke="#3f3f46" strokeWidth={1.5} strokeDasharray="3,3" />
          {/* Free throw circle */}
          <circle cx={width - 120} cy={height / 2} r={30} fill="none" stroke="#e4e4e7" strokeWidth={1.5} />
          {/* Hoop and backboard */}
          <line x1={width - 15} y1={height / 2 - 15} x2={width - 15} y2={height / 2 + 15} stroke="#d4d4d8" strokeWidth={3} />
          <circle cx={width - 25} cy={height / 2} r={10} fill="none" stroke="#f97316" strokeWidth={2} />
        </>
      );
    } else if (normalisedSport === "soccer") {
      return (
        <>
          {/* Soccer half-pitch outline */}
          <rect width={width} height={height} rx={8} fill="none" stroke="#e4e4e7" strokeWidth={1.5} />
          {/* Penalty Area */}
          <rect x={width - 100} y={height / 2 - 70} width={100} height={140} fill="none" stroke="#3f3f46" strokeWidth={1.5} />
          {/* Goal Area */}
          <rect x={width - 30} y={height / 2 - 35} width={30} height={70} fill="none" stroke="#e4e4e7" strokeWidth={1.5} />
          {/* Center line */}
          <line x1={0} y1={0} x2={0} y2={height} stroke="#e4e4e7" strokeWidth={2} />
          {/* Center circle */}
          <path d={`M 0 ${height / 2 - 50} A 50 50 0 0 1 0 ${height / 2 + 50}`} fill="none" stroke="#e4e4e7" strokeWidth={1.5} />
          {/* Penalty Spot */}
          <circle cx={width - 70} cy={height / 2} r={3} fill="#e4e4e7" />
          {/* Penalty Box Arc */}
          <path d={`M ${width - 100} ${height / 2 - 25} A 35 35 0 0 0 ${width - 100} ${height / 2 + 25}`} fill="none" stroke="#e4e4e7" strokeWidth={1.5} />
        </>
      );
    } else if (normalisedSport === "athletics") {
      return (
        <>
          {/* Sprint track lanes */}
          <rect width={width} height={height} rx={8} fill="none" stroke="#a1a1aa" strokeWidth={1.5} />
          <line x1={0} y1={height * 0.25} x2={width} y2={height * 0.25} stroke="#52525b" strokeWidth={1} strokeDasharray="5,3" />
          <line x1={0} y1={height * 0.5} x2={width} y2={height * 0.5} stroke="#52525b" strokeWidth={1} strokeDasharray="5,3" />
          <line x1={0} y1={height * 0.75} x2={width} y2={height * 0.75} stroke="#52525b" strokeWidth={1} strokeDasharray="5,3" />
          {/* Finish line */}
          <line x1={width - 60} y1={0} x2={width - 60} y2={height} stroke="#ef4444" strokeWidth={2} />
          {/* Lane numbers */}
          <text x={15} y={35} fill="#71717a" fontSize={10} fontFamily="monospace">L1</text>
          <text x={15} y={95} fill="#71717a" fontSize={10} fontFamily="monospace">L2</text>
          <text x={15} y={155} fill="#71717a" fontSize={10} fontFamily="monospace">L3</text>
          <text x={15} y={215} fill="#71717a" fontSize={10} fontFamily="monospace">L4</text>
        </>
      );
    } else if (normalisedSport === "volleyball") {
      return (
        <>
          {/* Volleyball court outline */}
          <rect width={width} height={height} rx={8} fill="none" stroke="#e4e4e7" strokeWidth={1.5} />
          {/* Net */}
          <line x1={width / 2} y1={0} x2={width / 2} y2={height} stroke="#facc15" strokeWidth={3} />
          {/* Net antenna indicators */}
          <circle cx={width / 2} cy={20} r={3} fill="#ef4444" />
          <circle cx={width / 2} cy={height - 20} r={3} fill="#ef4444" />
          {/* Attack Lines */}
          <line x1={width / 2 - 60} y1={0} x2={width / 2 - 60} y2={height} stroke="#71717a" strokeWidth={1.2} strokeDasharray="4,2" />
          <line x1={width / 2 + 60} y1={0} x2={width / 2 + 60} y2={height} stroke="#71717a" strokeWidth={1.2} strokeDasharray="4,2" />
        </>
      );
    } else if (normalisedSport === "tennis" || normalisedSport === "badminton" || normalisedSport === "table tennis") {
      return (
        <>
          {/* Court double boundary */}
          <rect width={width} height={height} rx={8} fill="none" stroke="#e4e4e7" strokeWidth={2} />
          {/* Tramlines */}
          <rect x={15} y={15} width={width - 30} height={height - 30} fill="none" stroke="#71717a" strokeWidth={1} />
          {/* Net divider */}
          <line x1={width / 2} y1={0} x2={width / 2} y2={height} stroke="#ffffff" strokeWidth={2.5} />
          {/* Service courts */}
          <line x1={width / 2 - 80} y1={15} x2={width / 2 - 80} y2={height - 15} stroke="#d4d4d8" strokeWidth={1.5} />
          <line x1={width / 2 + 80} y1={15} x2={width / 2 + 80} y2={height - 15} stroke="#d4d4d8" strokeWidth={1.5} />
          <line x1={width / 2 - 80} y1={height / 2} x2={width / 2 + 80} y2={height / 2} stroke="#ffffff" strokeWidth={1} />
        </>
      );
    } else if (normalisedSport === "cricket") {
      return (
        <>
          {/* Cricket stadium oval boundary line */}
          <rect width={width} height={height} rx={8} fill="none" stroke="#71717a" strokeWidth={1} />
          {/* Pitch rect center */}
          <rect x={width / 2 - 60} y={height / 2 - 35} width={120} height={70} rx={4} fill="none" stroke="#e4e4e7" strokeWidth={1.5} />
          {/* Wickets */}
          <line x1={width / 2 - 40} y1={height / 2 - 15} x2={width / 2 - 40} y2={height / 2 + 15} stroke="#f97316" strokeWidth={2} />
          <line x1={width / 2 + 40} y1={height / 2 - 15} x2={width / 2 + 40} y2={height / 2 + 15} stroke="#f97316" strokeWidth={2} />
          {/* Stumps projections */}
          <circle cx={width / 2 - 40} cy={height / 2} r={3} fill="#ef4444" />
          <circle cx={width / 2 + 40} cy={height / 2} r={3} fill="#ef4444" />
        </>
      );
    } else if (normalisedSport === "rugby") {
      return (
        <>
          <rect width={width} height={height} rx={8} fill="none" stroke="#e4e4e7" strokeWidth={1.5} />
          {/* Halfway */}
          <line x1={width / 2} y1={0} x2={width / 2} y2={height} stroke="#e4e4e7" strokeWidth={1.5} />
          {/* 10m lines */}
          <line x1={width / 2 - 45} y1={0} x2={width / 2 - 45} y2={height} stroke="#71717a" strokeWidth={1} strokeDasharray="3,3" />
          <line x1={width / 2 + 45} y1={0} x2={width / 2 + 45} y2={height} stroke="#71717a" strokeWidth={1} strokeDasharray="3,3" />
          {/* 22m lines */}
          <line x1={90} y1={0} x2={90} y2={height} stroke="#a1a1aa" strokeWidth={1.2} />
          <line x1={width - 90} y1={0} x2={width - 90} y2={height} stroke="#a1a1aa" strokeWidth={1.2} />
        </>
      );
    } else {
      // General coordinate field with grid line references
      return (
        <>
          <rect width={width} height={height} rx={8} fill="none" stroke="#e4e4e7" strokeWidth={1.5} />
          <line x1={width / 2} y1={0} x2={width / 2} y2={height} stroke="#e4e4e7" strokeWidth={1.5} />
          <circle cx={width / 2} cy={height / 2} r={55} fill="none" stroke="#3f3f46" strokeWidth={1} strokeDasharray="3,3" />
        </>
      );
    }
  };

  // Helper colors for players
  const getPlayerColor = (team: string) => {
    switch (team) {
      case "A":
        return { bg: "#3b82f6", stroke: "#2563eb", text: "white" }; // Blue
      case "B":
        return { bg: "#ef4444", stroke: "#dc2626", text: "white" }; // Red
      case "referee":
        return { bg: "#18181b", stroke: "#09090b", text: "#facc15" }; // Black & Yellow
      case "ball":
        return { bg: "#ea580c", stroke: "#c2410c", text: "white" }; // Orange Ball
      default:
        return { bg: "#71717a", stroke: "#52525b", text: "white" };
    }
  };

  return (
    <div className="bg-white p-5 rounded-2xl border border-zinc-200 shadow-xs flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div>
          <span className="text-[10px] font-mono tracking-widest uppercase text-zinc-400 font-bold block">
            Play Sequence Visualizer
          </span>
          <h3 className="font-sans font-semibold text-lg text-zinc-950 flex items-center gap-1.5">
            {scenario.title}
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <span className="font-mono text-xs px-2 py-1 rounded bg-zinc-100 text-zinc-600 font-bold">
            Frame {selectedFrameIndex + 1} / {totalFrames}
          </span>
        </div>
      </div>

      {/* SVG Container */}
      <div className="relative w-full overflow-hidden bg-zinc-900 rounded-xl p-2 flex justify-center border border-zinc-800 shadow-inner">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full max-w-full h-auto aspect-[15/8] relative select-none"
        >
          {/* Background grid markings */}
          {renderSportBackdrop()}

          {/* Render Highlights */}
          {currentFrame.highlight && (
            <>
              {currentFrame.highlight.type === "circle" && (
                <circle
                  cx={currentFrame.highlight.x}
                  cy={currentFrame.highlight.y}
                  r={currentFrame.highlight.r || 20}
                  fill={currentFrame.highlight.color || "rgba(250, 204, 21, 0.2)"}
                  stroke={currentFrame.highlight.color ? currentFrame.highlight.color.replace("0.2", "0.8") : "#eab308"}
                  strokeWidth={1.5}
                  strokeDasharray="4,4"
                  className="transition-all duration-500"
                />
              )}
              {currentFrame.highlight.type === "rect" && (
                <rect
                  x={currentFrame.highlight.x}
                  y={currentFrame.highlight.y}
                  width={currentFrame.highlight.width || 40}
                  height={currentFrame.highlight.height || 40}
                  fill={currentFrame.highlight.color || "rgba(239, 68, 68, 0.15)"}
                  stroke={currentFrame.highlight.color ? currentFrame.highlight.color.replace("0.3", "0.8") : "#ef4444"}
                  strokeWidth={1.5}
                  strokeDasharray="3,3"
                  className="transition-all duration-500"
                />
              )}
              {currentFrame.highlight.type === "line" && (
                <line
                  x1={currentFrame.highlight.x}
                  y1={currentFrame.highlight.y}
                  x2={currentFrame.highlight.x2 || currentFrame.highlight.x}
                  y2={currentFrame.highlight.y2 || currentFrame.highlight.y}
                  stroke={currentFrame.highlight.color || "#eab308"}
                  strokeWidth={2}
                  className="transition-all duration-500"
                />
              )}
              {/* Highlight Label */}
              {currentFrame.highlight.label && (
                <g className="transition-all duration-500">
                  <rect
                    x={currentFrame.highlight.x - 45}
                    y={currentFrame.highlight.y > 30 ? currentFrame.highlight.y - 30 : currentFrame.highlight.y + 15}
                    width={90}
                    height={16}
                    rx={4}
                    fill="rgba(0, 0, 0, 0.85)"
                  />
                  <text
                    x={currentFrame.highlight.x}
                    y={currentFrame.highlight.y > 30 ? currentFrame.highlight.y - 18 : currentFrame.highlight.y + 27}
                    fill={currentFrame.highlight.type === "line" ? "#34d399" : "#ff8a8a"}
                    fontSize={8}
                    fontFamily="monospace"
                    fontWeight="bold"
                    textAnchor="middle"
                  >
                    {currentFrame.highlight.label}
                  </text>
                </g>
              )}
            </>
          )}

          {/* Render Players */}
          {currentFrame.players.map((plyr: TacticalPlayer) => {
            const style = getPlayerColor(plyr.team);
            const isBall = plyr.team === "ball";
            return (
              <g key={plyr.id} className="transition-all duration-500 ease-out cursor-default">
                <circle
                  cx={plyr.x}
                  cy={plyr.y}
                  r={isBall ? 7 : 11}
                  fill={style.bg}
                  stroke={style.stroke}
                  strokeWidth={isBall ? 1 : 2}
                  className="drop-shadow-sm"
                />
                {!isBall && (
                  <text
                    x={plyr.x}
                    y={plyr.y + 3}
                    fontFamily="sans-serif"
                    fontSize={7}
                    fontWeight="bold"
                    fill={style.text}
                    textAnchor="middle"
                  >
                    {plyr.label}
                  </text>
                )}
                {isBall && (
                  <circle cx={plyr.x} cy={plyr.y} r={2} fill="rgba(255, 255, 255, 0.7)" />
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {/* Frame details box */}
      <div className="bg-zinc-50 border border-zinc-200/60 p-3 rounded-xl min-h-[70px]">
        <p className="text-zinc-700 text-xs leading-relaxed font-sans">
          <strong className="font-mono text-[10px] text-zinc-500 block uppercase tracking-wider mb-0.5">
            Play Action Report - Frame {selectedFrameIndex + 1}
          </strong>
          {currentFrame.description}
        </p>
      </div>

      {/* Controlling Interface */}
      <div className="flex flex-col sm:flex-row items-center gap-3 justify-between border-t border-zinc-100 pt-3">
        {/* Timeline dots navigators */}
        <div className="flex items-center gap-1.5 order-2 sm:order-1">
          {scenario.frames.map((_, idx) => (
            <button
              key={idx}
              onClick={() => {
                setIsPlaying(false);
                onSelectFrame(idx);
              }}
              className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${
                selectedFrameIndex === idx
                  ? "bg-zinc-950 scale-125 ring-2 ring-zinc-300 ring-offset-1"
                  : "bg-zinc-300 hover:bg-zinc-400"
              }`}
              title={`Frame ${idx + 1}`}
            />
          ))}
        </div>

        {/* Buttons */}
        <div className="flex items-center gap-2 order-1 sm:order-2 w-full sm:w-auto justify-end">
          <button
            onClick={handleReset}
            className="p-1.5 rounded-lg border border-zinc-200 text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 transition-colors"
            title="Reset playback"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          <button
            onClick={handlePrev}
            disabled={selectedFrameIndex === 0}
            className="p-1.5 rounded-lg border border-zinc-200 text-zinc-600 hover:bg-zinc-100 disabled:opacity-40 disabled:hover:bg-transparent transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className={`px-4 py-1.5 rounded-lg font-medium text-xs font-sans flex items-center gap-1.5 transition-colors shadow-xs ${
              isPlaying
                ? "bg-zinc-800 text-white hover:bg-zinc-900"
                : "bg-zinc-950 text-white hover:bg-zinc-900"
            }`}
          >
            {isPlaying ? (
              <>
                <Pause className="w-3.5 h-3.5 fill-current" /> Pause
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-current" /> Auto-Review
              </>
            )}
          </button>

          <button
            onClick={handleNext}
            disabled={selectedFrameIndex === totalFrames - 1}
            className="p-1.5 rounded-lg border border-zinc-200 text-zinc-600 hover:bg-zinc-100 disabled:opacity-40 disabled:hover:bg-transparent transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
