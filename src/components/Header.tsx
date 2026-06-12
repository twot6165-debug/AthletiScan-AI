import { ShieldAlert, Cpu, Award, Globe } from "lucide-react";

export const LANGUAGES = [
  { code: "English", flag: "🇺🇸", label: "English" },
  { code: "Spanish", flag: "🇪🇸", label: "Español" },
  { code: "French", flag: "🇫🇷", label: "Français" },
  { code: "German", flag: "🇩🇪", label: "Deutsch" },
  { code: "Japanese", flag: "🇯🇵", label: "日本語" },
  { code: "Portuguese", flag: "🇵🇹", label: "Português" },
  { code: "Italian", flag: "🇮🇹", label: "Italiano" },
  { code: "Chinese", flag: "🇨🇳", label: "中文" },
  { code: "Tagalog", flag: "🇵🇭", label: "Tagalog" }
];

interface HeaderProps {
  isAiActive: boolean;
  language: string;
  onLanguageChange: (lang: string) => void;
}

export default function Header({ isAiActive, language, onLanguageChange }: HeaderProps) {
  return (
    <header className="border-b border-zinc-900 bg-zinc-950/70 backdrop-blur-md px-6 py-4 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Brand */}
        <div className="flex items-center gap-3.5">
          <div className="bg-amber-500/10 text-amber-400 p-2.5 rounded-xl border border-amber-500/20 flex items-center justify-center shadow-lg shadow-amber-500/5">
            <ShieldAlert id="brand-logo" className="w-6 h-6 text-amber-500" />
          </div>
          <div>
            <h1 className="font-display font-bold text-xl tracking-tight text-white flex items-center gap-2">
              REFEREE <span className="text-amber-500">VAR</span> COORDINATOR
            </h1>
            <p className="text-[10.5px] text-zinc-400 font-mono tracking-wider uppercase">
              Professional Officiating Engine & Tactical Analyst
            </p>
          </div>
        </div>

        {/* Status indicator badges & Multilingual Selector */}
        <div className="flex items-center gap-3 flex-wrap justify-center md:justify-end">
          {/* Language Selector Dropdown */}
          <div className="flex items-center gap-2 bg-zinc-900 hover:bg-zinc-850 hover:border-zinc-700 text-zinc-200 transition-all px-3 py-1.5 rounded-xl border border-zinc-800">
            <Globe className="w-3.5 h-3.5 text-zinc-400" />
            <select
              value={language}
              onChange={(e) => onLanguageChange(e.target.value)}
              className="text-xs font-mono font-bold bg-transparent outline-none cursor-pointer text-white appearance-none pr-1"
              title="Change evaluation language"
            >
              {LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code} className="bg-zinc-950 text-white text-xs font-mono">
                  {lang.flag} {lang.label}
                </option>
              ))}
            </select>
          </div>

          {isAiActive ? (
            <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-emerald-950/40 text-emerald-400 text-xs font-mono font-bold border border-emerald-900/60 shadow-xs">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <Cpu className="w-3.5 h-3.5" />
              LIVE GEMINI ACTIVE
            </div>
          ) : (
            <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-amber-955/40 bg-zinc-900 text-amber-400 text-xs font-mono font-bold border border-amber-950/60 shadow-xs">
              <span className="w-2 h-2 rounded-full bg-amber-505 bg-amber-500 inline-block"></span>
              <Cpu className="w-3.5 h-3.5" />
              SIMULATION ENGINE
            </div>
          )}

          <div className="hidden lg:flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-zinc-900 text-zinc-400 text-xs font-mono border border-zinc-800">
            <Award className="w-3.5 h-3.5 text-amber-500" />
            RULEBOOKS LOADED
          </div>
        </div>
      </div>
    </header>
  );
}
