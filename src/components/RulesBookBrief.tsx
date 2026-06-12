import { useState } from "react";
import { GENERAL_SPORT_RULES } from "../data";
import { Book, FileText, Swords, Sparkles } from "lucide-react";

export default function RulesBookBrief() {
  const [activeTab, setActiveTab] = useState<number>(0);

  const activeSport = GENERAL_SPORT_RULES[activeTab] || GENERAL_SPORT_RULES[0];

  return (
    <div className="bg-zinc-900 p-5 rounded-2xl border border-zinc-800 shadow-xl flex flex-col gap-4">
      <div>
        <span className="text-[10px] font-mono tracking-widest uppercase text-amber-500 font-bold block">
          Rulebooks Reference
        </span>
        <h3 className="font-display font-semibold text-lg text-white flex items-center gap-2">
          <Book className="w-5 h-5 text-amber-500" />
          Regulations Handbook
        </h3>
        <p className="text-zinc-400 text-xs mt-0.5 leading-normal">
          Study key officiating criteria to understand technical rulings and improve game discipline.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex bg-zinc-950 border border-zinc-800 p-1 rounded-xl gap-1">
        {GENERAL_SPORT_RULES.map((sportItem, idx) => (
          <button
            key={idx}
            onClick={() => setActiveTab(idx)}
            className={`flex-1 py-1.5 rounded-lg text-xs font-sans font-bold transition-all capitalize ${
              activeTab === idx
                ? "bg-amber-500 text-zinc-950 shadow-md"
                : "text-zinc-400 hover:text-white hover:bg-zinc-900/50"
            }`}
          >
            {sportItem.sport}
          </button>
        ))}
      </div>

      {/* Sport Rules Body */}
      <div className="flex flex-col gap-3">
        {activeSport.rules.map((rule, idx) => {
          return (
            <div
              key={idx}
              className="p-4 rounded-xl border border-zinc-800/80 hover:border-zinc-700 bg-zinc-950/60 transition-all flex gap-3 items-start"
            >
              <div className="w-8 h-8 rounded-lg bg-zinc-950 border border-zinc-800 flex items-center justify-center text-amber-550 text-amber-500 font-mono text-xs font-extrabold shrink-0">
                0{idx + 1}
              </div>
              <div className="flex flex-col gap-1">
                <h4 className="font-display font-bold text-xs text-white flex items-center gap-1.5">
                  {rule.title}
                </h4>
                <p className="text-zinc-400 text-[11px] leading-relaxed font-sans">
                  {rule.content}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="bg-zinc-950 px-4 py-3 border border-zinc-800 rounded-xl flex items-center gap-2.5 text-zinc-400 text-[10.5px]">
        <span className="p-1 rounded bg-amber-500/15 text-amber-400 font-bold uppercase text-[9px] font-mono shrink-0 border border-amber-500/10">
          pro level
        </span>
        <span className="leading-snug">
          Regulations correspond directly to FIBA, NBA, IFAB/FIFA, and ITF official rule books respectively.
        </span>
      </div>
    </div>
  );
}
