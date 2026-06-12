import { DemoPlayScenario } from "./types";

export const DEMO_PLAYS: DemoPlayScenario[] = [
  {
    id: "basketball_travel",
    sport: "basketball",
    title: "Traveling Violation",
    type: "VIOLATION",
    description: "Ball handler terminates dribble while running, establishes a pivot, and then lifts and replaces the pivot foot before releasing the ball.",
    keyConcepts: ["Pivot foot discipline", "Step count limitations", "Gather regulations"],
    ruleReference: "NBA Rules - Section XIII / Article II",
    frames: [
      {
        frameIndex: 0,
        description: "Player gathers the ball during active stride. This establishes the gather sequence and initial balance.",
        players: [
          { id: "offense_1", x: 120, y: 120, team: "A", label: "O1 (Ball)" },
          { id: "defense_1", x: 140, y: 160, team: "B", label: "D1" },
          { id: "referee", x: 60, y: 70, team: "referee", label: "REF" },
          { id: "ball", x: 110, y: 115, team: "ball", label: "Ball" }
        ],
        highlight: {
          type: "circle",
          x: 120,
          y: 120,
          r: 25,
          color: "rgba(59, 130, 246, 0.2)",
          label: "Gather Phase"
        }
      },
      {
        frameIndex: 1,
        description: "Right foot establishes the pivot. Left foot takes a step. Dribble has legally halted.",
        players: [
          { id: "offense_1", x: 180, y: 120, team: "A", label: "O1" },
          { id: "defense_1", x: 195, y: 145, team: "B", label: "D1" },
          { id: "referee", x: 90, y: 70, team: "referee", label: "REF" },
          { id: "ball", x: 180, y: 110, team: "ball", label: "Ball" }
        ],
        highlight: {
          type: "circle",
          x: 180,
          y: 120,
          r: 12,
          color: "rgba(16, 185, 129, 0.4)",
          label: "Pivot Locked (R)"
        }
      },
      {
        frameIndex: 2,
        description: "Player lifts the right pivot foot and plants it again to evade the defender without releasing the pass.",
        players: [
          { id: "offense_1", x: 240, y: 120, team: "A", label: "O1" },
          { id: "defense_1", x: 235, y: 140, team: "B", label: "D1" },
          { id: "referee", x: 120, y: 70, team: "referee", label: "REF" },
          { id: "ball", x: 240, y: 110, team: "ball", label: "Ball" }
        ],
        highlight: {
          type: "circle",
          x: 240,
          y: 120,
          r: 15,
          color: "rgba(239, 68, 68, 0.4)",
          label: "Pivot Lifted!"
        }
      },
      {
        frameIndex: 3,
        description: "The right foot steps down again while the ball remains in possession. Instant whistle by the referee.",
        players: [
          { id: "offense_1", x: 270, y: 120, team: "A", label: "O1" },
          { id: "defense_1", x: 275, y: 145, team: "B", label: "D1" },
          { id: "referee", x: 140, y: 70, team: "referee", label: "REF" },
          { id: "ball", x: 270, y: 110, team: "ball", label: "Ball" }
        ],
        highlight: {
          type: "rect",
          x: 255,
          y: 105,
          width: 30,
          height: 30,
          color: "rgba(239, 68, 68, 0.3)",
          label: "Violation: Traveling Call"
        }
      }
    ]
  },
  {
    id: "basketball_good",
    sport: "basketball",
    title: "Valid Continuous Layup",
    type: "GOOD_PLAY",
    description: "The player drives toward the hoop, executes a clean double-stride gather, jumps and releases the ball into the hoop before landing.",
    keyConcepts: ["Continuous action", "Gather recognition", "Up-and-down avoidance"],
    ruleReference: "NBA Rules - Section XII / Article I",
    frames: [
      {
        frameIndex: 0,
        description: "Player dribbles at high speed, preparing to gather the ball near the paint.",
        players: [
          { id: "offense_1", x: 100, y: 120, team: "A", label: "O1" },
          { id: "defense_1", x: 280, y: 120, team: "B", label: "D1" },
          { id: "referee", x: 60, y: 50, team: "referee", label: "REF" },
          { id: "ball", x: 100, y: 140, team: "ball", label: "Ball" }
        ],
        highlight: {
          type: "circle",
          x: 100,
          y: 120,
          r: 15,
          color: "rgba(59, 130, 246, 0.2)",
          label: "Dribble Ending"
        }
      },
      {
        frameIndex: 1,
        description: "Player locks hands on ball to gather (Gather Step). Right foot acts as the active pivot limit.",
        players: [
          { id: "offense_1", x: 160, y: 120, team: "A", label: "O1" },
          { id: "defense_1", x: 270, y: 125, team: "B", label: "D1" },
          { id: "referee", x: 100, y: 50, team: "referee", label: "REF" },
          { id: "ball", x: 160, y: 110, team: "ball", label: "Ball" }
        ],
        highlight: {
          type: "circle",
          x: 160,
          y: 120,
          r: 15,
          color: "rgba(16, 185, 129, 0.3)",
          label: "Gather (Right foot)"
        }
      },
      {
        frameIndex: 2,
        description: "First step on left foot. The player springs forward into the air using their upward speed.",
        players: [
          { id: "offense_1", x: 220, y: 100, team: "A", label: "O1" },
          { id: "defense_1", x: 260, y: 130, team: "B", label: "D1" },
          { id: "referee", x: 140, y: 55, team: "referee", label: "REF" },
          { id: "ball", x: 220, y: 85, team: "ball", label: "Ball" }
        ],
        highlight: {
          type: "circle",
          x: 220,
          y: 100,
          r: 15,
          color: "rgba(16, 185, 129, 0.3)",
          label: "Legal Step 1"
        }
      },
      {
        frameIndex: 3,
        description: "Second step taken as player reaches peak altitude and scores. High-efficiency execution.",
        players: [
          { id: "offense_1", x: 270, y: 80, team: "A", label: "O1" },
          { id: "defense_1", x: 280, y: 120, team: "B", label: "D1" },
          { id: "referee", x: 180, y: 60, team: "referee", label: "REF" },
          { id: "ball", x: 310, y: 65, team: "ball", label: "Ball" }
        ],
        highlight: {
          type: "circle",
          x: 310,
          y: 65,
          r: 14,
          color: "rgba(16, 185, 129, 0.6)",
          label: "Clean Release"
        }
      }
    ]
  },
  {
    id: "soccer_offside",
    sport: "soccer",
    title: "Offside Infraction",
    type: "VIOLATION",
    description: "Attacker stands clearly past the second-last defender when their play-maker initiates the forward pass in soccer.",
    keyConcepts: ["Moment of release", "Participation in play", "Line of second-last defender"],
    ruleReference: "IFAB Laws of the Game - Law 11",
    frames: [
      {
        frameIndex: 0,
        description: "Playmaker is advancing in midfield. Attacker is timing their run carefully behind defenders.",
        players: [
          { id: "offense_passer", x: 80, y: 180, team: "A", label: "S1" },
          { id: "offense_striker", x: 220, y: 80, team: "A", label: "S2" },
          { id: "defense_last", x: 240, y: 120, team: "B", label: "D1" },
          { id: "ball", x: 85, y: 185, team: "ball", label: "Ball" }
        ],
        highlight: {
          type: "line",
          x: 240,
          y: 10,
          x2: 240,
          y2: 230,
          color: "rgb(234, 179, 8)",
          label: "Safe defender line"
        }
      },
      {
        frameIndex: 1,
        description: "The passer releases the forward pass. The striker has already run too deep, leaking beyond the referee's offside margin.",
        players: [
          { id: "offense_passer", x: 110, y: 180, team: "A", label: "S1" },
          { id: "offense_striker", x: 270, y: 80, team: "A", label: "S2" },
          { id: "defense_last", x: 245, y: 120, team: "B", label: "D1" },
          { id: "ball", x: 160, y: 145, team: "ball", label: "Ball" }
        ],
        highlight: {
          type: "line",
          x: 245,
          y: 10,
          x2: 245,
          y2: 230,
          color: "rgb(239, 68, 68)",
          label: "OFFSIDE LINE (D1 Position)"
        }
      },
      {
        frameIndex: 2,
        description: "The passing ball travels through the air toward the offensive runner. Flag is raised.",
        players: [
          { id: "offense_passer", x: 115, y: 180, team: "A", label: "S1" },
          { id: "offense_striker", x: 300, y: 80, team: "A", label: "S2" },
          { id: "defense_last", x: 255, y: 120, team: "B", label: "D1" },
          { id: "ball", x: 250, y: 100, team: "ball", label: "Ball" }
        ],
        highlight: {
          type: "rect",
          x: 280,
          y: 65,
          width: 40,
          height: 30,
          color: "rgba(239, 68, 68, 0.2)",
          label: "Infraction Point"
        }
      },
      {
        frameIndex: 3,
        description: "Player touches the ball past offside mark. Assistant Referee raises the flag for indirect free kick.",
        players: [
          { id: "offense_passer", x: 120, y: 185, team: "A", label: "S1" },
          { id: "offense_striker", x: 340, y: 80, team: "A", label: "S2" },
          { id: "defense_last", x: 265, y: 120, team: "B", label: "D1" },
          { id: "ball", x: 340, y: 80, team: "ball", label: "Ball" }
        ],
        highlight: {
          type: "circle",
          x: 340,
          y: 80,
          r: 25,
          color: "rgba(239, 68, 68, 0.4)",
          label: "Blow Whistle"
        }
      }
    ]
  },
  {
    id: "soccer_good",
    sport: "soccer",
    title: "Perfect Onside Run",
    type: "GOOD_PLAY",
    description: "The striker times their acceleration impeccably, running directly level with the primary defender right as the ball is kicked.",
    keyConcepts: ["Timing diagonal sprint", "Onside alignment", "Offense priority"],
    ruleReference: "IFAB Laws of the Game - Law 11.2",
    frames: [
      {
        frameIndex: 0,
        description: "Midfielder scans the opposition defense. Striker is hovering level with the last opponent line.",
        players: [
          { id: "offense_passer", x: 60, y: 160, team: "A", label: "S1" },
          { id: "offense_striker", x: 210, y: 100, team: "A", label: "S2" },
          { id: "defense_last", x: 210, y: 130, team: "B", label: "D1" },
          { id: "ball", x: 65, y: 165, team: "ball", label: "Ball" }
        ],
        highlight: {
          type: "line",
          x: 210,
          y: 10,
          x2: 210,
          y2: 230,
          color: "rgb(16, 185, 129)",
          label: "Defense Line Alignment"
        }
      },
      {
        frameIndex: 1,
        description: "Pass released. Striker is level with defender when key touch is initiated. Valid and legal play.",
        players: [
          { id: "offense_passer", x: 90, y: 160, team: "A", label: "S1" },
          { id: "offense_striker", x: 212, y: 100, team: "A", label: "S2" },
          { id: "defense_last", x: 212, y: 130, team: "B", label: "D1" },
          { id: "ball", x: 130, y: 140, team: "ball", label: "Ball" }
        ],
        highlight: {
          type: "circle",
          x: 212,
          y: 100,
          r: 20,
          color: "rgba(16, 185, 129, 0.3)",
          label: "ONSIDE Touch Point"
        }
      },
      {
        frameIndex: 2,
        description: "Pass trajectories proceed. Striker utilizes speed to break clear behind defender.",
        players: [
          { id: "offense_passer", x: 100, y: 160, team: "A", label: "S1" },
          { id: "offense_striker", x: 280, y: 90, team: "A", label: "S2" },
          { id: "defense_last", x: 230, y: 130, team: "B", label: "D1" },
          { id: "ball", x: 250, y: 100, team: "ball", label: "Ball" }
        ],
        highlight: {
          type: "line",
          x: 230,
          y: 10,
          x2: 230,
          y2: 230,
          color: "rgb(16, 185, 129)",
          label: "Legal Breakaway"
        }
      },
      {
        frameIndex: 3,
        description: "Striker obtains ball cleanly in active run, leading to shot opportunity. Play on!",
        players: [
          { id: "offense_passer", x: 100, y: 160, team: "A", label: "S1" },
          { id: "offense_striker", x: 330, y: 80, team: "A", label: "S2" },
          { id: "defense_last", x: 250, y: 130, team: "B", label: "D1" },
          { id: "ball", x: 330, y: 80, team: "ball", label: "Ball" }
        ],
        highlight: {
          type: "circle",
          x: 330,
          y: 80,
          r: 30,
          color: "rgba(16, 185, 129, 0.4)",
          label: "Good Play!"
        }
      }
    ]
  },
  {
    id: "athletics_falsestart",
    sport: "athletics",
    title: "100m Sprint False Start",
    type: "VIOLATION",
    description: "During the 100m final, a sprinter exerts pressure on the starting block in less than 100ms after the starter's gun fires.",
    keyConcepts: ["Reaction speed minimums", "Pressure-sensitive blocks", "Immediate disqualification"],
    ruleReference: "World Athletics Rule 16.2 - Start Infractions",
    frames: [
      {
        frameIndex: 0,
        description: "Athletes in fully locked crouch position. Complete silence on the track.",
        players: [
          { id: "runner_1", x: 40, y: 60, team: "A", label: "R1" },
          { id: "runner_2", x: 40, y: 120, team: "A", label: "R2" },
          { id: "starter", x: 30, y: 180, team: "referee", label: "STARTER" }
        ],
        highlight: {
          type: "rect",
          x: 25,
          y: 40,
          width: 30,
          height: 100,
          color: "rgba(59, 130, 246, 0.15)",
          label: "Set Position"
        }
      },
      {
        frameIndex: 1,
        description: "At +0.078s, Runner 1 moves forward before normal human neurological reaction window (0.100s). Gun is fired.",
        players: [
          { id: "runner_1", x: 65, y: 60, team: "A", label: "R1 (Breaks)" },
          { id: "runner_2", x: 40, y: 120, team: "A", label: "R2" },
          { id: "starter", x: 30, y: 180, team: "referee", label: "STARTER" }
        ],
        highlight: {
          type: "circle",
          x: 65,
          y: 60,
          r: 15,
          color: "rgba(239, 68, 68, 0.4)",
          label: "Reaction: 78ms"
        }
      },
      {
        frameIndex: 2,
        description: "Starter triggers double shot audio flare, signaling an immediate false start recall.",
        players: [
          { id: "runner_1", x: 110, y: 60, team: "A", label: "R1" },
          { id: "runner_2", x: 55, y: 120, team: "A", label: "R2" },
          { id: "starter", x: 30, y: 180, team: "referee", label: "STARTER" }
        ],
        highlight: {
          type: "line",
          x: 350,
          y: 10,
          x2: 350,
          y2: 230,
          color: "rgb(239, 68, 68)",
          label: "RECALL GUN"
        }
      },
      {
        frameIndex: 3,
        description: "Track official presents Runner 1 with the red card, resulting in disqualification.",
        players: [
          { id: "runner_1", x: 120, y: 70, team: "A", label: "R1 (Out)" },
          { id: "runner_2", x: 40, y: 120, team: "A", label: "R2" },
          { id: "starter", x: 100, y: 75, team: "referee", label: "OFFICIAL" }
        ],
        highlight: {
          type: "rect",
          x: 105,
          y: 60,
          width: 30,
          height: 30,
          color: "rgba(239, 68, 68, 0.5)",
          label: "Red Card"
        }
      }
    ]
  },
  {
    id: "volleyball_double",
    sport: "volleyball",
    title: "Double Contact Hand Setting Fault",
    type: "VIOLATION",
    description: "A setter makes contact with the ball twice in unequal rapid succession, resulting in spinning over-rotation.",
    keyConcepts: ["Consecutive touches", "Unbalanced hand exit", "Spin indicators"],
    ruleReference: "FIVB Officiating Rules - Rule 9.3.4",
    frames: [
      {
        frameIndex: 0,
        description: "Ball spikes from defense. Setter prepares their posture below the trajectory.",
        players: [
          { id: "setter", x: 220, y: 120, team: "A", label: "SETTER" },
          { id: "referee", x: 220, y: 30, team: "referee", label: "REF" },
          { id: "ball", x: 220, y: 70, team: "ball", label: "Ball" }
        ],
        highlight: {
          type: "circle",
          x: 220,
          y: 120,
          r: 15,
          color: "rgba(59, 130, 246, 0.2)",
          label: "Setup phase"
        }
      },
      {
        frameIndex: 1,
        description: "Misaligned hands approach ball. Left hand makes early contact; right hand makes contact slightly later.",
        players: [
          { id: "setter", x: 220, y: 120, team: "A", label: "SETTER" },
          { id: "referee", x: 220, y: 30, team: "referee", label: "REF" },
          { id: "ball", x: 220, y: 105, team: "ball", label: "Uneven contact" }
        ],
        highlight: {
          type: "circle",
          x: 220,
          y: 110,
          r: 20,
          color: "rgba(239, 68, 68, 0.4)",
          label: "Double Touch!"
        }
      },
      {
        frameIndex: 2,
        description: "Ball leaves hands with an illegal, heavy spin. The referee blows whistle, holding up two fingers.",
        players: [
          { id: "setter", x: 220, y: 130, team: "A", label: "SETTER" },
          { id: "referee", x: 220, y: 30, team: "referee", label: "REF" },
          { id: "ball", x: 220, y: 60, team: "ball", label: "Spin Ball" }
        ],
        highlight: {
          type: "rect",
          x: 205,
          y: 15,
          width: 30,
          height: 30,
          color: "rgba(239, 68, 68, 0.3)",
          label: "Double Call"
        }
      }
    ]
  },
  {
    id: "cricket_lbw",
    sport: "cricket",
    title: "DRS - Leg Before Wicket (LBW)",
    type: "VIOLATION",
    description: "An incoming spin delivery pitches in line with stumps, overrides the batsman's stroke, and impacts the leg pad directly in line.",
    keyConcepts: ["Pitching zone", "Impact coordinate", "Wicket hitting projection"],
    ruleReference: "MCC Laws of Cricket - Law 36",
    frames: [
      {
        frameIndex: 0,
        description: "The spinner releases the ball. Batsman moves forward to block, but gets beaten by spin.",
        players: [
          { id: "batsman", x: 225, y: 150, team: "A", label: "BATSMAN" },
          { id: "bowler", x: 225, y: 60, team: "B", label: "BOWLER" },
          { id: "ball", x: 225, y: 95, team: "ball", label: "Ball" }
        ],
        highlight: {
          type: "line",
          x: 200,
          y: 150,
          x2: 250,
          y2: 150,
          color: "rgb(234, 179, 8)",
          label: "Crease line"
        }
      },
      {
        frameIndex: 1,
        description: "Ball impacts the batsman's pad on the full. There is no contact made with the bat.",
        players: [
          { id: "batsman", x: 225, y: 150, team: "A", label: "Pads Hit" },
          { id: "bowler", x: 225, y: 60, team: "B", label: "BOWLER" },
          { id: "ball", x: 223, y: 146, team: "ball", label: "Impact" }
        ],
        highlight: {
          type: "circle",
          x: 223,
          y: 146,
          r: 12,
          color: "rgba(239, 68, 68, 0.5)",
          label: "Impact in line"
        }
      },
      {
        frameIndex: 2,
        description: "Virtual Hawk-Eye projection confirms ball is on course to hit the middle stump. Umpire raises finger: OUT.",
        players: [
          { id: "batsman", x: 225, y: 155, team: "A", label: "Out" },
          { id: "umpire", x: 225, y: 20, team: "referee", label: "UMPIRE" }
        ],
        highlight: {
          type: "rect",
          x: 210,
          y: 5,
          width: 30,
          height: 30,
          color: "rgba(239, 68, 68, 0.4)",
          label: "DRS OUT"
        }
      }
    ]
  },
  {
    id: "rugby_forwardpass",
    sport: "rugby",
    title: "Illegal Forward Pass",
    type: "VIOLATION",
    description: "The ball carrier attempts to offload under pressure, but passes the ball forward toward the opponent's dead-ball line.",
    keyConcepts: ["Direction of hands", "Trajectory relative to passer", "Scrum award"],
    ruleReference: "World Rugby Law 11 - Throw Forward",
    frames: [
      {
        frameIndex: 0,
        description: "Flyhalf runs horizontally and prepares to offload right as they are being tackled.",
        players: [
          { id: "passer", x: 150, y: 120, team: "A", label: "P1" },
          { id: "receiver", x: 180, y: 100, team: "A", label: "P2" },
          { id: "defender", x: 145, y: 135, team: "B", label: "D1" },
          { id: "ball", x: 150, y: 120, team: "ball", label: "Ball" }
        ],
        highlight: {
          type: "line",
          x: 150,
          y: 10,
          x2: 150,
          y2: 230,
          color: "rgb(234, 179, 8)",
          label: "Release Axis"
        }
      },
      {
        frameIndex: 1,
        description: "The pass leaves the carrier's hands directly tilted forward in an upward angle.",
        players: [
          { id: "passer", x: 150, y: 125, team: "A", label: "P1" },
          { id: "receiver", x: 180, y: 100, team: "A", label: "P2" },
          { id: "defender", x: 150, y: 130, team: "B", label: "D1" },
          { id: "ball", x: 170, y: 110, team: "ball", label: "Fwd Pass" }
        ],
        highlight: {
          type: "circle",
          x: 170,
          y: 110,
          r: 15,
          color: "rgba(239, 68, 68, 0.4)",
          label: "Front of Axis"
        }
      },
      {
        frameIndex: 2,
        description: "The teammate gathers the ball safely ahead. Referee whistle blows for a forward pass Scrum penalty.",
        players: [
          { id: "passer", x: 150, y: 128, team: "A", label: "P1" },
          { id: "receiver", x: 185, y: 100, team: "A", label: "P2" },
          { id: "referee", x: 120, y: 160, team: "referee", label: "REF" },
          { id: "ball", x: 185, y: 100, team: "ball", label: "Ball" }
        ],
        highlight: {
          type: "rect",
          x: 105,
          y: 145,
          width: 30,
          height: 30,
          color: "rgba(239, 68, 68, 0.2)",
          label: "Scrum Award"
        }
      }
    ]
  },
  {
    id: "tennis_good_serve",
    sport: "tennis",
    title: "Ace - Valid Diagonal Serve",
    type: "GOOD_PLAY",
    description: "The server strikes a powerful baseline delivery that clears the net tape cleanly and clips the inside service T corner line.",
    keyConcepts: ["Service court box", "Clearance height", "Line contact physics"],
    ruleReference: "ITF Rules - Rule 16",
    frames: [
      {
        frameIndex: 0,
        description: "The server performs a high vertical ball toss, keeping their feet completely behind the baseline.",
        players: [
          { id: "server", x: 50, y: 120, team: "A", label: "SERVER" },
          { id: "receiver", x: 380, y: 170, team: "B", label: "RECEIVER" },
          { id: "ball", x: 65, y: 120, team: "ball", label: "Toss" }
        ],
        highlight: {
          type: "line",
          x: 50,
          y: 10,
          x2: 50,
          y2: 230,
          color: "rgb(16, 185, 129)",
          label: "Legal baseline check"
        }
      },
      {
        frameIndex: 1,
        description: "Struck service travels at high velocity over the net divider.",
        players: [
          { id: "server", x: 55, y: 120, team: "A", label: "SERV" },
          { id: "receiver", x: 380, y: 170, team: "B", label: "RECV" },
          { id: "ball", x: 225, y: 100, team: "ball", label: "Clears Net" }
        ],
        highlight: {
          type: "circle",
          x: 225,
          y: 100,
          r: 10,
          color: "rgba(16, 185, 129, 0.2)",
          label: "Safe net clearance"
        }
      },
      {
        frameIndex: 2,
        description: "The ball bounces precisely on the outer service court line corner. Undefended Ace point awarded.",
        players: [
          { id: "server", x: 60, y: 120, team: "A", label: "Point" },
          { id: "receiver", x: 360, y: 170, team: "B", label: "RECV" },
          { id: "ball", x: 295, y: 60, team: "ball", label: "Line clip" }
        ],
        highlight: {
          type: "circle",
          x: 295,
          y: 60,
          r: 8,
          color: "rgba(16, 185, 129, 0.6)",
          label: "Inside T Corner"
        }
      }
    ]
  }
];

