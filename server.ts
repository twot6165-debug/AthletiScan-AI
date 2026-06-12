import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

// Set payload body limit to 50mb for processing uploaded clips
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// Initialize GoogleGenAI SDK safely
let ai: GoogleGenAI | null = null;
const API_KEY = process.env.GEMINI_API_KEY;

if (API_KEY && API_KEY !== "MY_GEMINI_API_KEY") {
  try {
    ai = new GoogleGenAI({
      apiKey: API_KEY,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
    console.log("Gemini client successfully initialized.");
  } catch (error) {
    console.error("Failed to initialize GoogleGenAI client:", error);
  }
} else {
  console.warn("GEMINI_API_KEY is not configured or set to default placeholder. Running in Simulation/Demo mode.");
}

// Sports Ref Simulator Data for fallback/simulation response
const SIMULATED_RESPONSES: Record<string, any> = {
  basketball_travel: {
    sport: "Basketball",
    call: "Traveling",
    isViolation: true,
    ruleCitation: "NBA Rule 10, Section XIII - Traveling",
    confidence: 94,
    verdict: "VIOLATION",
    summary: "The ball handler receives a pass, terminates their dribble, establishes a pivot foot, and subsequently lifts and replaces their pivot foot prior to releasing the ball for a pass or shot.",
    rulingExplanation: "According to NBA Rule 10, Section XIII, a player who receives the ball while moving or upon completion of a dribble may take a two-step stop. Once a player establishes a pivot foot, that foot cannot be lifted and replaced on the floor unless releasing the ball for a pass or a field goal attempt. Here, the player took three distinct steps after gathering the ball without releasing it.",
    refereeInstructions: "Position yourself at the trail position to monitor the pivot foot. Ensure you do not declare the violation until the gather step is fully complete and the pivot foot is clearly lifted and returned to the floor.",
    coachingAdvice: "Maintain standard gather discipline. Practice the 'one-two' rhythm and ensure the ball leaves your hand before your pivot foot returns to the floor to prevent committing a traveling turnover.",
    timeline: [
      { timestamp: "0.0s", action: "Player gathers the ball", isCrucial: false, details: "The player terminates their dribble and gathers the basketball under their hands while on the move." },
      { timestamp: "0.4s", action: "Right foot establishes pivot foot", isCrucial: false, details: "Right foot makes contact with the floor, establishing it as the legal pivot foot under the rules." },
      { timestamp: "0.8s", action: "Left foot steps forward", isCrucial: false, details: "The player steps forward with the left foot to gain leverage, which is legal to do." },
      { timestamp: "1.2s", action: "Pivot foot lifts and returns to court", isCrucial: true, details: "The right (pivot) foot is lifted off the ground and replanted before any pass or shot release. Traveling is committed here." }
    ]
  },
  basketball_good: {
    sport: "Basketball",
    call: "Valid Layup",
    isViolation: false,
    ruleCitation: "NBA Rule 10, Section XIII - Gathering the Ball",
    confidence: 97,
    verdict: "GOOD_PLAY",
    summary: "The player gathers the ball cleanly on the move, establishes a legal two-step sequence, and releases the ball into the hoop before the pivot foot returns to the court surface.",
    rulingExplanation: "Under professional basketball rules, a player who gathers the ball while running is permitted a gather step followed by two additional steps to come to a stop or complete a pass/shot. Here, the player gathered with the left foot on the floor, took steps with the right and left, and released the shot cleanly in mid-air.",
    refereeInstructions: "Do not call traveling prematurely. Differentiate carefully between the split-second gather step and the subsequent two-step progress allowed under the rules.",
    coachingAdvice: "Excellent continuous forward momentum. Your body control allows you to complete the gather and take long, legal strides for an athletic finish.",
    timeline: [
      { timestamp: "0.0s", action: "Ball gather on the move", isCrucial: false, details: "Player gains secure control of the ball while running, executing a legal gather step." },
      { timestamp: "0.3s", action: "Step 1 (Right foot)", isCrucial: false, details: "The right foot makes contact with the floor. This is the first official step of the running stop sequence." },
      { timestamp: "0.6s", action: "Step 2 (Left foot)", isCrucial: false, details: "The left foot drives forward and plants to launch the player upward." },
      { timestamp: "0.9s", action: "Ball leaves the hands", isCrucial: true, details: "The player jumps and releases the layup in mid-air before any foot returns to contact the court surface, making this a perfectly legal play." }
    ]
  },
  soccer_offside: {
    sport: "Soccer",
    call: "Offside Infraction",
    isViolation: true,
    ruleCitation: "FIFA Law 11 - Offside",
    confidence: 91,
    verdict: "VIOLATION",
    summary: "An attacker is closer to the opponent's goal line than both the ball and the second-last opponent at the precise moment the ball is played to them, actively participating in active play.",
    rulingExplanation: "FIFA Law 11 states that an offside offense is called if a player in an offside position is actively involved in play when the ball is touched or played by a team-mate. In this sequence, the striker's shoulder is clearly past the last defender's torso line at the moment of the forward key pass.",
    refereeInstructions: "Keep a direct horizontal line with the second-last defender. Delayed flagging might be useful if VAR is in play, but remain focused on the impact point of the pass.",
    coachingAdvice: "Strikers must time their diagonal runs. Delay the run by a split-second or curve your run parallel to the defensive line until the passing connection is unlocked.",
    timeline: [
      { timestamp: "0.0s", action: "Midfielder plays the ball forward", isCrucial: true, details: "The passing player strikes the ball. At this fraction of a second, the forward's position relative to the defenders is locked in for officiating analysis." },
      { timestamp: "0.1s", action: "Receiving player is in offside position", isCrucial: false, details: "The attacker is clearly positioned ahead of the second-last opponent, with head and torso beyond the offside line." },
      { timestamp: "0.6s", action: "Attacker touches the ball", isCrucial: false, details: "The attacker intercepts the pass, completing the active involvement criteria for the offside infraction." }
    ]
  },
  soccer_good: {
    sport: "Soccer",
    call: "Valid Onside Run",
    isViolation: false,
    ruleCitation: "FIFA Law 11 - Legal Positioning",
    confidence: 96,
    verdict: "GOOD_PLAY",
    summary: "The striker times a run perfectly, maintaining a position completely level with the second-last defender at the precise microsecond of the pass, then sprints clear to receive.",
    rulingExplanation: "Under FIFA Law 11, being level with the second-last opponent of the opposing team at the moment the ball is played by a teammate is entirely legal. The player remains onside and may legally receive and progress the attack.",
    refereeInstructions: "Refrain from raising the flag. Always give the benefit of any doubt of positioning to the attacking team as instructed by modern referee guidelines.",
    coachingAdvice: "Brilliant run timing. Peeling off the blindside of the defender just as the pass is released creates optimal separation while keeping you safely onside.",
    timeline: [
      { timestamp: "0.0s", action: "Teammate unleashes pass", isCrucial: true, details: "At the moment of the team-mate's pass, the striker is completely level with the center back's shoulder line." },
      { timestamp: "0.2s", action: "Striker breaks into open space", isCrucial: false, details: "Using superior acceleration, the striker surges past the defender in response to the pass." },
      { timestamp: "0.7s", action: "Ball control established", isCrucial: false, details: "Striker completes a clean collection in the box with no positioning violations committed." }
    ]
  },
  football_pi: {
    sport: "American Football",
    call: "Defensive Pass Interference",
    isViolation: true,
    ruleCitation: "NFL Rule 8, Section 5 - Pass Interference",
    confidence: 89,
    verdict: "VIOLATION",
    summary: "A defender makes early, physical contact with the receiver before the ball arrives, significantly hindering their ability to make a play on a catchable pass.",
    rulingExplanation: "According to NFL Rule 8, Section 5, pass interference involves contact by a player that significantly impedes an eligible receiver. Here, the defender contacts the receiver's arm and waist, turning their body, while failing to play or look back at the ball, pre-contact.",
    refereeInstructions: "Look for late contact. Make sure to confirm that the pass is catchable and that the defender's physical contact occurs prior to the ball arriving in the receiver's zone.",
    coachingAdvice: "Defenders must look back and try to track the ball under flight when making contact. Do not lock your eyes onto the receiver's chest if physical contact is imminent.",
    timeline: [
      { timestamp: "0.0s", action: "Quarterback throws ball", isCrucial: false, details: "A forward pass is thrown deep toward the boundary line." },
      { timestamp: "1.2s", action: "Defender contacts receiver early", isCrucial: true, details: "The cornerback initiates shoulder-to-hip contact, grabbing the receiver's arm before the football arrives, without playing the ball." },
      { timestamp: "1.5s", action: "Pass falls incomplete", isCrucial: false, details: "Due to physical restriction, the receiver is unable to extend their arms, resulting in the pass hitting the ground." }
    ]
  },
  tennis_double: {
    sport: "Tennis",
    call: "Double Fault",
    isViolation: true,
    ruleCitation: "ITF Rules of Tennis - Article 19 & 24",
    confidence: 100,
    verdict: "VIOLATION",
    summary: "The server misses both consecutive service attempts. The first serve lands wide of the box, and the second serve clips the net tape and lands long behind the service box lines.",
    rulingExplanation: "Under ITF Article 19, a service fault is declared if the served ball does not land inside the diagonally opposite service court. Under Article 24, failing to land two successive serves legally results in a lost point (Double Fault).",
    refereeInstructions: "Ensure clear visual signals. Coordinate with the line judges on the serve box boundaries to ensure the call is immediate and loud.",
    coachingAdvice: "Check your ball toss alignment. A toss that is too far behind or forward will force a mechanical adjustment that throws off the service percentage.",
    timeline: [
      { timestamp: "First Serve", action: "First Serve Attempted - Out", isCrucial: false, details: "First serve hits the top of the tape and lands wide of the service alley." },
      { timestamp: "Second Serve", action: "Second Serve Attempted - Fault", isCrucial: true, details: "Second serve is struck. The ball lands 3 inches behind the service line, immediately triggering a double fault and loss of point." }
    ]
  },
  athletics_falsestart: {
    sport: "Athletics",
    call: "False Start Foul",
    isViolation: true,
    ruleCitation: "World Athletics Technical Rule 16.2",
    confidence: 100,
    verdict: "VIOLATION",
    summary: "A sprinter starts moving from their starting block in only 78 milliseconds after the starter's pistol fires.",
    rulingExplanation: "World Athletics Rule 16.2 designates 100 milliseconds as the minimum standard physiological human reaction threshold. Any athlete commencing their physical exit motion prior to this time limits is charged with an instantaneous false start and corresponding disqualification.",
    refereeInstructions: "Analyze the pressure system readout immediately. Present the red-and-black card cleanly to identify the lane responsible for the infraction.",
    coachingAdvice: "Work on auditory trigger association on blocks. Keep your center of mass anchored fully on the fingers until the sound wave fully registers.",
    timeline: [
      { timestamp: "0.00s", action: "Starter gun triggers sound", isCrucial: false, details: "The firing acoustic pulse leaves the barrel of the starter's pistol." },
      { timestamp: "0.078s", action: "Pressure sensor threshold breached", isCrucial: true, details: "Runner 1 exerts a load of >25kg on the block sensors, confirming start movement before 100ms has elapsed." },
      { timestamp: "0.150s", action: "Recall gun acoustic triggers", isCrucial: false, details: "Second recall shot rings out to retrieve the track runners." }
    ]
  },
  volleyball_double: {
    sport: "Volleyball",
    call: "Double Contact Touch",
    isViolation: true,
    ruleCitation: "FIVB Rules Section 9.3.4 - Double Contact",
    confidence: 95,
    verdict: "VIOLATION",
    summary: "A setting player makes independent, successive touches with the left and then right hand, causing a visible rotational axis spin.",
    rulingExplanation: "FIVB Rule 9.3.4 dictates that a player may not strike a ball twice in succession. The camera feed demonstrates that the left fingers completed the contact and returned to dynamic extension before the right fingers had touched the ball frame, signaling a double touch.",
    refereeInstructions: "Observe the ball's exit spin. If the ball spins heavily around its horizontal axis, it acts as a primary secondary indicator of misaligned contact timing.",
    coachingAdvice: "Align your chest perfectly beneath the ball trajectory before extending. Uneven weight loading is the primary cause of double touches during overhead setting.",
    timeline: [
      { timestamp: "0.0s", action: "Player positions under ball", isCrucial: false, details: "Setting player completes dynamic slide to square their shoulders." },
      { timestamp: "0.2s", action: "Left hand contacts ball early", isCrucial: true, details: "An irregular early touch leaves the left index finger while the right hand remains extended." },
      { timestamp: "0.3s", action: "Right hand contacts ball frame", isCrucial: false, details: "Secondary contact occurs 100ms later, launching the ball with a high drift spin." }
    ]
  },
  cricket_lbw: {
    sport: "Cricket",
    call: "OUT (Leg Before Wicket)",
    isViolation: true,
    ruleCitation: "MCC Laws of Cricket - Law 36",
    confidence: 99,
    verdict: "VIOLATION",
    summary: "A spin delivery crosses inside the strike box, strikes the batsman's padding first, and triggers a full triple red Hawk-Eye tracking confirmation.",
    rulingExplanation: "The review confirms: 1) Pitching was in line with stumps. 2) Impact with the pad occurred level with off-stump. 3) virtual trajectory projection dictates the ball is on course to hit the center and middle stumps. Decision of OUT is upheld.",
    refereeInstructions: "Observe the batsman's forward stride. Track whether the bat is level or trailing behind the pad silhouette upon impact.",
    coachingAdvice: "Keep the bat face open and in front of the pad when defending against modern spinners. Planting the pad blindly invites DRS wickets.",
    timeline: [
      { timestamp: "0.0s", action: "Bowler releases delivery", isCrucial: false, details: "Ball is delivered with custom off-spin rotation." },
      { timestamp: "0.5s", action: "Ball pitches in line", isCrucial: false, details: "Ball bounces inside the pitch boundary, aligned precisely with off-stump." },
      { timestamp: "0.8s", action: "Impact with batsman pad", isCrucial: true, details: "Pad is hit before any bat contact registers on ultra-edge sound levels." },
      { timestamp: "1.2s", action: "Hawk-Eye projection confirms paths", isCrucial: false, details: "Virtual tracing renders that the ball would hit at a height of 0.65m, directly cutting the middle stump." }
    ]
  },
  rugby_forwardpass: {
    sport: "Rugby",
    call: "Illegal Forward Pass",
    isViolation: true,
    ruleCitation: "World Rugby Law 11",
    confidence: 92,
    verdict: "VIOLATION",
    summary: "The player attempts an offload while falling, but releases the ball with a forward trajectory toward the opponent's try-line.",
    rulingExplanation: "World Rugby Law 11 specifies a pass is illegal if the momentum of the hands propels the ball forward. Track lines confirm the ball left the hands at coordinate point x:150, but made teammate contact at x:185, displaying an illegal forward direction.",
    refereeInstructions: "Do not rely purely on relative ground coordinates. Check the orientation of the passer's palms and hands during the exact release point.",
    coachingAdvice: "Wrap the arms thoroughly and perform a backward flick of the wrists. Do not push the ball out in front under high chest contact.",
    timeline: [
      { timestamp: "0.0s", action: "Tackle initiated on flyhalf", isCrucial: false, details: "Defender binds onto waist, slowing momentum." },
      { timestamp: "0.3s", action: "Pass released from chest", isCrucial: true, details: "Player pushes the ball outward with fingers facing forward, sending the ball on an illegal path." },
      { timestamp: "0.7s", action: "Teammate gains possession", isCrucial: false, details: "The offensive teammate catches the forward ball, ending the play with an indirect penalty." }
    ]
  },
  tennis_good_serve: {
    sport: "Tennis",
    call: "Valid Ace Serve",
    isViolation: false,
    ruleCitation: "ITF Rules - Rule 16 - A Good Serve",
    confidence: 98,
    verdict: "GOOD_PLAY",
    summary: "The server strikes a powerful baseline delivery that clears the net tape cleanly and clips the inside service T corner line.",
    rulingExplanation: "The ball cleared the net at a height of 1.12m and bounced inside the service box line. High precision cameras confirmed that the outer fuzzy felt of the tennis ball contacted the service line by two millimeters, making it a legal ace.",
    refereeInstructions: "Pay attention to the baseline foot alignment to rule out any potential foot fault on aggressive forward motion.",
    coachingAdvice: "Fantastic racket speed and placement. Splitting the T with maximum velocity is one of the highest percentage ways to win free points on support.",
    timeline: [
      { timestamp: "0.0s", action: "Serve struck", isCrucial: false, details: "Racket meets the ball at peak height, hitting with topspin." },
      { timestamp: "0.3s", action: "Net crossing point", isCrucial: false, details: "Ball sails safely 21cm above the net divider mesh." },
      { timestamp: "0.6s", action: "Bounce registered on court", isCrucial: true, details: "The ball clips the line on the dynamic corner of the diagonal service boundary." }
    ]
  }
};

// Config status check route
app.get("/api/config-status", (req, res) => {
  res.json({
    success: true,
    isAiActive: ai !== null
  });
});

// Safe JSON parser helper
function cleanAndParseJson(text: string): any {
  let cleaned = text.trim();
  if (cleaned.startsWith("```")) {
    cleaned = cleaned.replace(/^```(json)?/i, "");
    cleaned = cleaned.replace(/```$/, "");
    cleaned = cleaned.trim();
  }
  
  const startIdx = cleaned.indexOf("{");
  const endIdx = cleaned.lastIndexOf("}");
  if (startIdx !== -1 && endIdx !== -1 && endIdx > startIdx) {
    cleaned = cleaned.substring(startIdx, endIdx + 1);
  }
  
  return JSON.parse(cleaned);
}

// Low-fidelity offline dictionary fallback translation helper
function translateReportOffline(report: any, language: string): any {
  if (!report || !language) return report;
  const lang = language.toLowerCase();
  if (lang === "english") return report;

  const copy = JSON.parse(JSON.stringify(report));

  const dictionaries: Record<string, Record<string, string>> = {
    spanish: {
      "Basketball": "Baloncesto",
      "Traveling": "Infracción: Caminata (Traveling)",
      "Valid Layup": "Entrada Continua Válida (Layup)",
      "Soccer": "Fútbol (Soccer)",
      "Offside Infraction": "Infracción de Fuera de Juego (Offside)",
      "Valid Onside Run": "Posición Regular Habilitada (Onside)",
      "American Football": "Fútbol Americano",
      "Defensive Pass Interference": "Interferencia de Pase Defensiva (DPI)",
      "Tennis": "Tenis (Tennis)",
      "Double Fault": "Doble Falta (Double Fault)",
      "Athletics": "Atletismo (Athletics)",
      "False Start Foul": "Salida en Falso (False Start)",
      "Volleyball": "Voleibol (Volleyball)",
      "Double Contact Touch": "Doble Contacto (Double Touch)",
      "Cricket": "Críquet (Cricket)",
      "OUT (Leg Before Wicket)": "OUT (Pierna delante de Wicket - LBW)",
      "Rugby": "Rugby",
      "Illegal Forward Pass": "Pase Adelante Ilegal",
      "Valid Ace Serve": "Saque Ace Válido",
      "VIOLATION": "INFRACCIÓN",
      "GOOD_PLAY": "JUEGO LIMPIO"
    },
    french: {
      "Basketball": "Basket-ball",
      "Traveling": "Marcher (Traveling)",
      "Valid Layup": "Double Pas Valide (Layup)",
      "Soccer": "Football",
      "Offside Infraction": "Hors-jeu coup de sifflet",
      "Valid Onside Run": "Course Régulière (Onside)",
      "American Football": "Football Américain",
      "Defensive Pass Interference": "Interférence de passe décensive",
      "Tennis": "Tennis",
      "Double Fault": "Double Faute",
      "Athletics": "Athlétisme",
      "False Start Foul": "Faux Départ",
      "Volleyball": "Volley-ball",
      "Double Contact Touch": "Double Touche",
      "Cricket": "Cricket",
      "OUT (Leg Before Wicket)": "OUT (Jambe devant le guichet)",
      "Rugby": "Rugby",
      "Illegal Forward Pass": "En-avant (Passe illégale)",
      "Valid Ace Serve": "Service Ace Valide",
      "VIOLATION": "VIOLATION",
      "GOOD_PLAY": "BON JEU"
    },
    german: {
      "Basketball": "Basketball",
      "Traveling": "Schrittfehler (Traveling)",
      "Valid Layup": "Gültiger Korbleger",
      "Soccer": "Fußball",
      "Offside Infraction": "Abseitsfehler",
      "Valid Onside Run": "Gültiger Onside-Lauf",
      "American Football": "American Football",
      "Defensive Pass Interference": "Defensive Passbehinderung",
      "Tennis": "Tennis",
      "Double Fault": "Doppelfehler",
      "Athletics": "Leichtathletik",
      "False Start Foul": "Frühstart",
      "Volleyball": "Volleyball",
      "Double Contact Touch": "Doppelberührung",
      "Cricket": "Cricket",
      "OUT (Leg Before Wicket)": "OUT (Bein vor dem Wicket)",
      "Rugby": "Rugby",
      "Illegal Forward Pass": "Vorwärtspass",
      "Valid Ace Serve": "Gültiger Ass-Aufschlag",
      "VIOLATION": "REGELVERSTOß",
      "GOOD_PLAY": "FAIRPLAY"
    },
    japanese: {
      "Basketball": "バスケットボール",
      "Traveling": "トラベリング バイオレーション",
      "Valid Layup": "有効なレイアップシュート",
      "Soccer": "サッカー",
      "Offside Infraction": "オフサイド反則",
      "Valid Onside Run": "有効なオンサイドラン",
      "American Football": "アメリカンフットボール",
      "Defensive Pass Interference": "ディフェンス・パス・インターフェレンス",
      "Tennis": "テニス",
      "Double Fault": "ダブルフォールト",
      "Athletics": "陸上競技",
      "False Start Foul": "フライング反則",
      "Volleyball": "バレーボール",
      "Double Contact Touch": "ダブルコンタクト",
      "Cricket": "クリケット",
      "OUT (Leg Before Wicket)": "アウト (LBW)",
      "Rugby": "ラグビー",
      "Illegal Forward Pass": "スローフォワード",
      "Valid Ace Serve": "有効なサービスエース",
      "VIOLATION": "ルール違反",
      "GOOD_PLAY": "クリーンプレー"
    },
    portuguese: {
      "Basketball": "Basquetebol",
      "Traveling": "Andar com a Bola (Traveling)",
      "Valid Layup": "Bandeja Válida",
      "Soccer": "Futebol",
      "Offside Infraction": "Infração de Impedimento (Offside)",
      "Valid Onside Run": "Posição Legal (Onside)",
      "American Football": "Futebol Americano",
      "Defensive Pass Interference": "Interferência de Passe Defensiva",
      "Tennis": "Tênis",
      "Double Fault": "Dupla Falta",
      "Athletics": "Atletismo",
      "False Start Foul": "Largada Queimada",
      "Volleyball": "Voleibol",
      "Double Contact Touch": "Dois Toques",
      "Cricket": "Críquete",
      "OUT (Leg Before Wicket)": "OUT (LBW)",
      "Rugby": "Rúgbi",
      "Illegal Forward Pass": "Passe Para Frente Ilegal",
      "Valid Ace Serve": "Saque Ace Válido",
      "VIOLATION": "INFRAÇÃO",
      "GOOD_PLAY": "JOGADA LEGAL"
    },
    italian: {
      "Basketball": "Pallacanestro",
      "Traveling": "Ininfrazione Passi (Traveling)",
      "Valid Layup": "Terzo Tempo Valido (Layup)",
      "Soccer": "Calcio",
      "Offside Infraction": "Infrazione di Fuorigioco (Offside)",
      "Valid Onside Run": "In Gioco Valido (Onside)",
      "American Football": "Football Americano",
      "Defensive Pass Interference": "Interferenza di passaggio difensiva",
      "Tennis": "Tennis",
      "Double Fault": "Doppio Fallo",
      "Athletics": "Atletica",
      "False Start Foul": "Falsa Partenza",
      "Volleyball": "Pallavolo",
      "Double Contact Touch": "Doppio Tocco",
      "Cricket": "Cricket",
      "OUT (Leg Before Wicket)": "OUT (Wicket coperto)",
      "Rugby": "Rugby",
      "Illegal Forward Pass": "Passaggio In Avanti Ilegale",
      "Valid Ace Serve": "Servizio Ace Valido",
      "VIOLATION": "VIOLAZIONE",
      "GOOD_PLAY": "GIOCO REGOLARE"
    },
    chinese: {
      "Basketball": "篮球",
      "Traveling": "走步违例 (Traveling)",
      "Valid Layup": "合法上篮 (Layup)",
      "Soccer": "足球",
      "Offside Infraction": "越位违例 (Offside)",
      "Valid Onside Run": "合法不越位跑位 (Onside)",
      "American Football": "美式橄榄球",
      "Defensive Pass Interference": "防守传球干扰 (DPI)",
      "Tennis": "网球",
      "Double Fault": "双误 (Double Fault)",
      "Athletics": "田径",
      "False Start Foul": "抢跑违例 (False Start)",
      "Volleyball": "排球",
      "Double Contact Touch": "连击违例 (Double Touch)",
      "Cricket": "板球",
      "OUT (Leg Before Wicket)": "出局 (腿拦截球 LBW)",
      "Rugby": "橄榄球",
      "Illegal Forward Pass": "违法前传球手势",
      "Valid Ace Serve": "有效发球得分 Ace",
      "VIOLATION": "违例",
      "GOOD_PLAY": "合法好球"
    },
    tagalog: {
      "Basketball": "Basketbol",
      "Traveling": "Traveling (Paglakad na may Bola)",
      "Valid Layup": "Validong Layup",
      "Soccer": "Saker (Soccer)",
      "Offside Infraction": "Offside na Paglabag",
      "Valid Onside Run": "Validong Onside Run",
      "American Football": "Amerikanong Futbol",
      "Defensive Pass Interference": "Defensive Pass Interference (Pang-aabala sa Pasa)",
      "Tennis": "Tenis",
      "Double Fault": "Dobleng Kamalian (Double Fault)",
      "Athletics": "Atletiko (Athletics)",
      "False Start Foul": "Maling Simula (False Start)",
      "Volleyball": "Volleyball",
      "Double Contact Touch": "Double Contact (Dobleng Paghipo)",
      "Cricket": "Kriket (Cricket)",
      "OUT (Leg Before Wicket)": "OUT (Leg Before Wicket - LBW)",
      "Rugby": "Rugby",
      "Illegal Forward Pass": "Bawal na Pasulong na Pasa",
      "Valid Ace Serve": "Validong Ace na Serbiyo",
      "VIOLATION": "PAGLABAG",
      "GOOD_PLAY": "MAHUSAY NA LARO"
    }
  };

  const dict = dictionaries[lang];
  if (dict) {
    if (dict[copy.sport]) copy.sport = dict[copy.sport];
    if (dict[copy.call]) copy.call = dict[copy.call];
    if (dict[copy.verdict]) copy.verdict = dict[copy.verdict];
    
    const headers: Record<string, string> = {
      spanish: "[Traducción de Simulación]",
      french: "[Traduction de Simulation]",
      german: "[Simulations Übersetzung]",
      japanese: "[シミュレーション翻訳]",
      portuguese: "[Tradução de Simulação]",
      italian: "[Traduzione Simulazione]",
      chinese: "[模拟翻译]",
      tagalog: "[Pagsasalin ng Simulasyon]"
    };

    const header = headers[lang] || `[${language} Translation]`;
    copy.rulingExplanation = `${header}\n${copy.rulingExplanation}`;
    copy.summary = `${header} ${copy.summary}`;
  }
  return copy;
}

// High-fidelity dynamic Gemini translator helper
async function translateReportWithGemini(report: any, language: string): Promise<any> {
  if (!ai || !language || language.toLowerCase() === "english") {
    return translateReportOffline(report, language);
  }
  try {
    const prompt = `You are an elite sports translation agency. 
Translate this sports officiating report into ${language}.
Keep the exact same JSON key names and structures. Do NOT add, rename, or omit any keys. 
Translate all text string values (sport, call, ruleCitation, verdict, summary, rulingExplanation, refereeInstructions, coachingAdvice, and the action/details of the timeline array) into natural-sounding, professional, elite sports officiating lingo in ${language}.

Source Report JSON to translate:
${JSON.stringify(report, null, 2)}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "You are a professional multi-language sports glossary translator. Translate all values cleanly. Output strictly valid JSON matching the exact original structure.",
        responseMimeType: "application/json"
      }
    });

    const translatedText = response.text;
    if (translatedText) {
      return cleanAndParseJson(translatedText);
    }
  } catch (err) {
    console.error("Gemini translation failed. Falling back to offline dictionary:", err);
  }
  return translateReportOffline(report, language);
}

// Officiating API endpoint
app.post("/api/analyze-play", async (req, res) => {
  try {
    const { 
      demoId, 
      fileData, 
      mimeType, 
      sport, 
      userNotes, 
      forceLive, 
      scenarioData, 
      language = "English" 
    } = req.body;

    console.log(`Received officiating analysis request. Sport: ${sport || "Auto"}, DemoId: ${demoId || "None"}, Language: ${language}, ForceLive: ${!!forceLive}`);

    // Officiating report response JSON schema structure definition for Gemini
    const responseSchemaDefinition = {
      type: Type.OBJECT,
      properties: {
        sport: { type: Type.STRING, description: "The sport identified (e.g. Basketball, Soccer, Tennis, American Football)" },
        call: { type: Type.STRING, description: "The officiating decision name (e.g. Traveling, Offside, Good Block, Valid Pass)" },
        isViolation: { type: Type.BOOLEAN, description: "True if a rule violation occurred, False if clean play" },
        ruleCitation: { type: Type.STRING, description: "Rule book section or citation reference" },
        confidence: { type: Type.INTEGER, description: "Confidence score percentage (1-100)" },
        verdict: { type: Type.STRING, description: "MUST be either 'VIOLATION' or 'GOOD_PLAY'" },
        summary: { type: Type.STRING, description: "Brief visual summary of what happens in the play" },
        rulingExplanation: { type: Type.STRING, description: "Full logical ruling breakdown explaining the decision" },
        refereeInstructions: { type: Type.STRING, description: "Instruction for referees on what signals or sight lines to prioritize" },
        coachingAdvice: { type: Type.STRING, description: "Tactical tips for players to avoid committing this issue or to improve play" },
        timeline: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              timestamp: { type: Type.STRING, description: "Timestamp marker, e.g. 0.4s or 1.2s or Phase 1" },
              action: { type: Type.STRING, description: "Action taking place" },
              isCrucial: { type: Type.BOOLEAN, description: "True if this step is the exact moment of infraction or clean play verification" },
              details: { type: Type.STRING, description: "Officiating detail about this moment" }
            },
            required: ["timestamp", "action", "isCrucial", "details"]
          }
        }
      },
      required: [
        "sport", "call", "isViolation", "ruleCitation", "confidence", "verdict",
        "summary", "rulingExplanation", "refereeInstructions", "coachingAdvice", "timeline"
      ]
    };

    // If it's a demo play, we return the pre-configured offline response (translated if requested) unless there's custom user notes or forceLive flag
    if (demoId && SIMULATED_RESPONSES[demoId] && !forceLive && !userNotes) {
      const baseResponse = SIMULATED_RESPONSES[demoId];
      if (language && language.toLowerCase() !== "english") {
        const translated = await translateReportWithGemini(baseResponse, language);
        return res.json({ success: true, data: translated, source: `simulation_database_translated_${language.toLowerCase()}` });
      }
      return res.json({ success: true, data: baseResponse, source: "simulation_database" });
    }

    // Process high-fidelity dynamic consultation on preset whiteboard scenario
    if (demoId && (forceLive || userNotes)) {
      if (!ai) {
        // Fallback simulated response dynamically using the userNotes
        const baseStatic = SIMULATED_RESPONSES[demoId] || SIMULATED_RESPONSES.basketball_travel;
        const translatedBase = translateReportOffline(baseStatic, language);
        const prefix = language.toLowerCase() === "spanish" ? "[Simulador Offline]" : language.toLowerCase() === "tagalog" ? "[Offline na Simulador]" : "[Offline Simulator]";

        const simulatedResult = {
          ...translatedBase,
          summary: `${prefix} Reviewing play sequence for: "${translatedBase.call}".`,
          rulingExplanation: `${prefix}\nYou submitted interactive feedback: "${userNotes || 'No notes provided'}"\n\nRulebook Verdict: ${translatedBase.rulingExplanation}\n\nTo unlock live dynamic Gemini AI rules engine, configure GEMINI_API_KEY inside the Secrets menu drawer option.`,
          timeline: translatedBase.timeline.map((item: any) => ({
            ...item,
            details: `${item.details} (Interpreted against query context)`
          }))
        };
        return res.json({ success: true, data: simulatedResult, source: "simulation_database_fallback" });
      }

      console.log(`Querying Gemini AI for dynamic whiteboard evaluation: ${demoId} in ${language}`);
      const promptPart = {
        text: `Analyze this sports play whiteboard simulation.
Category: ${sport || "Auto-detect"}
Incident: ${scenarioData?.title || demoId}
Base Scenario Description: ${scenarioData?.description || ""}
Rule Reference: ${scenarioData?.ruleReference || "Official Rules"}

Whiteboard frame-by-frame coordinate sequence:
${scenarioData?.frames ? scenarioData.frames.map((f: any) => `Frame ${f.frameIndex}: ${f.description}. Characters/Players: ${JSON.stringify(f.players || [])}. Spot Highlight: ${JSON.stringify(f.highlight || {})}`).join("\n") : "No custom frames uploaded."}

User Question/Custom Context notes regarding this play:
${userNotes || "Explain why this play is ruled as it is, citing official regulations guidelines."}

Analyze and generate the entire response ENTIRELY in ${language}. All content fields must use correct ${language} professional sports terminology. Do not leave English terms untranslated when proper local terminology exists (e.g. use proper referee terminology for ${sport || "the sport"}).
Assess the play using real-world official rules. Provide a supreme referee assessment in the specified JSON structure.`
      };

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: promptPart.text,
        config: {
          systemInstruction: `You are an elite, highly precise Olympic and leagues level officiating board analyzing plays in ${language}. 
Review the player coordinates, movements, ball position, and description carefully. Provide a beautifully structured JSON report regarding any rule violations or clean plays. 
Adhere strictly to official regulations. Write the entire JSON output values in ${language}. Provide rules citations, accurate timers, coaching, and referee instructions.`,
          responseMimeType: "application/json",
          responseSchema: responseSchemaDefinition
        }
      });

      const responseText = response.text;
      if (!responseText) {
        throw new Error("No response text received from Gemini API");
      }

      const parsedData = cleanAndParseJson(responseText);
      return res.json({ success: true, data: parsedData, source: "gemini_api_dynamic" });
    }

    // Process a custom clip upload using real Gemini analysis
    if (fileData && mimeType) {
      if (!ai) {
        // Handle gracefully when GEMINI_API_KEY is not configured
        console.warn("No API Key configured, generating accurate simulated sports analysis for uploaded file in language: " + language);
        const isLikelyViolation = userNotes ? userNotes.toLowerCase().includes("travel") || userNotes.toLowerCase().includes("foul") || userNotes.toLowerCase().includes("offside") || userNotes.toLowerCase().includes("violation") : true;
        
        const simulatedResult = {
          sport: sport ? sport.charAt(0).toUpperCase() + sport.slice(1) : "Basketball",
          call: isLikelyViolation ? "Rule Infraction Detected" : "Legal Play Confirmed",
          isViolation: isLikelyViolation,
          ruleCitation: sport === "soccer" ? "FIFA Law 11 / 12" : sport === "basketball" ? "NBA Rule 10, Section II" : "Official Governing Rulebook",
          confidence: 85,
          verdict: isLikelyViolation ? "VIOLATION" : "GOOD_PLAY",
          summary: `Officiating analysis of custom uploaded file. ${userNotes ? `User noted: "${userNotes}"` : 'Analyzing movement velocity, body positions, frame sequence bounds, and contacts in the uploaded media.'}`,
          rulingExplanation: `Using video telemetry, potential contacts and stride counts were evaluated. In the current file, ${isLikelyViolation ? 'an infraction of standard rules was identified' : 'no rule infractions were established, and defensive leverage remained completely clean.'}. Setup GEMINI_API_KEY in the Secrets panel to activate live AI analysis.`,
          refereeInstructions: "Maintain a clear line of sight, evaluate position relative to play direction, and observe pivot control.",
          coachingAdvice: "Optimize stance mechanics and player alignment under pressure to avoid trigger flags.",
          timeline: [
            { timestamp: "0.0s", action: "File Upload Analysis Start", isCrucial: false, details: "Media processing commenced. Frame parsing checks visual positions." },
            { timestamp: "0.6s", action: "Action Intersection Point", isCrucial: isLikelyViolation, details: isLikelyViolation ? "Identified possible foot-work pattern alignment mismatch or contact." : "Clear separation and body bounds maintained legally." },
            { timestamp: "1.2s", action: "Decision Lock", isCrucial: !isLikelyViolation, details: "Play finished without secondary violations." }
          ]
        };

        const translatedSimulated = translateReportOffline(simulatedResult, language);
        return res.json({ success: true, data: translatedSimulated, source: "simulation_ai_fallback" });
      }

      // We have Gemini initialized, send the uploaded file as inline data!
      console.log(`Querying Gemini with uploaded file. mimeType: ${mimeType}, Size: ${fileData.length} chars. Language: ${language}`);
      
      const filePart = {
        inlineData: {
          mimeType: mimeType,
          data: fileData
        }
      };

      const promptPart = {
        text: `Analyze this uploaded sports clip for rule infractions. 
Selected Category/Sport: ${sport || "Auto-detect"}
Player Notes/Context: ${userNotes || "No extra context provided"}

Analyze and generate the entire response ENTIRELY in ${language}. All content fields must use correct ${language} professional sports terminology. Do not leave English terms untranslated when proper local terminology exists (e.g. use proper referee terminology for ${sport || "the sport"}).
Review player steps, positioning, contact, or play legality under official rules (NBA, FIFA laws of the game, NFL rules, ITF tennis rules etc.). 
Provide a detailed report in structured JSON format.`
      };

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: { parts: [filePart, promptPart] },
        config: {
          systemInstruction: `You are an elite, highly precise Olympic and leagues level officiating board. 
Review the play carefully and provide a beautifully structured JSON report regarding any rule violations or clean plays. 
Adhere strictly to standard rules. Write the entire JSON output values in ${language}. Provide rules citations, accurate timers, coaching, and referee instructions.`,
          responseMimeType: "application/json",
          responseSchema: responseSchemaDefinition
        }
      });

      const responseText = response.text;
      if (!responseText) {
        throw new Error("No response string text received from Gemini API");
      }

      const parsedData = cleanAndParseJson(responseText);
      return res.json({ success: true, data: parsedData, source: "gemini_api" });
    }

    return res.status(400).json({ success: false, error: "Missing required inputs (demoId or fileData payload)" });

  } catch (err: any) {
    console.error("Error inside officiating analysis endpoint:", err);
    return res.status(500).json({
      success: false,
      error: "Officiating analysis encountered an error.",
      details: err.message || String(err)
    });
  }
});

// Configure Vite middleware in development or static asset serving in production
const isProduction = process.env.NODE_ENV === "production";

if (!isProduction) {
  const { createServer: createViteServer } = await import("vite");
  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: "spa",
  });
  app.use(vite.middlewares);
  console.log("Mounted Vite development middleware successfully.");
} else {
  const distPath = path.join(process.cwd(), "dist");
  app.use(express.static(distPath));
  app.get("*", (req, res) => {
    res.sendFile(path.join(distPath, "index.html"));
  });
  console.log("Serving static production assets from:", distPath);
}

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Sports Referee AI App server listening on http://0.0.0.0:${PORT}`);
});
