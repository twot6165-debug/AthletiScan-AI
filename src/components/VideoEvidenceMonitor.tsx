import { useState, useEffect, useRef } from "react";
import { DemoPlayScenario, VisualFrame, TacticalPlayer } from "../types";
import { 
  Play, 
  Pause, 
  RotateCcw, 
  Video, 
  Tv, 
  Layers, 
  AlertTriangle, 
  CheckCircle, 
  Sliders, 
  Maximize2, 
  ChevronRight,
  Gauge,
  Eye
} from "lucide-react";

interface VideoEvidenceMonitorProps {
  scenario: DemoPlayScenario;
  onSelectFrame: (index: number) => void;
  selectedFrameIndex: number;
  language: string;
}

export default function VideoEvidenceMonitor({
  scenario,
  onSelectFrame,
  selectedFrameIndex,
  language
}: VideoEvidenceMonitorProps) {
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(0.5); // 0.25x, 0.5x, 1x
  const [cameraAngle, setCameraAngle] = useState<"wide" | "zoom" | "referee">("wide");
  const [currentTimecode, setCurrentTimecode] = useState<string>("00:00.00");
  
  // Ref to hold playback timer
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const totalFrames = scenario.frames.length;
  const currentFrame = scenario.frames[selectedFrameIndex] || scenario.frames[0];

  // Map of professional translated phrases for the video monitor UI
  const monitorTranslations: Record<string, Record<string, string>> = {
    english: {
      replayCenter: "VAR REPLAY CENTER",
      cameraview: "CAMERA VIEW",
      speed: "REVIEW SPEED",
      wideCam: "Chamber Wide",
      zoomCam: "VAR Focus Zoom",
      refCam: "Ref Chest-Bodycam",
      evidenceTitle: "KEY EVIDENCE TIMELINE",
      annotations: "LIVE HUD ANNOTATIONS",
      criticalDecision: "DECISION FRAME",
      goodDecision: "CLEAN PLAY DECK",
      liveFeed: "LIVE SIMULATED VAR RECORDING",
      timeText: "TIME CODE",
      systemReady: "AI VISION SYSTEMS ONLINE"
    },
    spanish: {
      replayCenter: "CENTRO DE REPETICIÓN VAR",
      cameraview: "VISTA DE CÁMARA",
      speed: "VELOCIDAD DE ANÁLISIS",
      wideCam: "Cámara Táctica",
      zoomCam: "Enfoque Detallado",
      refCam: "Cámara de Árbitro",
      evidenceTitle: "LÍNEA DE TIEMPO CLAVE",
      annotations: "ANOTACIONES EN VIVO Hud",
      criticalDecision: "FOTOGRAMA CRÍTICO",
      goodDecision: "JUEGO LIMPIO",
      liveFeed: "GRABACIÓN VAR SIMULADA",
      timeText: "CÓDIGO DE TIEMPO",
      systemReady: "SISTEMA DE VISIÓN IA ACTIVO"
    },
    french: {
      replayCenter: "CENTRE DE RALENTI VAR",
      cameraview: "SOURCE CAMÉRA",
      speed: "VITESSE D'ANALYSE",
      wideCam: "Plan Large",
      zoomCam: "Zoom Focal Var",
      refCam: "Caméra Poitrine Arbitre",
      evidenceTitle: "SÉQUENCE D'ÉVIDENCE",
      annotations: "ANNOTATIONS HUD DIRECT",
      criticalDecision: "IMAGE CRUCIALE",
      goodDecision: "CONTRÔLE JEU PROPRE",
      liveFeed: "SIMULATION VIDÉO DIRECT",
      timeText: "CODE TEMPOREL",
      systemReady: "SYSTÈME DE VISION IA ACTIF"
    },
    german: {
      replayCenter: "VAR-WIEDERHOLUNGSZENTRUM",
      cameraview: "KAMERAWINKEL",
      speed: "REVIEW-GESCHWINDIGKEIT",
      wideCam: "Taktische Weite",
      zoomCam: "VAR Fokus Zoom",
      refCam: "Schiedsrichter Bodycam",
      evidenceTitle: "BEWEIS-ZEITLEISTE",
      annotations: "LIVE-OVERLAYS",
      criticalDecision: "ENTSCHEIDUNGS-BILD",
      goodDecision: "SAUBERES SPIEL",
      liveFeed: "SIMULIERTE VAR-AUFNAHME",
      timeText: "ZEITCODE",
      systemReady: "KI-VISIONS-SYSTEM ONLINE"
    },
    japanese: {
      replayCenter: "VAR ビデオリプレイセンター",
      cameraview: "カメラアングル",
      speed: "分析スピード",
      wideCam: "戦術ワイドアングル",
      zoomCam: "VARフォーカスズーム",
      refCam: "主審チェストカメラ",
      evidenceTitle: "重要証拠タイムライン",
      annotations: "ライブHUDアノテーション",
      criticalDecision: "決定的瞬間",
      goodDecision: "クリーン判定",
      liveFeed: "VARシミュレーション映像",
      timeText: "タイムコード",
      systemReady: "AIカメラシステム 稼働"
    },
    portuguese: {
      replayCenter: "CENTRO DE REPRODUÇÃO VAR",
      cameraview: "ÂNGULO DA CÂMERA",
      speed: "VELOCIDADE DE REVISÃO",
      wideCam: "Tática Ampla",
      zoomCam: "Foco Detalhado VAR",
      refCam: "Câmera Árbitro",
      evidenceTitle: "LINHA DE EVIDÊNCIA CHAVE",
      annotations: "ANOTAÇÕES HUD EM TEMPO REAL",
      criticalDecision: "FRAME DE DECISÃO",
      goodDecision: "JOGADA LEGAL",
      liveFeed: "GRAVAÇÃO VAR SIMULADA",
      timeText: "CÓDIGO DE TEMPO",
      systemReady: "SISTEMA DE VISÃO IA ATIVO"
    },
    italian: {
      replayCenter: "CENTRO REPLAY VAR",
      cameraview: "ANGOLAZIONE INQUADRATURA",
      speed: "VELOCITÀ DI REVISIONE",
      wideCam: "Videocamera Tattica",
      zoomCam: "VAR Focus Zoom",
      refCam: "Bodycam dell'Arbitro",
      evidenceTitle: "CRONOLOGIA DELLE PROVE",
      annotations: "ANNOTAZIONI HUD LIVE",
      criticalDecision: "FOTOGRAMMA CHIAVE",
      goodDecision: "SVOLGIMENTO REGOLARE",
      liveFeed: "REGISTRAZIONE VAR SIMULATA",
      timeText: "CODICE TEMPO",
      systemReady: "SISTEMI IA ONLINE"
    },
    chinese: {
      replayCenter: "VAR 裁判视频分析中心",
      cameraview: "相机视角",
      speed: "回放分析速度",
      wideCam: "战术全景视角",
      zoomCam: "VAR局部特写放大",
      refCam: "第一人称裁判胸机",
      evidenceTitle: "核心证据时间轴",
      annotations: "实时视频标记叠加",
      criticalDecision: "违例决断画面",
      goodDecision: "合法好球确认",
      liveFeed: "VAR模拟视频录像",
      timeText: "时间码精度",
      systemReady: "AI 视觉引擎已就绪"
    },
    tagalog: {
      replayCenter: "VAR REPLAY CENTER",
      cameraview: "TANAW NG KAMERA",
      speed: "BILIS NG REBYU",
      wideCam: "Malawak na Tanaw",
      zoomCam: "VAR Zoom Focus",
      refCam: "Ref Chest Bodycam",
      evidenceTitle: "EBIDENSYA SA TIMELINE",
      annotations: "LIVE HUD ANNOTATIONS",
      criticalDecision: "PASYA SA INFRACTION",
      goodDecision: "MALINIS NA LARO",
      liveFeed: "SIMULADONG VAR NA PAGTATALA",
      timeText: "KODIGO NG ORAS",
      systemReady: "SISTEMA NG PANINGIN NG AI ONLINE"
    }
  };

  const getLangKey = () => {
    const code = language.toLowerCase();
    if (monitorTranslations[code]) return code;
    return "english";
  };

  const t = monitorTranslations[getLangKey()];

  // Synchronized playback trigger
  useEffect(() => {
    if (isPlaying) {
      // Calculate delay based on review speed (1x = 1000ms per frame, 0.5x = 2000ms, 0.25x = 4000ms)
      const baseDelay = 1200;
      const calculatedDelay = baseDelay / playbackSpeed;
      
      timerRef.current = setTimeout(() => {
        const nextIndex = selectedFrameIndex >= totalFrames - 1 ? 0 : selectedFrameIndex + 1;
        onSelectFrame(nextIndex);
      }, calculatedDelay);
    }

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [isPlaying, selectedFrameIndex, totalFrames, playbackSpeed, onSelectFrame]);

  // Update SMPTE Timecode simulation state based on selected frame
  useEffect(() => {
    const frameSeconds = selectedFrameIndex * 1.25;
    const minutes = Math.floor(frameSeconds / 60);
    const secs = Math.floor(frameSeconds % 60);
    const frames = Math.floor((frameSeconds % 1) * 30);
    
    const formattedMinutes = minutes.toString().padStart(2, "0");
    const formattedSecs = secs.toString().padStart(2, "0");
    const formattedFrames = frames.toString().padStart(2, "0");
    
    setCurrentTimecode(`00:${formattedMinutes}:${formattedSecs}:${formattedFrames}`);
  }, [selectedFrameIndex]);

  // Reset playhead
  const handleReset = () => {
    setIsPlaying(false);
    onSelectFrame(0);
  };

  // Dimensions of SVG arena
  const width = 450;
  const height = 240;

  // Render court markings based on sport
  const renderCourtBackground = () => {
    const sport = scenario.sport.toLowerCase();
    if (sport === "basketball") {
      return (
        <>
          <rect width={width} height={height} fill="#18181b" stroke="#27272a" strokeWidth={2} />
          {/* Main court paint */}
          <rect x={width - 150} y={height / 2 - 50} width={150} height={100} fill="rgba(63, 63, 70, 0.1)" stroke="#52525b" strokeWidth={1} />
          {/* Free throw circle */}
          <circle cx={width - 150} cy={height / 2} r={40} fill="none" stroke="#52525b" strokeWidth={1} />
          {/* Three point line */}
          <path d={`M ${width} 15 A 210 210 0 0 0 ${width} 225`} fill="none" stroke="#e4e4e7" strokeWidth={1.5} strokeDasharray="3,3" />
          {/* Restricted area arc */}
          <path d={`M ${width - 40} ${height / 2 - 30} A 30 30 0 0 1 ${width - 40} ${height / 2 + 30}`} fill="none" stroke="#3f3f46" strokeWidth={1} />
          {/* Backboard and Rim */}
          <line x1={width - 15} y1={height / 2 - 20} x2={width - 15} y2={height / 2 + 20} stroke="#a1a1aa" strokeWidth={3} />
          <circle cx={width - 25} cy={height / 2} r={10} fill="none" stroke="#ea580c" strokeWidth={2} />
        </>
      );
    } else if (sport === "soccer") {
      return (
        <>
          <rect width={width} height={height} fill="#09090b" stroke="#27272a" strokeWidth={2} />
          {/* Goalbox and Penalty box */}
          <rect x={width - 120} y={height / 2 - 80} width={120} height={160} fill="rgba(63, 63, 70, 0.15)" stroke="#52525b" strokeWidth={1} />
          <rect x={width - 40} y={height / 2 - 45} width={40} height={90} fill="none" stroke="#3f3f46" strokeWidth={1} />
          {/* Center spot boundary */}
          <line x1={0} y1={0} x2={0} y2={height} stroke="#3f3f46" strokeWidth={1.5} />
          <path d={`M 0 ${height / 2 - 60} A 60 0 0 0 1 0 ${height / 2 + 60}`} fill="none" stroke="#3f3f46" strokeWidth={1} />
          {/* Penalty location dot */}
          <circle cx={width - 90} cy={height / 2} r={3} fill="#a1a1aa" />
          {/* Penalty Box Arc */}
          <path d={`M ${width - 120} ${height / 2 - 30} A 40 40 0 0 0 ${width - 120} ${height / 2 + 30}`} fill="none" stroke="#52525b" strokeWidth={1} />
        </>
      );
    } else if (sport === "athletics") {
      return (
        <>
          <rect width={width} height={height} fill="#1c0a0a" stroke="#3a1c1c" strokeWidth={2} />
          {/* Horizontal sprint lanes */}
          <line x1={0} y1={height * 0.25} x2={width} y2={height * 0.25} stroke="#582a2a" strokeWidth={1} strokeDasharray="6,3" />
          <line x1={0} y1={height * 0.5} x2={width} y2={height * 0.5} stroke="#582a2a" strokeWidth={1.5} />
          <line x1={0} y1={height * 0.75} x2={width} y2={height * 0.75} stroke="#582a2a" strokeWidth={1} strokeDasharray="6,3" />
          {/* Red line representing final stretch */}
          <line x1={width - 80} y1={0} x2={width - 80} y2={height} stroke="#ef4444" strokeWidth={2} className="opacity-80" />
          <text x={10} y={30} fill="#884444" fontSize={9} fontFamily="monospace" fontWeight="bold">LANE 1</text>
          <text x={10} y={90} fill="#884444" fontSize={9} fontFamily="monospace" fontWeight="bold">LANE 2</text>
          <text x={10} y={150} fill="#884444" fontSize={9} fontFamily="monospace" fontWeight="bold">LANE 3</text>
          <text x={10} y={210} fill="#884444" fontSize={9} fontFamily="monospace" fontWeight="bold">LANE 4</text>
        </>
      );
    } else if (sport === "cricket") {
      return (
        <>
          <rect width={width} height={height} fill="#181c14" stroke="#2a3322" strokeWidth={2} />
          {/* Cricket Pitch center strip */}
          <rect x={width / 2 - 70} y={height / 2 - 40} width={140} height={80} rx={4} fill="rgba(80, 70, 50, 0.1)" stroke="#52525b" strokeWidth={1} />
          {/* Crease Lines */}
          <line x1={width / 2 - 50} y1={height / 2 - 40} x2={width / 2 - 50} y2={height / 2 + 40} stroke="#71717a" strokeWidth={1.5} />
          <line x1={width / 2 + 50} y1={height / 2 - 40} x2={width / 2 + 50} y2={height / 2 + 40} stroke="#71717a" strokeWidth={1.5} />
          {/* Wickets representer */}
          <circle cx={width / 2 - 50} cy={height / 2} r={3} fill="#ea580c" />
          <circle cx={width / 2 + 50} cy={height / 2} r={3} fill="#ea580c" />
        </>
      );
    } else {
      // General court grid lines
      return (
        <>
          <rect width={width} height={height} fill="#0d0e12" stroke="#222530" strokeWidth={2} />
          <line x1={width / 2} y1={0} x2={width / 2} y2={height} stroke="#222530" strokeWidth={1} />
          <line x1={0} y1={height / 2} x2={width} y2={height / 2} stroke="#222530" strokeWidth={1} />
        </>
      );
    }
  };

  // Get matching team styling for cinematic theme
  const getPlayerVARSkin = (team: string) => {
    switch (team) {
      case "A":
        return { 
          fill: "rgb(29, 78, 216)", // Rich Deep Blue
          glow: "rgba(37, 99, 235, 0.4)",
          text: "#ffffff",
          badge: "bg-blue-900 border-blue-700 text-blue-200"
        }; 
      case "B":
        return { 
          fill: "rgb(185, 28, 28)", // Rich Deep Red
          glow: "rgba(220, 38, 38, 0.4)",
          text: "#ffffff",
          badge: "bg-red-900 border-red-700 text-red-100"
        };
      case "referee":
        return { 
          fill: "#facc15", // Neon Yellow-Gold Custom
          glow: "rgba(250, 204, 21, 0.4)",
          text: "#000000",
          badge: "bg-yellow-950 border-yellow-700 text-yellow-300"
        };
      case "ball":
        return { 
          fill: "#ff7a00", // High Contrast Orange Sphere
          glow: "rgba(255, 122, 0, 0.6)",
          text: "#ffffff",
          badge: "bg-orange-950 border-orange-700 text-orange-300"
        };
      default:
        return { 
          fill: "#52525b", 
          glow: "rgba(82, 82, 91, 0.3)",
          text: "#ffffff",
          badge: "bg-zinc-800 border-zinc-700 text-zinc-300"
        };
    }
  };

  // Determine critical overlay markers
  const isDecisionPoint = currentFrame.highlight && (
    currentFrame.highlight.label?.toLowerCase().includes("violation") || 
    currentFrame.highlight.label?.toLowerCase().includes("infraction") ||
    currentFrame.highlight.label?.toLowerCase().includes("lifted") ||
    currentFrame.highlight.label?.toLowerCase().includes("out")
  );

  // Apply Camera Angle modifications (Pan/Zoom filters)
  const getCameraTransform = () => {
    if (cameraAngle === "zoom" && currentFrame.highlight) {
      // Crop focus center on the annotated highlight marker coordinate
      const targetX = currentFrame.highlight.x;
      const targetY = currentFrame.highlight.y;
      
      // Interpolate center zoom
      const zoomX = width / 2 - targetX * 1.6;
      const zoomY = height / 2 - targetY * 1.6;
      return `translate(${zoomX}px, ${zoomY}px) scale(1.6)`;
    } else if (cameraAngle === "referee") {
      // Simulate referee bodycam (slightly offset, skewed, with active vignette filter)
      const refPlayer = currentFrame.players.find(p => p.team === "referee") || currentFrame.players[0];
      if (refPlayer) {
        const transX = width / 2 - refPlayer.x * 1.3 - 20;
        const transY = height / 2 - refPlayer.y * 1.3 - 20;
        return `translate(${transX}px, ${transY}px) scale(1.35)`;
      }
    }
    return "translate(0px, 0px) scale(1)";
  };

  return (
    <div className="bg-zinc-950 text-white rounded-2xl border border-zinc-900 shadow-2xl overflow-hidden flex flex-col font-sans" id="video-evidence-monitor-view">
      
      {/* Broadcast System Header Line */}
      <div className="bg-zinc-900/90 border-b border-zinc-800/80 px-4 py-3 flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-2.5">
          <div className="flex items-center justify-center w-5.5 h-5.5 bg-red-650 rounded-md animate-pulse">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
          </div>
          <div>
            <div className="flex items-center gap-1.5 leading-none">
              <span className="text-[10px] font-mono tracking-widest font-extrabold text-red-500 uppercase">
                {t.replayCenter}
              </span>
              <span className="text-[8px] bg-zinc-800 border border-zinc-700 px-1 py-0.2 rounded font-mono font-bold text-zinc-400">
                VAR_SYS_7.1
              </span>
            </div>
            <h4 className="text-[11px] font-mono font-semibold text-zinc-400 tracking-tight mt-0.5">
              {scenario.title} • {scenario.ruleReference}
            </h4>
          </div>
        </div>

        {/* Status Pills */}
        <div className="flex items-center gap-2">
          {isDecisionPoint ? (
            <div className="flex items-center gap-1 px-2.5 py-1 rounded bg-red-950/90 border border-red-850 text-red-400 text-[10px] font-mono font-bold uppercase tracking-wider animate-pulse">
              <AlertTriangle className="w-3.5 h-3.5" />
              {t.criticalDecision}
            </div>
          ) : (
            <div className="flex items-center gap-1 px-2.5 py-1 rounded bg-zinc-900 border border-zinc-800 text-zinc-400 text-[10px] font-mono font-bold tracking-wider uppercase">
              <CheckCircle className="w-3.5 h-3.5 text-zinc-500" />
              {t.goodDecision}
            </div>
          )}
          <span className="text-[9.5px] font-mono bg-zinc-900 border border-zinc-800 text-emerald-400 px-2 py-1 rounded font-bold uppercase shrink-0">
            {t.systemReady}
          </span>
        </div>
      </div>

      {/* Main split interactive board deck: Left is Simulated Camera / Right is segment clips details */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        
        {/* Left column: Video stream screen container (Col span: 8) */}
        <div className="lg:col-span-8 flex flex-col p-4 bg-zinc-950 border-r border-zinc-900">
          
          {/* Camera Feed Stage Frame */}
          <div className="relative w-full overflow-hidden bg-[#050508] rounded-xl border border-zinc-900/90 aspect-[16/10] flex flex-col shadow-2xl">
            
            {/* TV Overlay lines & Scanlines */}
            <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.03)_0%,transparent_100%)] z-10" />
            <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[size:100%_4px,3px_100%] opacity-20 z-10" />
            
            {/* Camera Overlay HUD Text */}
            <div className="absolute top-3 left-3 z-10 font-mono text-[9.5px] text-zinc-400 flex flex-col gap-0.5 select-none bg-black/60 px-2.5 py-1.5 rounded border border-zinc-900/50">
              <div className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-ping inline-block shrink-0" />
                <span className="text-white font-extrabold tracking-widest">[VAR DIRECT INGEST]</span>
              </div>
              <span className="text-zinc-500">FORMAT: 1080P PRORES 60FPS</span>
              <span className="text-zinc-500 font-bold text-[8.5px] uppercase mt-0.5 text-yellow-500">
                MODE: {cameraAngle === "wide" ? t.wideCam : cameraAngle === "zoom" ? t.zoomCam : t.refCam} ({playbackSpeed}x)
              </span>
            </div>

            <div className="absolute top-3 right-3 z-10 font-mono text-[10px] text-zinc-300 flex flex-col items-end gap-0.5 select-none bg-black/70 px-2.5 py-1.5 rounded border border-zinc-900/50 text-right">
              <span className="text-yellow-400 font-bold uppercase tracking-wider">{t.timeText}</span>
              <span className="text-white font-extrabold tracking-widest text-[11px] font-mono leading-none mt-1">
                {currentTimecode}
              </span>
            </div>

            {/* Video Canvas Stage with transformation */}
            <div 
              className="w-full h-full flex items-center justify-center relative select-none overflow-hidden transition-all duration-700 ease-out"
              style={{ 
                transform: getCameraTransform(),
                transformOrigin: cameraAngle === "zoom" && currentFrame.highlight ? `${currentFrame.highlight.x}px ${currentFrame.highlight.y}px` : "center center"
              }}
            >
              <svg
                viewBox={`0 0 ${width} ${height}`}
                className="w-full h-auto aspect-[15/8] overflow-hidden"
              >
                {/* Tactical Court Background markings */}
                {renderCourtBackground()}

                {/* Render Highlights Overlay if available */}
                {currentFrame.highlight && (
                  <g className="transition-all duration-500">
                    {currentFrame.highlight.type === "circle" && (
                      <circle
                        cx={currentFrame.highlight.x}
                        cy={currentFrame.highlight.y}
                        r={currentFrame.highlight.r || 22}
                        fill={currentFrame.highlight.color || "rgba(239, 68, 68, 0.15)"}
                        stroke="#ef4444"
                        strokeWidth={2}
                        strokeDasharray="4,3"
                        className="animate-pulse"
                      />
                    )}
                    {currentFrame.highlight.type === "rect" && (
                      <rect
                        x={currentFrame.highlight.x}
                        y={currentFrame.highlight.y}
                        width={currentFrame.highlight.width || 40}
                        height={currentFrame.highlight.height || 40}
                        fill={currentFrame.highlight.color || "rgba(239, 68, 68, 0.15)"}
                        stroke="#ef4444"
                        strokeWidth={2}
                        strokeDasharray="4,4"
                      />
                    )}
                    {currentFrame.highlight.type === "line" && (
                      <line
                        x1={currentFrame.highlight.x}
                        y1={currentFrame.highlight.y}
                        x2={currentFrame.highlight.x2 || currentFrame.highlight.x}
                        y2={currentFrame.highlight.y2 || currentFrame.highlight.y}
                        stroke="#ef4444"
                        strokeWidth={2.5}
                      />
                    )}

                    {/* HUD Lens Tag Label */}
                    <g className="transition-all duration-550">
                      <rect
                        x={currentFrame.highlight.x - 55}
                        y={currentFrame.highlight.y > 40 ? currentFrame.highlight.y - 32 : currentFrame.highlight.y + 18}
                        width={110}
                        height={16}
                        rx={3}
                        fill="#000000"
                        stroke="#52525b"
                        strokeWidth={1}
                        className="opacity-90"
                      />
                      <text
                        x={currentFrame.highlight.x}
                        y={currentFrame.highlight.y > 40 ? currentFrame.highlight.y - 20 : currentFrame.highlight.y + 30}
                        fill="#ff6a6a"
                        fontSize={8.5}
                        fontFamily="monospace"
                        fontWeight="bold"
                        textAnchor="middle"
                      >
                        {currentFrame.highlight.label || "FOCUS FIELD"}
                      </text>
                    </g>
                  </g>
                )}

                {/* Draw Player spheres */}
                {currentFrame.players.map((plyr: TacticalPlayer) => {
                  const skin = getPlayerVARSkin(plyr.team);
                  const isBall = plyr.team === "ball";
                  
                  return (
                    <g key={plyr.id} className="transition-all duration-500 ease-out cursor-default">
                      {/* Interactive focus ring on selected frame indicators */}
                      {currentFrame.highlight && Math.abs(currentFrame.highlight.x - plyr.x) < 30 && Math.abs(currentFrame.highlight.y - plyr.y) < 30 && (
                        <circle
                          cx={plyr.x}
                          cy={plyr.y}
                          r={isBall ? 14 : 20}
                          fill="none"
                          stroke="#eab308"
                          strokeWidth={1}
                          strokeDasharray="2,2"
                          className="animate-spin"
                          style={{ animationDuration: "12s" }}
                        />
                      )}

                      {/* Glower Backdrop */}
                      <circle
                        cx={plyr.x}
                        cy={plyr.y}
                        r={isBall ? 8 : 12}
                        fill="transparent"
                        stroke={skin.glow}
                        strokeWidth={6}
                        className="opacity-60"
                      />

                      {/* Core Circle */}
                      <circle
                        cx={plyr.x}
                        cy={plyr.y}
                        r={isBall ? 7 : 11}
                        fill={skin.fill}
                        stroke={isBall ? "#ffedd5" : "rgba(255, 255, 255, 0.4)"}
                        strokeWidth={1.5}
                      />

                      {/* Label Text */}
                      {!isBall && (
                        <text
                          x={plyr.x}
                          y={plyr.y + 3}
                          fontFamily="sans-serif"
                          fontSize={7}
                          fontWeight="bold"
                          fill={skin.text}
                          textAnchor="middle"
                        >
                          {plyr.label}
                        </text>
                      )}
                      
                      {/* Soccer or Basketball grooves design on ball */}
                      {isBall && (
                        <circle cx={plyr.x} cy={plyr.y} r={2} fill="#ffffff" className="opacity-80" />
                      )}
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Simulated TV Broadcast Caption ribbon overlayed directly on the bottom container bar */}
            <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/90 via-black/75 to-transparent pt-8 pb-3 px-4 z-10 flex flex-col gap-1.5">
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-yellow-400" />
                <span className="font-mono text-[9px] font-bold tracking-widest text-zinc-400 uppercase">
                  {t.annotations}
                </span>
              </div>
              <div className="bg-yellow-400 text-zinc-950 px-3.5 py-2 rounded-lg border-l-4 border-yellow-600 shadow-md transform text-xs md:text-sm font-sans font-bold leading-normal">
                {currentFrame.description}
              </div>
            </div>
          </div>

          {/* Player controls deck */}
          <div className="mt-4 flex flex-col md:flex-row items-center gap-4 justify-between border-t border-zinc-900 pt-4">
            
            {/* Play/Pause Button Group */}
            <div className="flex items-center gap-2.5">
              <button
                onClick={handleReset}
                className="p-2 rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-400 hover:text-white hover:bg-zinc-855 hover:border-zinc-700 transition-colors cursor-pointer"
                title="Reset Replay"
              >
                <RotateCcw className="w-4 h-4" />
              </button>

              <button
                onClick={() => setIsPlaying(!isPlaying)}
                className={`px-5 py-2 rounded-lg font-bold text-xs uppercase tracking-wider flex items-center gap-2 transition-all shadow-md cursor-pointer ${
                  isPlaying
                    ? "bg-amber-500 text-zinc-950 hover:bg-amber-400"
                    : "bg-white text-zinc-950 hover:bg-zinc-100"
                }`}
              >
                {isPlaying ? (
                  <>
                    <Pause className="w-3.5 h-3.5 fill-current" /> PAUSE VAR
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 fill-current" /> RUN REPLAY
                  </>
                )}
              </button>
            </div>

            {/* Interactive camera view selector tabs */}
            <div className="flex flex-col gap-1 w-full md:w-auto">
              <span className="font-mono text-[9px] tracking-wider text-zinc-500 font-bold uppercase text-center md:text-left">
                {t.cameraview}
              </span>
              <div className="flex items-center gap-1.5 bg-zinc-900/90 border border-zinc-800 p-1 rounded-lg">
                <button
                  onClick={() => setCameraAngle("wide")}
                  className={`px-2.5 py-1 text-[10.5px] font-mono font-bold rounded-md transition-all cursor-pointer ${
                    cameraAngle === "wide"
                      ? "bg-zinc-800 text-white"
                      : "text-zinc-400 hover:text-white"
                  }`}
                >
                  {t.wideCam}
                </button>
                <button
                  onClick={() => setCameraAngle("zoom")}
                  className={`px-2.5 py-1 text-[10.5px] font-mono font-bold rounded-md transition-all cursor-pointer ${
                    cameraAngle === "zoom"
                      ? "bg-zinc-800 text-white"
                      : "text-zinc-400 hover:text-white"
                  }`}
                  disabled={!currentFrame.highlight}
                >
                  {t.zoomCam}
                </button>
                <button
                  onClick={() => setCameraAngle("referee")}
                  className={`px-2.5 py-1 text-[10.5px] font-mono font-bold rounded-md transition-all cursor-pointer ${
                    cameraAngle === "referee"
                      ? "bg-zinc-800 text-white"
                      : "text-zinc-400 hover:text-white"
                  }`}
                >
                  {t.refCam}
                </button>
              </div>
            </div>

            {/* Review Playback speed options */}
            <div className="flex flex-col gap-1 w-full md:w-auto">
              <span className="font-mono text-[9px] tracking-wider text-zinc-500 font-bold uppercase text-center md:text-left">
                {t.speed}
              </span>
              <div className="flex items-center bg-zinc-900 border border-zinc-800 p-0.5 rounded-lg shrink-0 justify-center">
                {[0.25, 0.5, 1.0].map((speedValue) => (
                  <button
                    key={speedValue}
                    onClick={() => setPlaybackSpeed(speedValue)}
                    className={`px-2 py-1 text-[10px] font-mono font-bold rounded transition-colors cursor-pointer ${
                      playbackSpeed === speedValue
                        ? "bg-amber-500 text-zinc-950 font-extrabold"
                        : "text-zinc-400 hover:text-white"
                    }`}
                  >
                    {speedValue === 1.0 ? "1x (Normal)" : `${speedValue}x (Slow-mo)`}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right column: Play-by-Play Evidence Checklist Steps (Col span: 4) */}
        <div className="lg:col-span-4 p-4 flex flex-col gap-3.5 bg-zinc-900/40">
          <div className="flex items-center justify-between border-b border-zinc-800 pb-2">
            <h5 className="font-mono text-[11px] font-bold tracking-widest text-zinc-400 uppercase flex items-center gap-1.5">
              <Video className="w-4 h-4 text-amber-500 shrink-0" />
              {t.evidenceTitle}
            </h5>
            <span className="text-[10px] font-mono font-bold bg-zinc-800 text-amber-400 border border-zinc-700 px-2 py-0.5 rounded">
              {totalFrames} Segments Sourced
            </span>
          </div>

          <p className="text-[11px] text-zinc-400 leading-relaxed font-sans -mt-1.5">
            Click any segment clip below to skip the VAR player directly to that key timestamped evidence capture frame.
          </p>

          <div className="flex flex-col gap-2 overflow-y-auto max-h-[350px] pr-1 scrollbar-thin scrollbar-thumb-zinc-800 scrollbar-track-transparent">
            {scenario.frames.map((frame, index) => {
              const active = selectedFrameIndex === index;
              const hasFrameHighlight = !!frame.highlight;
              
              return (
                <div
                  key={index}
                  onClick={() => {
                    setIsPlaying(false);
                    onSelectFrame(index);
                  }}
                  className={`flex flex-col gap-1.5 p-3 rounded-lg border text-left transition-all cursor-pointer select-none ${
                    active
                      ? "bg-zinc-800 border-amber-500/80 shadow-md ring-1 ring-amber-500/20"
                      : "bg-zinc-900/60 border-zinc-800/80 hover:bg-zinc-900 hover:border-zinc-700"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className={`text-[10px] font-mono font-semibold ${active ? "text-amber-400" : "text-zinc-500"}`}>
                      CLIP SEGMENT #{index + 1}
                    </span>
                    <span className={`text-[9.5px] font-mono px-1.5 py-0.2 rounded font-bold ${active ? "bg-amber-400 text-zinc-950" : "bg-zinc-800 text-zinc-400"}`}>
                      00:0{index + 1}.25
                    </span>
                  </div>

                  <p className={`text-[11px] font-medium leading-relaxed font-sans ${active ? "text-white" : "text-zinc-300"}`}>
                    {frame.description.length > 85 ? `${frame.description.substring(0, 85)}...` : frame.description}
                  </p>

                  <div className="flex items-center justify-between border-t border-zinc-800/60 pt-1.5 mt-0.5">
                    <div className="flex items-center gap-1">
                      <Layers className="w-3 h-3 text-zinc-500" />
                      <span className="text-[9px] font-mono text-zinc-400">
                        {frame.players.filter(p => p.team !== "ball" && p.team !== "referee").length} Players tracked
                      </span>
                    </div>

                    {hasFrameHighlight && (
                      <span className="text-[8px] tracking-wider uppercase font-mono font-extrabold text-amber-500 bg-amber-950/40 border border-amber-900/40 px-1 rounded">
                        {frame.highlight?.label || "Marked Evidence"}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Quick HUD guide indicator */}
          <div className="mt-auto bg-zinc-950/70 p-3 rounded-lg border border-zinc-800/80 flex items-start gap-2.5">
            <Sliders className="w-4 h-4 text-zinc-500 shrink-0 mt-0.5" />
            <div>
              <span className="text-[10px] font-mono tracking-wider font-bold text-zinc-400 uppercase block">
                Umpire Camera Lens
              </span>
              <p className="text-[11.5px] text-zinc-500 font-sans leading-relaxed mt-0.5">
                Toggle camera angles to focus closer on the pivot steps or player coordinates. Custom coordinates are updated live below.
              </p>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
