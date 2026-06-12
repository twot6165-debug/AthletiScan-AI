import React, { useState, useEffect, useRef } from "react";
import { DemoPlayScenario, VisualFrame, TacticalPlayer, PlayReport } from "../types";
import { 
  Play, 
  Pause, 
  RotateCcw, 
  Video, 
  CheckCircle, 
  AlertTriangle, 
  Sliders, 
  Clock, 
  Sparkles, 
  Info, 
  ChevronRight, 
  BookOpen, 
  Search, 
  GraduationCap, 
  Compass, 
  Lightbulb,
  Award,
  ArrowRight
} from "lucide-react";

interface EnhancedReplaySystemProps {
  scenario: DemoPlayScenario;
  report: PlayReport | null;
  selectedFrameIndex: number;
  onSelectFrame: (index: number) => void;
  isUsingCustomClip?: boolean;
  customMediaType?: "video" | "image" | null;
  customMediaUrl?: string | null;
  customVideoRef?: React.RefObject<HTMLVideoElement | null>;
  language: string;
}

export default function EnhancedReplaySystem({
  scenario,
  report,
  selectedFrameIndex,
  onSelectFrame,
  isUsingCustomClip = false,
  customMediaType = null,
  customMediaUrl = null,
  customVideoRef,
  language
}: EnhancedReplaySystemProps) {
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(0.5); // 0.25x, 0.5x, 1x
  const [currentTimecode, setCurrentTimecode] = useState<string>("00:00.00");
  const [stepQuery, setStepQuery] = useState<string>("");
  const [cameraAngle, setCameraAngle] = useState<"wide" | "zoom" | "referee">("wide");
  
  // Ref to hold playback timer
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const stepsContainerRef = useRef<HTMLDivElement | null>(null);

  // Referee Training Quiz states
  const [quizEnabled, setQuizEnabled] = useState<boolean>(false);
  const [userGuess, setUserGuess] = useState<"VIOLATION" | "GOOD_PLAY" | null>(null);
  const [quizResponseText, setQuizResponseText] = useState<string>("");

  const totalFrames = scenario?.frames?.length || 4;
  const currentFrame = scenario?.frames?.[selectedFrameIndex] || scenario?.frames?.[0];

  // International translations map for the Enhanced Replay Studio
  const studioTranslations: Record<string, Record<string, string>> = {
    english: {
      studioTitle: "ENHANCED REPLAY STUDIO",
      studioSub: "UNIFIED VIDEO TRANSCRIPT & JUDICIAL CHRONICLE",
      playbyplay: "STEP-BY-STEP PLAY CHRONICLE",
      playbyplaySub: "Real-time key event tracking & official rule breakdowns.",
      scrubTimeline: "Scrub Replay Feed",
      quizTitle: "Umpire IQ Training Mode",
      quizSub: "Test your skills! Predict the call before viewing the AI reasoning card.",
      promptQuestion: "What is the correct ruling for this play scenario?",
      btnViolation: "Rule Violation (Foul)",
      btnClean: "Clean / Good Play",
      quizCorrect: "Correct Decision! The AI panel confirms this ruling.",
      quizWrong: "Incorrect decision. Check out the key infraction step in the chronicle to understand why.",
      playheadText: "PLAYHEAD STAGE",
      searchSteps: "Search event tags, timestamps...",
      ruleSummary: "AI VERDICT SUMMARY",
      officialRuling: "Official Ruling Detail",
      cameraText: "CAMERA",
      wideCam: "Tactical Wide",
      zoomCam: "VAR Focus Zoom",
      refCam: "Ref Bodycam",
      evidenceSegment: "SEGMENT",
      crucialMark: "Crucial Frame",
      reasoningHeader: "JUDICIAL REASONING",
      playSim: "Run Replay",
      pauseSim: "Pause Replay"
    },
    spanish: {
      studioTitle: "ESTUDIO DE REPRODUCCIÓN MEJORADO",
      studioSub: "TRANSCRIPCIÓN DE VIDEO UNIFICADA Y CRÓNICA JUDICIAL",
      playbyplay: "CRÓNICA DE JUEGO PASO A PASO",
      playbyplaySub: "Seguimiento en tiempo real y desgloses de reglas oficiales.",
      scrubTimeline: "Deslizar para avanzar",
      quizTitle: "Modo de Entrenamiento de Árbitro",
      quizSub: "¡Pon a prueba tus habilidades! Predice la decisión antes de ver el desglose de la IA.",
      promptQuestion: "¿Cuál es la decisión correcta para esta jugada?",
      btnViolation: "Violación de Regla (Falta)",
      btnClean: "Juego Limpio / Válido",
      quizCorrect: "¡Decisión Correcta! El panel de la IA confirma este veredicto.",
      quizWrong: "Decisión incorrecta. Revisa el paso de infracción clave en la crónica para entender por qué.",
      playheadText: "ESTADO DE REPRODUCCIÓN",
      searchSteps: "Buscar etiquetas de eventos, marcas...",
      ruleSummary: "RESUMEN DE VEREDICTO DE IA",
      officialRuling: "Detalle de Decisión Oficial",
      cameraText: "CÁMARA",
      wideCam: "Cámara Táctica",
      zoomCam: "Zoom de VAR",
      refCam: "Cámara de Árbitro",
      evidenceSegment: "SEGMENTO",
      crucialMark: "Fotograma Crítico",
      reasoningHeader: "RAZONAMIENTO JUDICIAL",
      playSim: "Iniciar",
      pauseSim: "Pausar"
    },
    french: {
      studioTitle: "STUDIO DE RALENTI AMÉLIORÉ",
      studioSub: "TRANSCRIPTION VIDÉO UNIFIÉE & CHRONIQUE JUGEABLE",
      playbyplay: "CHRONIQUE DU JEU ÉTAPE PAR ÉTAPE",
      playbyplaySub: "Suivi des événements clés en temps réel & décryptages des règles.",
      scrubTimeline: "Parcourir le flux",
      quizTitle: "Mode Entraînement Arbitre IQ",
      quizSub: "Testez vos compétences ! Prédisez la décision avant de voir le verdict IA.",
      promptQuestion: "Quelle est la décision correcte pour cette action ?",
      btnViolation: "Infraction (Faute)",
      btnClean: "Action Correcte / Jeu Propre",
      quizCorrect: "Décision Correcte ! Le panel d'IA confirme ce jugement.",
      quizWrong: "Décision incorrecte. Observez l'étape clé de l'infraction dans la chronique pour comprendre.",
      playheadText: "CONSOLE DE RALENTI",
      searchSteps: "Rechercher des actions, temps...",
      ruleSummary: "RÉSUMÉ DU VERDICT IA",
      officialRuling: "Détails de l'Arbitrage Officiel",
      cameraText: "CAMÉRA",
      wideCam: "Plan Large",
      zoomCam: "Zoom VAR Focal",
      refCam: "Arbitre Caméra Poitrine",
      evidenceSegment: "SÉQUENCE",
      crucialMark: "Moment Crucial",
      reasoningHeader: "RAISONNEMENT DE L'ARBITRE",
      playSim: "Lancer",
      pauseSim: "Pause"
    },
    german: {
      studioTitle: "ERWEITERTES WIEDERHOLUNGSSTUDIO",
      studioSub: "INTEGRIERTER VIDEO-TRANSKRIPT & SCHIEDSRICHTER-BERICHT",
      playbyplay: "SCHRITT-FÜR-SCHRITT SPEIL-VERLAUF",
      playbyplaySub: "Echtzeit-Ereignisverfolgung und offizielle Regelauswertungen.",
      scrubTimeline: "Vorschub-Timeline",
      quizTitle: "Schiedsrichter-IQ-Modus",
      quizSub: "Testen Sie sich selbst! Sagen Sie die Entscheidung voraus, bevor die KI entscheidet.",
      promptQuestion: "Was ist die richtige Entscheidung für diese Spielsituation?",
      btnViolation: "Regelverstoß (Foul)",
      btnClean: "Regelkonformes Spiel",
      quizCorrect: "Richtige Entscheidung! Das KI-Gremium bestätigt dieses Urteil.",
      quizWrong: "Falsche Entscheidung. Prüfen Sie die entscheidende Phase im Spiel-Verlauf.",
      playheadText: "WIEDERHOLUNGSMODUS",
      searchSteps: "Events, Zeitstempel suchen...",
      ruleSummary: "KI-VERDIKTZUSAMMENFASSUNG",
      officialRuling: "Offizielle Entscheidung im Detail",
      cameraText: "KAMERA",
      wideCam: "Taktische Weite",
      zoomCam: "VAR Fokus Zoom",
      refCam: "Bodycam Schiri",
      evidenceSegment: "SEGMENT",
      crucialMark: "Entscheidungs-Bild",
      reasoningHeader: "URTEILSBEGRÜNDUNG",
      playSim: "Abspielen",
      pauseSim: "Pause"
    },
    japanese: {
      studioTitle: "高度なリプレイ分析スタジオ",
      studioSub: "ビデオ映像とオフィシャル判定レポートの同期検証",
      playbyplay: "ステップ・バイ・ステップ プレイ検証",
      playbyplaySub: "タイムラインに沿ったルール判定根拠とキーイベント分析。",
      scrubTimeline: "リプレイ送り・戻し",
      quizTitle: "レフェリーIQ訓練モード",
      quizSub: "実力テスト！AIのルール解説を閲覧する前に、自身の判定をシミュレート。",
      promptQuestion: "このプレイシーケンスにおける正しい判定は何ですか？",
      btnViolation: "バイオレーション（反則）",
      btnClean: "クリーンプレイ（合法）",
      quizCorrect: "正解です！AI判定パネルはあなたの判断を裏付けています。",
      quizWrong: "不正解です。時系列検証内の「決定的瞬間」で原因を確認しましょう。",
      playheadText: "リプレイステージ",
      searchSteps: "イベントタグやタイムスタンプで検索...",
      ruleSummary: "AI 判定サマリー",
      officialRuling: "公式ルール解説",
      cameraText: "カメラ角度",
      wideCam: "戦術ワイド",
      zoomCam: "VARフォーカスズーム",
      refCam: "審判カメラ",
      evidenceSegment: "セグメント",
      crucialMark: "決定的瞬間",
      reasoningHeader: "審判司法推論の解説",
      playSim: "リプレイ開始",
      pauseSim: "リプレイ一時停止"
    },
    portuguese: {
      studioTitle: "ESTÚDIO DE REPLAY APRIMORADO",
      studioSub: "TRANSCRIÇÃO DE VÍDEO UNIFICADA E CRÔNICA JUDICIAL",
      playbyplay: "CRÔNICA DE JOGO PASSO A PASSO",
      playbyplaySub: "Rastreamento de campo em tempo real e regras oficiais.",
      scrubTimeline: "Deslizar Timeline",
      quizTitle: "Modo Treino Umpire IQ",
      quizSub: "Teste suas habilidades! Preveja a chamada antes de ver a decisão da IA.",
      promptQuestion: "Qual é a decisão correta para este lance de jogo?",
      btnViolation: "Infração de Regra (Falta)",
      btnClean: "Jogada Legal / Limpa",
      quizCorrect: "Decisão Correta! O painel de IA confirma sua análise.",
      quizWrong: "Decisão incorreta. Reveja o ponto de infração fundamental na crônica.",
      playheadText: "ESTADO DE EXIBIÇÃO",
      searchSteps: "Buscar eventos, carimbos...",
      ruleSummary: "RESUMO DO VEREDICTO IA",
      officialRuling: "Detalhe da Decisão Oficial",
      cameraText: "CÂMERA",
      wideCam: "Tática Ampla",
      zoomCam: "VAR Foco Zoom",
      refCam: "Árbitro Bodycam",
      evidenceSegment: "SEGMENTO",
      crucialMark: "Frame de Decisão",
      reasoningHeader: "RAZÃO DA DECISÃO",
      playSim: "Iniciar",
      pauseSim: "Pausar"
    },
    italian: {
      studioTitle: "STUDIO REPLAY AVANZATO",
      studioSub: "CRONISTORIA INTEGRATA E ANALISI MULTI-CAMERA VAR",
      playbyplay: "CRONISTORIA DI GIOCO PASSO PASSO",
      playbyplaySub: "Tracciamento in tempo reale degli eventi chiave e violazioni.",
      scrubTimeline: "Scorri la riproduzione",
      quizTitle: "Allenamento Arbitro IQ",
      quizSub: "Mettiti alla prova! Pronuncia la decisione prima di leggere l'analisi dell'IA.",
      promptQuestion: "Qual è il verdetto corretto per questa situazione di gioco?",
      btnViolation: "Violazione Regolamento (Fallo)",
      btnClean: "Azione Regolare / Gioco Pulito",
      quizCorrect: "Decisione Esatta! L'analisi dell'IA conferma la tua chiamata.",
      quizWrong: "Sbagliato. Esamina il fotogramma di infrazione nella cronistoria.",
      playheadText: "CONSOLLE REPLAY",
      searchSteps: "Cerca parole chiave, secondi...",
      ruleSummary: "RIASSUNTO VERDETTO IA",
      officialRuling: "Motivazione Ufficiale Arbitro",
      cameraText: "INQUADRATURA",
      wideCam: "Tattica Ampia",
      zoomCam: "Zoom VAR Focus",
      refCam: "Bodycam Arbitro",
      evidenceSegment: "SEGMENTO",
      crucialMark: "Fotogramma Chiave",
      reasoningHeader: "MOTIVAZIONE DETTAGLIATA",
      playSim: "Avvia Replay",
      pauseSim: "Sospendi Replay"
    },
    chinese: {
      studioTitle: "高阶智能视频慢回放",
      studioSub: "全维场上态势追踪与规则裁判细节系统",
      playbyplay: "事件追踪逐帧详解 (Play-by-Play)",
      playbyplaySub: "多点轨迹视觉捕捉与赛事条文针对性解析。",
      scrubTimeline: "按进度条寻帧",
      quizTitle: "模拟主裁判IQ强化测验",
      quizSub: "裁判评级实战！尝试在查看AI视觉引擎结论前做出合规判罚。",
      promptQuestion: "对此刻场上的行为逻辑，正确的判罚应当是？",
      btnViolation: "判定犯规 (Violation)",
      btnClean: "合法动作 (Clean Play)",
      quizCorrect: "判定正确！AI裁判智库完全印证了您的独立决断。",
      quizWrong: "判定失准。请仔细查阅右侧分析线索中的“违例决断画面”进行温习。",
      playheadText: "赛事监控屏幕",
      searchSteps: "搜索事件关键帧、耗时标记...",
      ruleSummary: "AI 裁决核心要素综述",
      officialRuling: "判规法则细则",
      cameraText: "视角源信号",
      wideCam: "球场全景",
      zoomCam: "VAR高精度放大",
      refCam: "裁判随身机位",
      evidenceSegment: "关键帧",
      crucialMark: "违例决断画面",
      reasoningHeader: "违例动作法规研判分析",
      playSim: "循环回放",
      pauseSim: "暂停回放"
    },
    tagalog: {
      studioTitle: "PINAHUSAY NA REPLAY STUDIO",
      studioSub: "PINAGSAMANG VIDEO TRANSCRIPT & OPISYAL NA REKORD NG PASYA",
      playbyplay: "PASO-PASONG KRONIKA NG LARO",
      playbyplaySub: "Real-time na pagsubaybay sa mga pangyayari at pagsusuri ng mga batas.",
      scrubTimeline: "Hilahin para i-scrub ang replay",
      quizTitle: "Umpire IQ Training Mode",
      quizSub: "Subukan ang iyong kaalaman! Hulaan ang pasya bago tingnan ang AI analysis.",
      promptQuestion: "Ano ang tamang pagpapasya para sa sitwasyong ito?",
      btnViolation: "Paglabag sa Batas (Foul)",
      btnClean: "Malinis na Laro (Walang Error)",
      quizCorrect: "Tamang Desisyon! Kinumpirma ng AI panel ang iyong pasya.",
      quizWrong: "Maling desisyon. Tingnan ang kwento ng infraction sa ibaba upang malaman kung bakit.",
      playheadText: "LUGAR NG REPLAY",
      searchSteps: "Maghanap ng tag ng event, oras...",
      ruleSummary: "BUOD NG PASYA NG AI",
      officialRuling: "Detalye ng Opisyal na Pasya",
      cameraText: "TANAW",
      wideCam: "Malawak na Tanaw",
      zoomCam: "VAR Zoom Focus",
      refCam: "Ref Bodycam",
      evidenceSegment: "PARTE NG REKORD",
      crucialMark: "Pasya sa Infraction",
      reasoningHeader: "KATWIRAN NG PAGPAPASYA",
      playSim: "Ipatakbo",
      pauseSim: "I-pause"
    }
  };

  const currentLangCode = language.toLowerCase();
  const t = studioTranslations[currentLangCode] || studioTranslations.english;

  // Sync Timer Playback Loop
  useEffect(() => {
    if (isPlaying) {
      const baseDelay = 1300;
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

  // Handle auto-scroll timeline step container to keep the active segment visible
  useEffect(() => {
    if (stepsContainerRef.current) {
      const activeElement = stepsContainerRef.current.querySelector(`[data-step-index="${selectedFrameIndex}"]`);
      if (activeElement) {
        activeElement.scrollIntoView({
          behavior: "smooth",
          block: "nearest"
        });
      }
    }
  }, [selectedFrameIndex]);

  const handleReset = () => {
    setIsPlaying(false);
    onSelectFrame(0);
    setUserGuess(null);
    setQuizResponseText("");
  };

  // Check if active step is crucial (contains infraction or whistle)
  const isCrucialActive = report?.timeline?.[selectedFrameIndex]?.isCrucial || currentFrame?.highlight?.label?.toLowerCase().includes("violation") || false;

  // Handle Ref IQ Quiz response click
  const handleQuizAnswer = (guess: "VIOLATION" | "GOOD_PLAY") => {
    setUserGuess(guess);
    const actualVerdict = report?.verdict || scenario?.type || "VIOLATION";
    if (guess === actualVerdict) {
      setQuizResponseText(t.quizCorrect);
    } else {
      setQuizResponseText(t.quizWrong);
    }
  };

  // Dimensions of SVG arena
  const width = 450;
  const height = 240;

  // Render court markings based on sport
  const renderCourtBackground = () => {
    const sport = scenario?.sport?.toLowerCase() || "basketball";
    if (sport === "basketball") {
      return (
        <>
          <rect width={width} height={height} fill="#09090b" stroke="#1d1d21" strokeWidth={2} />
          {/* Main court paint */}
          <rect x={width - 150} y={height / 2 - 50} width={150} height={100} fill="rgba(39, 39, 42, 0.25)" stroke="#3f3f46" strokeWidth={1} />
          {/* Free throw circle */}
          <circle cx={width - 150} cy={height / 2} r={40} fill="none" stroke="#3f3f46" strokeWidth={1} />
          {/* Three point line */}
          <path d={`M ${width} 15 A 210 210 0 0 0 ${width} 225`} fill="none" stroke="#a1a1aa" strokeWidth={1.5} strokeDasharray="3,3" />
          {/* Restricted area arc */}
          <path d={`M ${width - 40} ${height / 2 - 30} A 30 30 0 0 1 ${width - 40} ${height / 2 + 30}`} fill="none" stroke="#27272a" strokeWidth={1} />
          {/* Backboard and Rim */}
          <line x1={width - 15} y1={height / 2 - 20} x2={width - 15} y2={height / 2 + 20} stroke="#a1a1aa" strokeWidth={3} />
          <circle cx={width - 25} cy={height / 2} r={10} fill="none" stroke="#ea580c" strokeWidth={2} />
        </>
      );
    } else if (sport === "soccer") {
      return (
        <>
          <rect width={width} height={height} fill="#020205" stroke="#1c1c1f" strokeWidth={2} />
          {/* Goalbox and Penalty box */}
          <rect x={width - 120} y={height / 2 - 80} width={120} height={160} fill="rgba(24, 24, 27, 0.3)" stroke="#3f3f46" strokeWidth={1} />
          <rect x={width - 40} y={height / 2 - 45} width={40} height={90} fill="none" stroke="#27272a" strokeWidth={1} />
          {/* Center spot boundary */}
          <line x1={0} y1={0} x2={0} y2={height} stroke="#27272a" strokeWidth={1.5} />
          <path d={`M 0 ${height / 2 - 60} A 60 0 0 0 1 0 ${height / 2 + 60}`} fill="none" stroke="#27272a" strokeWidth={1} />
          {/* Penalty location dot */}
          <circle cx={width - 90} cy={height / 2} r={3} fill="#71717a" />
          {/* Penalty Box Arc */}
          <path d={`M ${width - 120} ${height / 2 - 30} A 40 40 0 0 0 ${width - 120} ${height / 2 + 30}`} fill="none" stroke="#3f3f46" strokeWidth={1} />
        </>
      );
    } else if (sport === "athletics") {
      return (
        <>
          <rect width={width} height={height} fill="#140808" stroke="#2c1414" strokeWidth={2} />
          <line x1={0} y1={height * 0.25} x2={width} y2={height * 0.25} stroke="#3d1b1b" strokeWidth={1} strokeDasharray="6,3" />
          <line x1={0} y1={height * 0.5} x2={width} y2={height * 0.5} stroke="#3d1b1b" strokeWidth={1.5} />
          <line x1={0} y1={height * 0.75} x2={width} y2={height * 0.75} stroke="#3d1b1b" strokeWidth={1} strokeDasharray="6,3" />
          <line x1={width - 80} y1={0} x2={width - 80} y2={height} stroke="#dc2626" strokeWidth={2} className="opacity-80" />
        </>
      );
    } else if (sport === "cricket") {
      return (
        <>
          <rect width={width} height={height} fill="#0d1109" stroke="#1f2618" strokeWidth={2} />
          <rect x={width / 2 - 70} y={height / 2 - 40} width={140} height={80} rx={4} fill="rgba(82, 82, 91, 0.05)" stroke="#3f3f46" strokeWidth={1} />
          <line x1={width / 2 - 50} y1={height / 2 - 40} x2={width / 2 - 50} y2={height / 2 + 40} stroke="#52525b" strokeWidth={1.5} />
          <line x1={width / 2 + 50} y1={height / 2 - 40} x2={width / 2 + 50} y2={height / 2 + 40} stroke="#52525b" strokeWidth={1.5} />
          <circle cx={width / 2 - 50} cy={height / 2} r={3} fill="#ea580c" />
          <circle cx={width / 2 + 50} cy={height / 2} r={3} fill="#ea580c" />
        </>
      );
    } else {
      return (
        <>
          <rect width={width} height={height} fill="#09090b" stroke="#18181b" strokeWidth={2} />
          <line x1={width / 2} y1={0} x2={width / 2} y2={height} stroke="#18181b" strokeWidth={1} />
          <line x1={0} y1={height / 2} x2={width} y2={height / 2} stroke="#18181b" strokeWidth={1} />
        </>
      );
    }
  };

  // Get matching team styling for cinematic theme
  const getPlayerVARSkin = (team: string) => {
    switch (team) {
      case "A":
        return { 
          fill: "rgb(29, 78, 216)", 
          glow: "rgba(37, 99, 235, 0.3)",
          text: "#ffffff"
        }; 
      case "B":
        return { 
          fill: "rgb(185, 28, 28)", 
          glow: "rgba(220, 38, 38, 0.3)",
          text: "#ffffff"
        };
      case "referee":
        return { 
          fill: "#facc15", 
          glow: "rgba(250, 204, 21, 0.3)",
          text: "#000000"
        };
      case "ball":
        return { 
          fill: "#f97316", 
          glow: "rgba(249, 115, 22, 0.5)",
          text: "#ffffff"
        };
      default:
        return { 
          fill: "#52525b", 
          glow: "rgba(82, 82, 91, 0.2)",
          text: "#ffffff"
        };
    }
  };

  // Camera Zoom Logic
  const getCameraTransform = () => {
    if (cameraAngle === "zoom" && currentFrame?.highlight) {
      const targetX = currentFrame.highlight.x;
      const targetY = currentFrame.highlight.y;
      const zoomX = width / 2 - targetX * 1.5;
      const zoomY = height / 2 - targetY * 1.5;
      return `translate(${zoomX}px, ${zoomY}px) scale(1.5)`;
    } else if (cameraAngle === "referee") {
      const refPlayer = currentFrame?.players?.find(p => p.team === "referee") || currentFrame?.players?.[0];
      if (refPlayer) {
        const transX = width / 2 - refPlayer.x * 1.25 - 15;
        const transY = height / 2 - refPlayer.y * 1.25 - 15;
        return `translate(${transX}px, ${transY}px) scale(1.25)`;
      }
    }
    return "translate(0px, 0px) scale(1)";
  };

  // Map elements from the currentFrame players or fallback
  const playersToRender = currentFrame?.players || [];

  // Filter timeline segments by query if searched
  const timelineSegments = report?.timeline || [];
  const filteredTimeline = timelineSegments.filter((item, index) => {
    if (!stepQuery.trim()) return true;
    const q = stepQuery.toLowerCase();
    return (
      item.action.toLowerCase().includes(q) ||
      item.details.toLowerCase().includes(q) ||
      item.timestamp.toLowerCase().includes(q) ||
      `segment ${index + 1}`.includes(q)
    );
  });

  return (
    <div className="bg-zinc-950 text-white rounded-2xl border border-zinc-900 shadow-2xl overflow-hidden flex flex-col font-sans" id="enhanced-replay-studio-view">
      
      {/* Upper Title HUD Ribbon */}
      <div className="bg-zinc-900 border-b border-zinc-800/80 px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-pulse shrink-0" />
            <h3 className="font-sans font-black tracking-wider text-sm text-amber-500 uppercase leading-none">
              {t.studioTitle}
            </h3>
            <span className="text-[9px] font-mono font-bold bg-zinc-800 border border-zinc-700 text-zinc-400 px-1.5 py-0.2 rounded mt-0.5">
              HUD ENGINE V2
            </span>
          </div>
          <span className="text-[10.5px] font-mono font-semibold text-zinc-500 mt-1.5 block tracking-tight">
            {t.studioSub}
          </span>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-center">
          <button
            onClick={() => setQuizEnabled(!quizEnabled)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold leading-none flex items-center gap-1.5 border transition-all cursor-pointer ${
              quizEnabled 
                ? "bg-amber-500 text-zinc-950 border-amber-600 shadow" 
                : "bg-zinc-850 hover:bg-zinc-800 text-zinc-300 border-zinc-805"
            }`}
          >
            <GraduationCap className="w-4.5 h-4.5 shrink-0" />
            <span>Ref Training IQ</span>
          </button>

          <span className="px-2.5 py-1 rounded bg-zinc-950/80 border border-emerald-950/80 text-emerald-400 text-[10px] font-mono uppercase font-black">
            AI SYNC OK
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12">
        
        {/* LEFT COLUMN: Screen feed & Interactive control decks */}
        <div className="lg:col-span-7 flex flex-col p-4 md:p-5 bg-zinc-950 border-r border-zinc-900/60 gap-4.5">
          
          {/* Replay Screen Box Overlayed */}
          <div className="relative w-full overflow-hidden bg-[#050508] rounded-xl border border-zinc-900 aspect-[16/10] flex flex-col shadow-2xl max-w-2xl mx-auto">
            {/* Scanlines and Grid Overlays */}
            <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.02)_0%,transparent_100%)] z-10" />
            <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.04),rgba(0,255,0,0.01),rgba(0,0,255,0.04))] bg-[size:100%_4px,3px_100%] opacity-25 z-10" />

            {/* Live Stamp overlay */}
            <div className="absolute top-3 left-3 z-10 py-1.5 px-2.5 rounded bg-black/75 border border-zinc-850 text-[10px] font-mono tracking-wider flex items-center gap-2 select-none">
              <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-ping inline-block shrink-0" />
              <span className="text-white font-extrabold font-mono tracking-widest">[REPLAY CONSOLE]</span>
            </div>

            <div className="absolute top-3 right-3 z-10 font-mono text-[10.5px] text-zinc-300 flex flex-col items-end gap-0.5 bg-black/70 px-2.5 py-1.5 rounded border border-zinc-800/60 select-none">
              <span className="text-amber-500 font-extrabold uppercase tracking-wide text-[8.5px]">TIME ANCHOR</span>
              <span className="text-white font-bold tracking-widest">
                {report?.timeline?.[selectedFrameIndex]?.timestamp || `00:0${selectedFrameIndex + 1}.25`}
              </span>
            </div>

            {/* Interactive Screen Display (Custom clip or preset play animations) */}
            <div className="w-full h-full flex items-center justify-center relative select-none overflow-hidden transition-all duration-700 ease-out p-1">
              {isUsingCustomClip && customMediaUrl ? (
                // Custom Upload Media
                customMediaType === "image" ? (
                  <img
                    src={customMediaUrl}
                    alt="Uploaded Play Screen Shot"
                    className="max-h-[240px] w-auto h-auto object-contain rounded border border-zinc-800"
                  />
                ) : (
                  <video
                    ref={customVideoRef}
                    src={customMediaUrl}
                    controls
                    autoPlay
                    loop
                    playsInline
                    className="max-h-[240px] w-auto h-auto rounded border border-zinc-850"
                  />
                )
              ) : (
                // Direct Tactical SVG Player Frame
                <div 
                  className="w-full h-full flex items-center justify-center transition-all duration-700 ease-out"
                  style={{ 
                    transform: getCameraTransform(),
                    transformOrigin: cameraAngle === "zoom" && currentFrame?.highlight ? `${currentFrame.highlight.x}px ${currentFrame.highlight.y}px` : "center center"
                  }}
                >
                  <svg
                    viewBox={`0 0 ${width} ${height}`}
                    className="w-full h-auto aspect-[15/8] overflow-hidden rounded-lg shadow-inner"
                  >
                    {renderCourtBackground()}

                    {/* Highlights Overlay Circle or boxes */}
                    {currentFrame?.highlight && (
                      <g className="transition-all duration-500">
                        {currentFrame.highlight.type === "circle" && (
                          <circle
                            cx={currentFrame.highlight.x}
                            cy={currentFrame.highlight.y}
                            r={currentFrame.highlight.r || 22}
                            fill={currentFrame.highlight.color || "rgba(239, 68, 68, 0.15)"}
                            stroke="#f59e0b"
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
                            stroke="#dc2626"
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
                            stroke="#dc2626"
                            strokeWidth={2.5}
                          />
                        )}

                        {/* Label HUD tags */}
                        <g className="transition-all duration-300">
                          <rect
                            x={currentFrame.highlight.x - 55}
                            y={currentFrame.highlight.y > 40 ? currentFrame.highlight.y - 30 : currentFrame.highlight.y + 16}
                            width={110}
                            height={15}
                            rx={3}
                            fill="#09090b"
                            stroke="#3f3f46"
                            strokeWidth={1}
                            className="opacity-95"
                          />
                          <text
                            x={currentFrame.highlight.x}
                            y={currentFrame.highlight.y > 40 ? currentFrame.highlight.y - 19 : currentFrame.highlight.y + 27}
                            fill="#f59e0b"
                            fontSize={8}
                            fontFamily="monospace"
                            fontWeight="bold"
                            textAnchor="middle"
                          >
                            {currentFrame.highlight.label || "EVIDENCE POINT"}
                          </text>
                        </g>
                      </g>
                    )}

                    {/* Rendering the active players */}
                    {playersToRender.map((p: TacticalPlayer) => {
                      const skin = getPlayerVARSkin(p.team);
                      const isBallObj = p.team === "ball";
                      return (
                        <g key={p.id} className="transition-all duration-500 ease-out">
                          <circle cx={p.x} cy={p.y} r={isBallObj ? 8 : 12} fill="transparent" stroke={skin.glow} strokeWidth={5} className="opacity-40" />
                          <circle cx={p.x} cy={p.y} r={isBallObj ? 6 : 10} fill={skin.fill} stroke={isBallObj ? "#ffedd5" : "rgba(255,255,255,0.35)"} strokeWidth={1} />
                          {!isBallObj && (
                            <text x={p.x} y={p.y + 3.5} fill={skin.text} fontSize={7} fontWeight="black" textAnchor="middle" className="font-sans">
                              {p.label}
                            </text>
                          )}
                          {isBallObj && (
                            <circle cx={p.x} cy={p.y} r={1.5} fill="#ffffff" />
                          )}
                        </g>
                      );
                    })}
                  </svg>
                </div>
              )}

              {/* Training IQ Interactive Quiz Overlay */}
              {quizEnabled && !userGuess && (
                <div className="absolute inset-0 bg-black/95 z-20 p-6 flex flex-col justify-center items-center text-center animate-fadeIn select-none border border-amber-500/10">
                  <GraduationCap className="w-12 h-12 text-amber-500 mb-2.5 animate-bounce" />
                  <h4 className="font-sans font-extrabold text-base text-zinc-100 tracking-tight">
                    {t.quizTitle}
                  </h4>
                  <p className="text-[11px] text-zinc-400 max-w-sm mt-1 mb-5 leading-normal">
                    {t.quizSub}
                  </p>
                  
                  <span className="text-xs font-bold text-amber-400 font-sans tracking-wide mb-3 max-w-md bg-zinc-900 border border-zinc-800 px-4 py-2.5 rounded-lg">
                    {t.promptQuestion}
                  </span>

                  <div className="flex gap-3 w-full max-w-md">
                    <button
                      onClick={() => handleQuizAnswer("VIOLATION")}
                      className="flex-1 px-4 py-3 bg-red-650 hover:bg-red-700 text-white text-xs font-black rounded-xl border border-red-800 tracking-wider shadow-lg uppercase transition-all cursor-pointer"
                    >
                      {t.btnViolation}
                    </button>
                    <button
                      onClick={() => handleQuizAnswer("GOOD_PLAY")}
                      className="flex-1 px-4 py-3 bg-emerald-650 hover:bg-emerald-700 text-white text-xs font-black rounded-xl border border-emerald-800 tracking-wider shadow-lg uppercase transition-all cursor-pointer"
                    >
                      {t.btnClean}
                    </button>
                  </div>
                </div>
              )}

              {/* Training IQ Answer Reveal overlay */}
              {quizEnabled && userGuess && (
                <div className="absolute inset-x-4 bottom-4 z-20 p-3.5 bg-zinc-900/95 rounded-xl border border-zinc-800/90 shadow-2xl animate-slideUp text-left">
                  <div className="flex items-center justify-between border-b border-zinc-800 pb-1.5 mb-2">
                    <div className="flex items-center gap-1.5">
                      <Award className="w-4.5 h-4.5 text-amber-500 shrink-0" />
                      <span className="font-mono text-[10.5px] font-bold text-amber-400 uppercase tracking-widest">{t.quizTitle} Result</span>
                    </div>
                    <button 
                      onClick={() => { setUserGuess(null); setQuizResponseText(""); }} 
                      className="text-[10px] text-zinc-400 hover:text-white underline font-semibold bg-zinc-800 px-2 py-0.5 rounded cursor-pointer"
                    >
                      Test Again
                    </button>
                  </div>
                  
                  <div className="flex items-start gap-2">
                    {userGuess === (report?.verdict || scenario?.type) ? (
                      <CheckCircle className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                    ) : (
                      <AlertTriangle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                    )}
                    <div>
                      <h5 className="font-sans font-bold text-xs text-white">
                        {quizResponseText}
                      </h5>
                      <p className="text-[10.5px] text-zinc-400 font-sans leading-relaxed mt-1">
                        <strong>AI Ruling Citation:</strong> {report?.ruleCitation || scenario?.ruleReference}. {report?.summary}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* In-Frame Live Captions Sync overlay (Explanations directly tied on the view) */}
            <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/95 via-black/80 to-transparent pt-8 pb-3.5 px-4 z-10 flex flex-col gap-1 select-none">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                  <span className="font-mono text-[9px] font-bold tracking-widest text-[#9ca3af] uppercase">
                    {t.playheadText} CAPTION
                  </span>
                </div>
                <span className="font-mono text-[9px] text-[#9ca3af] tracking-wide">
                  FRAME #{selectedFrameIndex + 1} OF {totalFrames}
                </span>
              </div>
              <div className="bg-zinc-900 border-l-4 border-amber-500/90 text-zinc-100 py-2.5 px-3.5 rounded-lg text-xs md:text-sm font-medium leading-relaxed tracking-tight shadow-md flex items-start gap-1 justify-between">
                <div>
                  <span className="text-[10px] bg-zinc-805 text-amber-500 px-1.5 py-0.2 rounded font-mono font-bold uppercase mr-1.5 shrink-0 inline-block">
                    {report?.timeline?.[selectedFrameIndex]?.timestamp || `Step ${selectedFrameIndex + 1}`}
                  </span>
                  <span className="font-semibold text-zinc-250">
                    {report?.timeline?.[selectedFrameIndex]?.action ? `${report.timeline[selectedFrameIndex].action}: ` : ""}
                  </span>
                  {report?.timeline?.[selectedFrameIndex]?.details || currentFrame?.description || "Running simulation analysis..."}
                </div>
              </div>
            </div>
          </div>

          {/* Action and Speed controls Bar below frame */}
          <div className="flex flex-wrap items-center gap-4 justify-between bg-zinc-900/40 p-4 rounded-xl border border-zinc-900">
            <div className="flex items-center gap-2">
              <button 
                onClick={handleReset}
                className="p-2 ml-0.5 rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-400 hover:text-white hover:bg-zinc-850 hover:border-zinc-700 transition-colors cursor-pointer"
                title="Reset Replay"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={() => setIsPlaying(!isPlaying)}
                className={`py-2 px-4.5 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer ${
                  isPlaying 
                    ? "bg-amber-500 text-zinc-950 hover:bg-amber-400" 
                    : "bg-white text-zinc-950 hover:bg-zinc-100"
                }`}
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5 fill-current" /> : <Play className="w-3.5 h-3.5 fill-current" />}
                <span>{isPlaying ? t.pauseSim : t.playSim}</span>
              </button>
            </div>

            {/* Custom Camera selection */}
            {!isUsingCustomClip && (
              <div className="flex flex-col gap-1">
                <span className="text-[8.5px] font-mono uppercase tracking-wider text-zinc-500 font-bold">{t.cameraText}</span>
                <div className="flex gap-1 bg-zinc-950 p-1 rounded-lg border border-zinc-900">
                  <button 
                    onClick={() => setCameraAngle("wide")} 
                    className={`px-2 py-1 text-[10px] font-mono font-bold rounded cursor-pointer ${cameraAngle === "wide" ? "bg-zinc-800 text-white" : "text-zinc-500 hover:text-white"}`}
                  >
                    {t.wideCam}
                  </button>
                  <button 
                    onClick={() => setCameraAngle("zoom")} 
                    className={`px-2 py-1 text-[10px] font-mono font-bold rounded cursor-pointer ${cameraAngle === "zoom" ? "bg-zinc-800 text-white" : "text-zinc-500 hover:text-white"}`}
                  >
                    {t.zoomCam}
                  </button>
                  <button 
                    onClick={() => setCameraAngle("referee")} 
                    className={`px-2 py-1 text-[10px] font-mono font-bold rounded cursor-pointer ${cameraAngle === "referee" ? "bg-zinc-800 text-white" : "text-zinc-500 hover:text-white"}`}
                  >
                    {t.refCam}
                  </button>
                </div>
              </div>
            )}

            {/* Playback speed selector */}
            <div className="flex flex-col gap-1">
              <span className="text-[8.5px] font-mono uppercase tracking-wider text-zinc-500 font-bold">SPEED</span>
              <div className="flex gap-1 bg-zinc-950 p-1 rounded-lg border border-zinc-900">
                {[0.25, 0.5, 1.0].map((s) => (
                  <button
                    key={s}
                    onClick={() => setPlaybackSpeed(s)}
                    className={`px-2 py-1 text-[10px] font-mono font-black rounded cursor-pointer ${playbackSpeed === s ? "bg-amber-500 text-zinc-950" : "text-zinc-500 hover:text-white"}`}
                  >
                    {s === 1.0 ? "1x" : `${s}x`}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Scrub Frame Line slider */}
          <div className="flex flex-col gap-2 bg-zinc-900/20 p-3.5 rounded-xl border border-zinc-900">
            <div className="flex justify-between items-center text-[10.5px] font-mono font-medium tracking-tight text-zinc-400">
              <span>{t.scrubTimeline}</span>
              <span className="text-zinc-500">Segment #{selectedFrameIndex + 1} / {totalFrames}</span>
            </div>
            <input
              type="range"
              min="0"
              max={totalFrames - 1}
              value={selectedFrameIndex}
              onChange={(e) => {
                setIsPlaying(false);
                onSelectFrame(parseInt(e.target.value));
              }}
              className="w-full h-1.5 rounded-lg appearance-none cursor-pointer accent-amber-500 bg-zinc-800"
            />
          </div>

        </div>

        {/* RIGHT COLUMN: Chronological details step-by-step card timeline */}
        <div className="lg:col-span-5 p-4 md:p-5 flex flex-col bg-zinc-900/25 gap-4">
          
          {/* Section banner */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-zinc-800 pb-3 gap-2">
            <div>
              <h4 className="font-mono text-xs font-extrabold tracking-widest text-[#9ca3af] uppercase flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-amber-500" />
                {t.playbyplay}
              </h4>
              <p className="text-[10.5px] text-zinc-500 mt-1">
                {t.playbyplaySub}
              </p>
            </div>
            
            <span className="text-[9.5px] font-mono tracking-wider font-bold bg-zinc-900 text-amber-500 border border-zinc-800 px-2 py-0.5 rounded self-start sm:self-center shrink-0">
              {filteredTimeline.length} Sourced Steps
            </span>
          </div>

          {/* Quick step search/filter inside card */}
          <div className="relative">
            <Search className="absolute left-3 top-2.5 w-4.5 h-4.5 text-zinc-500" />
            <input
              type="text"
              value={stepQuery}
              onChange={(e) => setStepQuery(e.target.value)}
              placeholder={t.searchSteps}
              className="w-full pl-9 pr-8 py-1.5 text-xs bg-zinc-950 border border-zinc-850 rounded-xl focus:border-zinc-700 outline-none placeholder-zinc-500 text-zinc-200 font-sans"
            />
          </div>

          {/* Timeline steps loop with interactive scroll ref */}
          <div 
            ref={stepsContainerRef}
            className="flex flex-col gap-2.5 overflow-y-auto max-h-[360px] pr-1.5 scrollbar-thin scrollbar-thumb-zinc-800"
          >
            {filteredTimeline.length > 0 ? (
              filteredTimeline.map((item, id) => {
                const isActive = selectedFrameIndex === id;
                const isViolation = item.isCrucial && (report?.verdict === "VIOLATION" || actualIsViolation(item.details));
                
                return (
                  <div
                    key={id}
                    data-step-index={id}
                    onClick={() => {
                      setIsPlaying(false);
                      onSelectFrame(id);
                    }}
                    className={`p-3 rounded-xl border text-left flex flex-col gap-2 transition-all cursor-pointer ${
                      isActive 
                        ? "bg-zinc-900/95 border-amber-500 ring-1 ring-amber-500/20 shadow-md transform scale-[1.01]" 
                        : "bg-zinc-950 border-zinc-900/60 hover:bg-zinc-900 hover:border-zinc-800"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className={`text-[9.5px] font-mono font-bold uppercase ${isActive ? "text-amber-500" : "text-zinc-500"}`}>
                        {t.evidenceSegment} #{id + 1}
                      </span>

                      <div className="flex items-center gap-1.5">
                        {item.isCrucial && (
                          <span className={`text-[8px] font-mono tracking-wider font-extrabold px-1.5 py-0.2 rounded uppercase ${
                            isViolation ? "bg-red-950 text-red-400 border border-red-900/50" : "bg-emerald-950 text-emerald-400 border border-emerald-900/50"
                          }`}>
                            {t.crucialMark}
                          </span>
                        )}
                        <span className={`text-[9px] font-mono px-1.5 py-0.2 rounded font-bold ${isActive ? "bg-amber-500 text-zinc-950" : "bg-zinc-905 text-zinc-400 border border-zinc-850"}`}>
                          {item.timestamp}
                        </span>
                      </div>
                    </div>

                    <h5 className={`font-sans font-extrabold text-[12px] leading-tight flex items-center gap-1.5 ${isActive ? "text-white" : "text-zinc-200"}`}>
                      {item.isCrucial ? (
                        isViolation ? (
                          <AlertTriangle className="w-3.5 h-3.5 text-red-500 shrink-0 mt-0.5 animate-pulse" />
                        ) : (
                          <CheckCircle className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                        )
                      ) : (
                        <ArrowRight className="w-3.5 h-3.5 text-zinc-650 shrink-0" />
                      )}
                      <span>{item.action}</span>
                    </h5>

                    <p className={`text-[11px] leading-relaxed font-medium ${isActive ? "text-zinc-300" : "text-zinc-400"}`}>
                      {item.details}
                    </p>

                    {/* Expandable Reasoning block shown only on Active frame index */}
                    {isActive && (
                      <div className="bg-zinc-950 border border-zinc-850 p-2.5 rounded-lg flex flex-col gap-1.5 animate-slideUp text-[11px] text-zinc-400 leading-normal">
                        <div className="flex items-center gap-1.5 text-zinc-500">
                          <BookOpen className="w-3.5 h-3.5 text-zinc-505" />
                          <span className="font-mono text-[9px] uppercase tracking-wider font-extrabold">{t.reasoningHeader}</span>
                        </div>
                        <p className="font-sans leading-relaxed text-zinc-300 font-medium">
                          {report?.summary && report.summary.length > 5 ? report.summary : `Visual capture frame confirms the ball trajectory or player alignment at this specific millisecond.`}
                        </p>
                        <div className="border-t border-zinc-905 pt-1.5 mt-0.5 flex items-center justify-between font-mono text-[9px] text-zinc-500 font-bold uppercase">
                          <span>Rule Code Cited:</span>
                          <span className="text-amber-500">{report?.ruleCitation || scenario?.ruleReference}</span>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })
            ) : (
              <div className="py-12 text-center flex flex-col items-center justify-center gap-2 border border-dashed border-zinc-800 rounded-xl bg-zinc-950/40">
                <Info className="w-5 h-5 text-zinc-650" />
                <span className="text-xs font-bold text-zinc-400">No steps match filter</span>
              </div>
            )}
          </div>

          {/* Quick HUD guide instruction */}
          {report && (
            <div className="mt-auto bg-zinc-950/70 p-3 rounded-lg border border-zinc-900/80 flex items-start gap-2.5">
              <Sparkles className="w-4.5 h-4.5 text-amber-500 shrink-0 mt-0.5" />
              <div>
                <span className="text-[10px] font-mono tracking-wider font-extrabold text-[#9ca3af] uppercase block">
                  {t.ruleSummary}
                </span>
                <p className="text-[11px] text-zinc-500 font-medium leading-relaxed mt-1">
                  <strong>Verdict:</strong> {report.verdict} • <strong>Call:</strong> {report.call} • <strong>Confidence Score:</strong> {report.confidence}%
                </p>
                <p className="text-[10px] text-zinc-600 font-sans leading-relaxed mt-0.5">
                  Click any chronological card above to scrub the visual stream and inspect detailed officiating explanations.
                </p>
              </div>
            </div>
          )}

        </div>

      </div>

    </div>
  );
}

// Check helper if a detail text represents a violation
function actualIsViolation(text: string): boolean {
  const norm = text.toLowerCase();
  return (
    norm.includes("infraction") ||
    norm.includes("violation") ||
    norm.includes("traveling") ||
    norm.includes("offside") ||
    norm.includes("fault") ||
    norm.includes("foul") ||
    norm.includes("out") ||
    norm.includes("illegal")
  );
}