export const GENERAL_SPORT_RULES = [
  {
    sport: "Soccer",
    icon: "Tv",
    rules: [
      {
        title: "Offside Law 11",
         content: "An offense is triggered if, when the ball is kicked by a teammate, the player is actively involved by playing the ball, interfering with an opponent, or gaining an advantage."
      },
      {
        title: "Level with Defense",
        content: "A player is onside if they are completely level with the second-last opponent or behind the ball line at the moment of passing."
      },
      {
        title: "Handball Rules",
        content: "A handball is evaluated when a player unbreakably extends their silhouette or deliberately redirects the ball using their shoulder-to-fingertip limits."
      }
    ]
  },
  {
    sport: "Basketball",
    icon: "Dribbble",
    rules: [
      {
        title: "The Pivot Foot Rule",
        content: "A player who gathers the ball while landing on both feet may choose either to be their pivot. If landing with one foot first, that foot is the only legal pivot foot."
      },
      {
        title: "Two-Step Layup Rule",
        content: "A player receiving the ball on the run may take two strides before releasing their pass or shot. If they ground any foot a third time without shooting, traveling is active."
      },
      {
        title: "Double Dribble",
        content: "Dribbling a second time after having completed a first dribble is illegal unless control has been broken by an opponent touch, shot attempt, or loose pass."
      }
    ]
  },
  {
    sport: "Tennis",
    icon: "Target",
    rules: [
      {
        title: "Serve Boundaries",
        content: "The serve must clear the net directly and land inside the diagonally opposite service box. Failing to do so twice consecutively constitutes a double fault loss of point."
      },
      {
        title: "The Foot Fault Exception",
        content: "During the service strike, the server must not step on or cross the baseline or center line before hitting the tennis ball."
      }
    ]
  },
  {
    sport: "Athletics",
    icon: "Activity",
    rules: [
      {
        title: "The 100ms Reaction Threshold",
        content: "Any physical block pressure exerted in less than 100ms (0.100s) after the gun fires is ruled a neurological impossibility to be a response, hence a false start."
      },
      {
        title: "Baton Handover Zone",
        content: "In relay sprint events, the baton must be fully exchanged inside the designated 20-meter or 30-meter zone limits. Dropping or failing to pass in-zone leads to DQ."
      }
    ]
  },
  {
    sport: "Volleyball",
    icon: "Compass",
    rules: [
      {
        title: "Double Contact",
        content: "A player may not contact the ball twice consecutively, except on the first team contact (e.g. dig) if it forms a continuous defensive play sequence."
      },
      {
        title: "Net Interface Limit",
        content: "Contacting any part of the net band between the antennae while playing the ball constitutes an active net touch violation and immediate point loss."
      }
    ]
  },
  {
    sport: "Cricket",
    icon: "Award",
    rules: [
      {
        title: "LBW Parameters",
        content: "To trigger a Leg Before Wicket (LBW) out, the ball must not pitch outside leg-stump, must head directly toward the wickets, and must impact pads in line."
      },
      {
        title: "Crease Popping Limit",
        content: "For a delivery or run-out to be legal, the batting player or bowler must have some part of their grounded foot behind the white crease line before impact."
      }
    ]
  },
  {
    sport: "Rugby",
    icon: "Layers",
    rules: [
      {
        title: "Forward Pass Limits",
        content: "A pass is illegal if the ball travels forward toward the dead-ball line. The direction of flow is calculated relative to the passer's exit hands alignment."
      },
      {
        title: "High Tackle Sanction",
        content: "Any contact above the shoulder line that is physical or reckless triggers an immediate penalty, often accompanied by a yellow bin card warning."
      }
    ]
  },
  {
    sport: "Swimming",
    icon: "Waves",
    rules: [
      {
        title: "Simultaneous Touch Rule",
        content: "In breaststroke and butterfly events, the swimmer must touch the finish or turn wall with both hands simultaneously at, above, or below the water surface."
      },
      {
        title: "False Start Standard",
        content: "Similar to track racing, any swimmer starting their dive motion or jumping off the active platform blocks before the buzzer sounds is immediately disqualified."
      }
    ]
  },
  {
    sport: "Badminton",
    icon: "Zap",
    rules: [
      {
        title: "Serve Heights Check",
        content: "At the moment of impact with the racket during a serve, the entire shuttlecock must be below 1.15 meters from the surface level of the court."
      },
      {
        title: "Double Hit Rule",
        content: "The shuttlecock must be hit with a single racket swing. Striking the feathers and the face in two separate contiguous movements is a double-hit fault."
      }
    ]
  },
  {
    sport: "Table Tennis",
    icon: "Shield",
    rules: [
      {
        title: "Legal Service Toss",
        content: "The ball must be tossed near-vertically up at least 16 centimeters from the palm of the free hand, and must be struck on its downward descent."
      },
      {
        title: "Free Hand Contact Fault",
        content: "If a player touches the table surface with their non-racket hand while the ball is close to active play, they immediately forfeit the rally point."
      }
    ]
  },
  {
    sport: "Gymnastics",
    icon: "Trophy",
    rules: [
      {
        title: "Floor Area Limits",
        content: "The floor competition zone is 12m by 12m. Stepping outside of the bounding white tape boundary line prompts an immediate neutral deduction penalty of up to 0.3 points."
      },
      {
        title: "Apparatus Mat Landing",
        content: "Steps or falls during dismount execution on vault, bars, or beam lose significant scores under the FIG Code of Points."
      }
    ]
  },
  {
    sport: "Baseball",
    icon: "User",
    rules: [
      {
        title: "Runner Obstruction",
        content: "Fielders trying to tag or catch a ball have right-of-way. Base runners who deliberately hit, block, or obstruct a fielder catch action are out."
      },
      {
        title: "The Checked Swing Boundary",
        content: "If the batter starts a swing but checks it, the plate or base umpires must determine whether the barrel of the bat crossed the front plane of the home plate."
      }
    ]
  }
];
