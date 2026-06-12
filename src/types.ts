export interface TimelineItem {
  timestamp: string;
  action: string;
  isCrucial: boolean;
  details: string;
}

export interface PlayReport {
  sport: string;
  call: string;
  isViolation: boolean;
  ruleCitation: string;
  confidence: number;
  verdict: "VIOLATION" | "GOOD_PLAY";
  summary: string;
  rulingExplanation: string;
  refereeInstructions: string;
  coachingAdvice: string;
  timeline: TimelineItem[];
}

export interface TacticalPlayer {
  id: string;
  x: number;
  y: number;
  team: "A" | "B" | "referee" | "ball";
  label: string;
}

export interface HighlightMarker {
  type: "circle" | "rect" | "line";
  x: number;
  y: number;
  x2?: number;
  y2?: number;
  width?: number;
  height?: number;
  r?: number;
  color?: string;
  label?: string;
}

export interface VisualFrame {
  frameIndex: number;
  description: string;
  players: TacticalPlayer[];
  highlight?: HighlightMarker;
}

export interface DemoPlayScenario {
  id: string;
  sport: string;
  title: string;
  type: "VIOLATION" | "GOOD_PLAY";
  description: string;
  keyConcepts: string[];
  ruleReference: string;
  frames: VisualFrame[];
}
