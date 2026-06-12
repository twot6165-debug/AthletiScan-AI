import { PlayReport } from "../types";
import { Scale, CheckCircle, AlertTriangle, BookOpen, Compass, Lightbulb, Clock } from "lucide-react";

interface OfficiatingReportPanelProps {
  report: PlayReport | null;
  selectedFrameIndex: number;
  onSelectFrame: (index: number) => void;
  source?: string;
}

export default function OfficiatingReportPanel({
  report,
  selectedFrameIndex,
  onSelectFrame,
  source
}: OfficiatingReportPanelProps) {
  if (!report) {
    return (
      <div className="bg-zinc-900 p-8 rounded-2xl border border-zinc-800 shadow-xl flex flex-col items-center justify-center text-center text-zinc-400 min-h-[350px]">
        <Scale className="w-12 h-12 text-zinc-600 mb-3" />
        <h3 className="font-display font-bold text-base text-zinc-200">No Play Analyzed</h3>
        <p className="text-xs max-w-sm mt-1 text-zinc-400">
          Select an interactive demo scenario above or upload your custom play clip to activate the automated officiating breakdown.
        </p>
      </div>
    );
  }

  const isViolation = report.verdict === "VIOLATION" || report.isViolation;

  return (
    <div className="bg-zinc-900 rounded-2xl border border-zinc-800 shadow-xl overflow-hidden flex flex-col">
      {/* Banner Verdict Header */}
      <div
        className={`px-6 py-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b transition-all duration-300 ${
          isViolation
            ? "bg-red-950/20 border-red-900/40"
            : "bg-emerald-950/20 border-emerald-900/40"
        }`}
      >
        <div className="flex items-center gap-4">
          <div
            className={`w-12 h-12 rounded-xl flex items-center justify-center shadow-lg shrink-0 ${
              isViolation ? "bg-red-600 text-white" : "bg-emerald-600 text-white"
            }`}
          >
            {isViolation ? (
              <AlertTriangle className="w-6 h-6 animate-pulse" />
            ) : (
              <CheckCircle className="w-6 h-6" />
            )}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span
                className={`text-[9.5px] font-mono font-black tracking-widest uppercase px-2 py-0.5 rounded-md ${
                  isViolation
                    ? "bg-red-500 text-zinc-950"
                    : "bg-emerald-500 text-zinc-950"
                }`}
              >
                {report.verdict}
              </span>
              {source && (
                <span className="text-[9px] font-mono text-zinc-500">
                  via {source.replace("_", " ")}
                </span>
              )}
            </div>
            <h2 className="font-display font-extrabold text-xl text-white mt-1">
              AI Decision: <span className={isViolation ? "text-red-400" : "text-emerald-400"}>{report.call}</span>
            </h2>
          </div>
        </div>

        {/* Confidence rating */}
        <div className="w-full md:w-36 flex flex-col gap-1 shrink-0">
          <div className="flex justify-between items-center text-xs font-mono font-normal text-zinc-300">
            <span>Confidence Indicator</span>
            <span className={isViolation ? "text-red-400 font-bold" : "text-emerald-400 font-bold"}>
              {report.confidence}%
            </span>
          </div>
          <div className="w-full h-1.5 bg-zinc-950 rounded-full overflow-hidden border border-zinc-800">
            <div
              className={`h-full transition-all duration-700 ${
                isViolation ? "bg-red-500" : "bg-emerald-500"
              }`}
              style={{ width: `${report.confidence}%` }}
            />
          </div>
        </div>
      </div>

      <div className="p-6 flex flex-col gap-6">
        {/* Core breakdown overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Main Ruling */}
          <div className="md:col-span-2 flex flex-col gap-3.5">
            <div>
              <div className="flex items-center gap-1.5 text-zinc-500 font-mono text-[10px] uppercase font-bold tracking-wider mb-0.5">
                <BookOpen className="w-3.5 h-3.5 text-amber-500" />
                Rule citation
              </div>
              <h4 className="text-white font-display font-bold text-sm">
                {report.ruleCitation || "Official Sports Regulations Code"}
              </h4>
            </div>

            <div>
              <div className="text-zinc-500 font-mono text-[10px] uppercase font-bold tracking-wider mb-0.5">
                Visual action summary
              </div>
              <p className="text-zinc-300 text-xs leading-relaxed font-sans font-medium">
                {report.summary}
              </p>
            </div>

            <div className="border-t border-zinc-800 pt-3.5">
              <div className="text-zinc-500 font-mono text-[10px] uppercase font-bold tracking-wider mb-1">
                Full officiating analysis
              </div>
              <p className="text-zinc-400 text-xs leading-relaxed font-sans whitespace-pre-line">
                {report.rulingExplanation}
              </p>
            </div>
          </div>

          {/* Officiating / Coaching boxes */}
          <div className="flex flex-col gap-3.5">
            {/* Referee Instruction */}
            <div className="bg-amber-500/5 border border-amber-500/10 rounded-xl p-4 flex flex-col gap-2">
              <h5 className="flex items-center gap-1.5 font-display font-bold text-xs text-amber-400">
                <Compass className="w-4 h-4 text-amber-500 shrink-0" />
                Referee Sight Guide
              </h5>
              <p className="text-amber-200/90 text-[11px] leading-relaxed font-sans">
                {report.refereeInstructions}
              </p>
            </div>

            {/* Coaching instruction */}
            <div className="bg-indigo-500/5 border border-indigo-500/10 rounded-xl p-4 flex flex-col gap-2">
              <h5 className="flex items-center gap-1.5 font-display font-bold text-xs text-indigo-400">
                <Lightbulb className="w-4 h-4 text-indigo-500 shrink-0" />
                Coaching Feedback
              </h5>
              <p className="text-indigo-200/90 text-[11px] leading-relaxed font-sans">
                {report.coachingAdvice}
              </p>
            </div>
          </div>
        </div>

        {/* Timeline Review Section */}
        <div className="border-t border-zinc-800 pt-5">
          <span className="text-zinc-400 font-mono text-[10px] uppercase font-bold tracking-widest block mb-4">
            Interactive Play review timeline
          </span>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {report.timeline.map((item, index) => {
              const isEventCrucial = item.isCrucial;
              const isActive = selectedFrameIndex === index;

              return (
                <button
                  key={index}
                  onClick={() => onSelectFrame(index)}
                  className={`flex flex-col gap-2 p-3.5 rounded-xl border cursor-pointer transition-all text-left w-full ${
                    isActive
                      ? "bg-[#0c0d12] border-amber-500 ring-2 ring-amber-500 text-white shadow-xl transform scale-[1.01]"
                      : isEventCrucial
                      ? "bg-red-500/5 border-red-900/40 hover:bg-red-900/15 text-zinc-300"
                      : "bg-zinc-950 border-zinc-805 hover:bg-zinc-900 text-zinc-300"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 border-b pb-1.5 border-dashed border-zinc-800/80 w-full">
                    <span
                      className={`font-mono text-[10.5px] font-bold flex items-center gap-1 shrink-0 ${
                        isActive
                          ? "text-amber-400"
                          : isEventCrucial
                          ? "text-red-400"
                          : "text-zinc-450 text-zinc-500"
                      }`}
                    >
                      <Clock className="w-3.5 h-3.5" />
                      {item.timestamp}
                    </span>
                    {isEventCrucial && (
                      <span
                        className={`text-[9px] font-mono font-bold tracking-wider uppercase px-1.5 py-0.5 rounded-md shrink-0 ${
                          isActive
                            ? "bg-red-650 text-white bg-red-600"
                            : "bg-red-950/80 text-red-400 border border-red-900/40"
                        }`}
                      >
                        CRUCIAL
                      </span>
                    )}
                  </div>

                  <div className="flex flex-col gap-1 w-full">
                    <h6
                      className={`font-display font-bold text-xs ${
                        isActive ? "text-white" : "text-zinc-200"
                      }`}
                    >
                      {item.action}
                    </h6>
                    <p
                      className={`text-[11px] leading-relaxed ${
                        isActive ? "text-zinc-300" : "text-zinc-400"
                      }`}
                    >
                      {item.details}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
