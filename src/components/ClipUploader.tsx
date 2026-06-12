import { useState, useRef, DragEvent, ChangeEvent } from "react";
import { Upload, Video, AlertCircle, Trash2, HelpCircle } from "lucide-react";

interface ClipUploaderProps {
  onAnalyze: (fileBase64: string, mimeType: string, sport: string, notes: string) => void;
  isLoading: boolean;
  loadingProgress?: number;
}

export default function ClipUploader({ onAnalyze, isLoading, loadingProgress = 0 }: ClipUploaderProps) {
  const [dragActive, setDragActive] = useState<boolean>(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [notes, setNotes] = useState<string>("");
  const [sport, setSport] = useState<string>("basketball");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const processFile = (file: File) => {
    const validTypes = [
      "video/mp4",
      "video/webm",
      "video/quicktime",
      "video/ogg",
      "image/png",
      "image/jpeg",
      "image/webp"
    ];

    if (!validTypes.includes(file.type)) {
      setErrorMsg("Invalid file format. Please upload a standard sports video (MP4, WEBM) or keyframe image (PNG, JPEG).");
      setSelectedFile(null);
      return;
    }

    // Limit size to ~15MB for base64 limits in this sandbox environment
    if (file.size > 15 * 1024 * 1024) {
      setErrorMsg("File is too large. Please upload a clip compressed to under 15MB for optimal analysis.");
      setSelectedFile(null);
      return;
    }

    setErrorMsg(null);
    setSelectedFile(file);
  };

  const handleDrop = (e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const handleClear = () => {
    setSelectedFile(null);
    setNotes("");
    setErrorMsg(null);
  };

  const handleSubmit = () => {
    if (!selectedFile) {
      setErrorMsg("Please select or drop a play clip before running the analysis.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      // Extract the raw base64 sequence from data URL
      const base64Data = result.split(",")[1];
      onAnalyze(base64Data, selectedFile.type, sport, notes);
    };
    reader.onerror = () => {
      setErrorMsg("Error parsing file. Please try another copy or format.");
    };
    reader.readAsDataURL(selectedFile);
  };

  const formatSize = (bytes: number): string => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const dm = 2;
    const sizes = ["Bytes", "KB", "MB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + " " + sizes[i];
  };

  return (
    <div className="bg-zinc-900 p-5 rounded-2xl border border-zinc-800 shadow-xl flex flex-col gap-4">
      <div>
        <span className="text-[10px] font-mono tracking-widest uppercase text-amber-500 font-bold block">
          Upload Custom Media
        </span>
        <h3 className="font-display font-semibold text-lg text-white">
          Umpire Custom Evaluator
        </h3>
        <p className="text-zinc-405 text-zinc-400 text-xs mt-0.5 leading-normal">
          Submit dynamic MP4/WEBM videos or screen stills of confusing play moments. AI will inspect the rulebook automatically.
        </p>
      </div>

      {/* Drag area */}
      {!selectedFile ? (
        <div
          onDragEnter={handleDrag}
          onDragOver={handleDrag}
          onDragLeave={handleDrag}
          onDrop={handleDrop}
          onClick={triggerFileInput}
          className={`border-2 border-dashed rounded-xl p-6 flex flex-col items-center justify-center gap-2 cursor-pointer transition-all duration-300 ${
            dragActive
              ? "border-amber-500 bg-zinc-950 scale-[0.99]"
              : "border-zinc-800 hover:border-zinc-700 bg-zinc-950/60"
          }`}
        >
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleChange}
            accept="video/mp4,video/webm,video/quicktime,image/png,image/jpeg,image/webp"
            className="hidden"
          />
          <div className="w-12 h-12 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center text-amber-500 shadow-inner">
            <Upload className="w-5 h-5 text-amber-550" />
          </div>
          <div className="text-center">
            <p className="text-zinc-200 text-sm font-sans font-semibold">
              Drag and drop sports play clip here
            </p>
            <p className="text-zinc-500 text-xs mt-0.5">
              or click to browse your local device
            </p>
          </div>
          <div className="flex items-center gap-1.5 mt-2 text-zinc-500 text-[10px] font-mono">
            <Video className="w-3.5 h-3.5" />
            MP4, WEBM, PNG or JPG (Max 15MB)
          </div>
        </div>
      ) : (
        <div className="border border-zinc-800 bg-zinc-950/60 p-4 rounded-xl flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-lg bg-zinc-900 border border-zinc-800 text-white flex items-center justify-center shrink-0 shadow-md">
              <Video className="w-5 h-5 text-amber-500" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-sans font-bold text-white truncate">
                {selectedFile.name}
              </p>
              <p className="text-[10px] text-zinc-500 font-mono mt-0.5">
                {formatSize(selectedFile.size)} • {selectedFile.type.split("/")[1].toUpperCase()}
              </p>
            </div>
          </div>
          <button
            onClick={handleClear}
            className="p-1.5 rounded-lg border border-zinc-800 text-zinc-400 hover:text-red-400 hover:bg-red-950/20 hover:border-red-900/30 transition-colors"
            title="Remove media"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      )}

      {errorMsg && (
        <div className="flex gap-2 p-3 rounded-lg bg-red-950/15 text-red-400 text-xs border border-red-900/40 leading-normal font-sans items-start">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Select Sport */}
      <div className="grid grid-cols-2 gap-2.5">
        <div className="flex flex-col gap-1">
          <label className="text-[10px] font-mono uppercase text-zinc-450 text-zinc-400 font-bold">
            Select Sport Type
          </label>
          <select
            value={sport}
            onChange={(e) => setSport(e.target.value)}
            disabled={isLoading}
            className="px-3 py-1.5 rounded-lg border border-zinc-800 bg-zinc-950 text-xs font-sans text-white focus:outline-none focus:border-amber-500"
          >
            <option value="basketball">Basketball 🏀</option>
            <option value="soccer">Soccer / Football ⚽</option>
            <option value="tennis">Tennis 🎾</option>
            <option value="football">American Football 🏈</option>
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-[10px] font-mono uppercase text-zinc-450 text-zinc-400 font-bold">
            Officiating Rules Set
          </label>
          <div className="px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-[10.5px] text-zinc-400 font-sans tracking-wide">
            {sport === "soccer"
              ? "IFAB Official Laws"
              : sport === "basketball"
              ? "NBA & FIBA Regulations"
              : sport === "tennis"
              ? "ITF Serving Rules"
              : "NFL Officiating Manual"}
          </div>
        </div>
      </div>

      {/* Text Context notes */}
      <div className="flex flex-col gap-1">
        <div className="flex items-center justify-between">
          <label className="text-[10px] font-mono uppercase text-zinc-450 text-zinc-400 font-bold flex items-center gap-1">
            Analyze Context Notes <span className="text-zinc-500 capitalize font-normal">(optional)</span>
          </label>
          <span className="text-[9px] text-zinc-550 font-mono">Supports details</span>
        </div>
        <textarea
          placeholder="e.g., 'Check if the defender touches the player prior to ball arriving' or 'My player gathered on his left; did he travel?'"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          disabled={isLoading}
          rows={2}
          className="p-3 bg-zinc-950 border border-zinc-805 hover:border-zinc-750 focus:border-amber-500 focus:bg-black rounded-lg text-xs font-sans text-white placeholder-zinc-550 focus:outline-none transition-all leading-normal resize-none"
        />
      </div>

      {/* Request Analysis button */}
      <div className="flex flex-col gap-1.5 w-full">
        <button
          type="button"
          onClick={handleSubmit}
          disabled={isLoading || !selectedFile}
          className={`w-full py-2.5 rounded-xl text-center font-sans font-bold text-xs transition-colors flex flex-col items-center justify-center gap-1.5 shadow-md overflow-hidden ${
            isLoading
              ? "bg-zinc-800 text-zinc-400 cursor-not-allowed"
              : !selectedFile
              ? "bg-zinc-950 text-zinc-500 cursor-not-allowed border border-zinc-850 shadow-none"
              : "bg-amber-500 text-zinc-950 hover:bg-amber-400 cursor-pointer"
          }`}
        >
          {isLoading ? (
            <div className="flex flex-col items-center gap-1.5 w-full px-2">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full border-1.5 border-zinc-500 border-t-white animate-spin" />
                <span className="font-bold tracking-wide text-zinc-200">Evaluating footage: {loadingProgress}%</span>
              </div>
              <div className="w-full bg-zinc-900 h-1 border border-zinc-800 rounded-full overflow-hidden">
                <div 
                  className="bg-amber-500 h-full rounded-full transition-all duration-300 ease-out" 
                  style={{ width: `${loadingProgress}%` }}
                />
              </div>
            </div>
          ) : (
            "Run Officiating AI Analysis"
          )}
        </button>
      </div>

      {/* Informative info box */}
      <div className="flex gap-2 p-3 bg-zinc-950 text-zinc-400 rounded-lg text-[10px] leading-relaxed border border-zinc-800">
        <HelpCircle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
        <span>
          Gemini 3.5 Flash evaluates files frame-by-frame, calculating velocity, coordinate boundaries, steps, and contacts against integrated regulatory rules.
        </span>
      </div>
    </div>
  );
}
