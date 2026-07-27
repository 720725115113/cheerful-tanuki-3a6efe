import { useRef } from "react";
import { usePlayer, formatTime } from "../context/PlayerContext";

export default function PlayerBar({
  onOpenNowPlaying,
}: {
  onOpenNowPlaying: () => void;
}) {
  const p = usePlayer();
  const song = p.currentSong;
  const progressRef = useRef<HTMLDivElement>(null);

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!progressRef.current) return;
    const rect = progressRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const ratio = Math.max(0, Math.min(1, x / rect.width));
    p.seek(ratio);
  };

  if (!song) {
    return (
      <div className="h-16 md:h-20 border-t border-white/10 bg-black/90 backdrop-blur-2xl px-4 flex items-center text-sm text-white/40 shrink-0">
        Pick a song to start listening.
      </div>
    );
  }

  return (
    <div className="h-16 md:h-20 border-t border-white/10 bg-black/95 backdrop-blur-2xl px-2 md:px-4 grid grid-cols-3 items-center gap-1 md:gap-2 shrink-0">
      {/* Left: song info */}
      <button
        onClick={onOpenNowPlaying}
        className="flex items-center gap-2 md:gap-3 min-w-0 text-left"
      >
        <img
          src={song.coverUrl}
          alt=""
          className="h-10 w-10 md:h-12 md:w-12 rounded-md object-cover shrink-0 shadow-lg"
        />
        <div className="min-w-0 hidden sm:block">
          <div className="truncate text-sm font-semibold leading-tight">{song.title}</div>
          <div className="truncate text-xs text-white/60 leading-tight mt-0.5">{song.artist}</div>
        </div>
      </button>

      {/* Center: controls + progress */}
      <div className="flex flex-col items-center gap-0.5 min-w-0">
        <div className="flex items-center gap-2 md:gap-3">
          <IconBtn
            onClick={p.toggleShuffle}
            active={p.shuffle}
            label="Shuffle"
          >
            <path d="M17 3 21 7l-4 4M3 17l4 4 4-4M3 7h3l3 3 3-3 3-3h3M3 17h3l3-3 3 3 3 3h3" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </IconBtn>
          <IconBtn onClick={p.prev} label="Previous">
            <path d="M6 6h2v12H6zM20 6v12L9 12z" />
          </IconBtn>
          <button
            onClick={p.togglePlay}
            aria-label="Play/Pause"
            className="h-8 w-8 md:h-10 md:w-10 rounded-full bg-white text-black grid place-items-center hover:scale-105 transition-transform shadow-lg"
          >
            {p.isPlaying ? (
              <svg viewBox="0 0 24 24" className="h-4 w-4 md:h-5 md:w-5" fill="currentColor">
                <path d="M6 5h4v14H6zM14 5h4v14h-4z" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" className="h-4 w-4 md:h-5 md:w-5 translate-x-[1px]" fill="currentColor">
                <path d="M8 5v14l11-7z" />
              </svg>
            )}
          </button>
          <IconBtn onClick={p.next} label="Next">
            <path d="M16 6h2v12h-2zM4 6v12l11-6z" />
          </IconBtn>
          <IconBtn onClick={p.cycleRepeat} active={p.repeat !== "off"} label="Repeat">
            {p.repeat === "one" ? (
              <>
                <path d="M17 2l4 4-4 4M3 11V9a4 4 0 0 1 4-4h14M7 22l-4-4 4-4M21 13v2a4 4 0 0 1-4 4H3" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                <text x="12" y="15" fontSize="6" textAnchor="middle" fill="currentColor" fontWeight="700">1</text>
              </>
            ) : (
              <path d="M17 2l4 4-4 4M3 11V9a4 4 0 0 1 4-4h14M7 22l-4-4 4-4M21 13v2a4 4 0 0 1-4 4H3" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            )}
          </IconBtn>
        </div>
        {/* Clickable progress bar */}
        <div
          ref={progressRef}
          className="flex items-center gap-2 w-full max-w-xl text-[10px] text-white/60 tabular-nums cursor-pointer group"
          onClick={handleProgressClick}
        >
          <span className="w-8 text-right">{formatTime(p.elapsed)}</span>
          <div className="relative flex-1 h-1 group">
            <div className="absolute inset-0 bg-white/15 rounded-full" />
            <div
              className="absolute inset-y-0 left-0 bg-white group-hover:bg-emerald-400 rounded-full transition-colors"
              style={{ width: `${(p.progress * 100).toFixed(2)}%` }}
            />
            <div
              className="absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-white shadow-md opacity-0 group-hover:opacity-100 transition-opacity"
              style={{ left: `calc(${p.progress * 100}% - 6px)` }}
            />
          </div>
          <span className="w-8">{formatTime(p.duration)}</span>
        </div>
      </div>

      {/* Right: volume */}
      <div className="hidden md:flex items-center justify-end gap-2">
        <IconBtn onClick={() => p.setVolume(p.volume > 0 ? 0 : 0.8)} label="Mute">
          {p.volume === 0 ? (
            <path d="M4 10v4h4l5 5V5L8 10H4Zm14.5 2-2.5-2.5L13.5 12 16 14.5 18.5 12Z" />
          ) : (
            <path d="M4 10v4h4l5 5V5L8 10H4Zm12.5 2a5 5 0 0 0-2.5-4.33v8.66A5 5 0 0 0 16.5 12Zm0-7v2.06a8 8 0 0 1 0 13.88V21a10 10 0 0 0 0-18Z" />
          )}
        </IconBtn>
        <div className="w-24">
          <VolumeSlider />
        </div>
      </div>
    </div>
  );
}

function IconBtn({
  children,
  onClick,
  active,
  label,
}: {
  children: React.ReactNode;
  onClick: () => void;
  active?: boolean;
  label: string;
}) {
  return (
    <button
      aria-label={label}
      onClick={onClick}
      className={`h-7 w-7 md:h-8 md:w-8 grid place-items-center rounded-full transition-colors ${active ? "text-emerald-400" : "text-white/70 hover:text-white"
        }`}
    >
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 md:h-4 md:w-4">
        {children}
      </svg>
    </button>
  );
}

function VolumeSlider() {
  const { volume, setVolume } = usePlayer();
  return (
    <div className="relative h-1">
      <div className="absolute inset-0 bg-white/15 rounded-full" />
      <div
        className="absolute inset-y-0 left-0 bg-white/80 rounded-full"
        style={{ width: `${volume * 100}%` }}
      />
      <input
        type="range"
        min={0}
        max={100}
        value={Math.round(volume * 100)}
        onChange={(e) => setVolume(Number(e.target.value) / 100)}
        className="wv-range absolute inset-0 h-full"
      />
    </div>
  );
}