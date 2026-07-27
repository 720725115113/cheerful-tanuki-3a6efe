import { useRef, useState } from "react";
import { usePlayer, formatTime } from "../context/PlayerContext";

export default function NowPlaying({ onClose }: { onClose: () => void }) {
  const p = usePlayer();
  const song = p.currentSong;
  const [showQueue, setShowQueue] = useState(false);
  const progressRef = useRef<HTMLDivElement>(null);

  if (!song) {
    return (
      <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-xl grid place-items-center text-white/60">
        <div className="text-center">
          <p className="mb-4">No song is playing.</p>
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-full bg-white/10 hover:bg-white/20"
          >
            Close
          </button>
        </div>
      </div>
    );
  }

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!progressRef.current) return;
    const rect = progressRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const ratio = Math.max(0, Math.min(1, x / rect.width));
    p.seek(ratio);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden flex flex-col"
      style={{
        background: `radial-gradient(1200px 800px at 30% 10%, ${song.color ?? "#8b5cf6"
          }55 0%, #07070b 60%)`,
      }}
    >
      {/* Background overlay */}
      <div className="absolute inset-0 bg-black/50 backdrop-blur-2xl" />

      {/* Content */}
      <div className="relative z-10 flex flex-col h-full">
        {/* Top bar */}
        <div className="flex items-center justify-between px-4 md:px-6 py-4 shrink-0">
          <button
            onClick={onClose}
            className="h-10 w-10 rounded-full bg-white/10 hover:bg-white/20 grid place-items-center"
            aria-label="Close"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>
          <div className="text-xs uppercase tracking-widest text-white/70 font-medium">
            Now playing
          </div>
          <button
            onClick={() => setShowQueue(!showQueue)}
            className={`h-10 w-10 rounded-full grid place-items-center transition-colors ${showQueue ? "bg-white/20 text-white" : "bg-white/10 hover:bg-white/20 text-white/80"
              }`}
            aria-label="Queue"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
              <path d="M4 6h16M4 12h16M4 18h10" />
            </svg>
          </button>
        </div>

        {/* Main content area - flexible to fill space */}
        <div className="flex-1 flex flex-col md:flex-row items-center justify-center px-4 md:px-10 gap-6 md:gap-10 overflow-hidden">
          {/* Album art */}
          <div className={`transition-all duration-300 ${showQueue ? "w-32 h-32 md:w-40 md:h-40" : "w-64 h-64 md:w-80 md:h-80"} shrink-0`}>
            <div className={`relative rounded-2xl overflow-hidden shadow-2xl transition-all duration-300 ${showQueue ? "w-32 h-32 md:w-40 md:h-40" : "w-64 h-64 md:w-80 md:h-80"}`}>
              <img
                src={song.coverUrl}
                alt={song.title}
                className={`h-full w-full object-cover ${p.isPlaying ? "vinyl-spin" : ""}`}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent" />
            </div>
          </div>

          {/* Song info + controls */}
          <div className={`flex flex-col items-center md:items-start w-full max-w-md transition-all duration-300 ${showQueue ? "md:w-1/2" : ""}`}>
            <div className="text-center md:text-left w-full">
              <h2 className="text-2xl md:text-3xl font-black tracking-tight text-white truncate max-w-full">
                {song.title}
              </h2>
              <p className="text-white/70 mt-1 text-base">{song.artist}</p>
              {song.album && (
                <p className="text-xs text-white/50 mt-1">{song.album}</p>
              )}
            </div>

            {/* Progress bar - clickable and draggable */}
            <div className="w-full mt-6">
              <div
                ref={progressRef}
                className="relative h-1.5 bg-white/15 rounded-full overflow-hidden cursor-pointer group"
                onClick={handleProgressClick}
              >
                <div
                  className="absolute inset-y-0 left-0 bg-white group-hover:bg-emerald-400 rounded-full transition-colors"
                  style={{ width: `${p.progress * 100}%` }}
                />
                <div
                  className="absolute top-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full bg-white shadow-md opacity-0 group-hover:opacity-100 transition-opacity"
                  style={{ left: `calc(${p.progress * 100}% - 7px)` }}
                />
                {/* Invisible wider hit area */}
                <div className="absolute inset-0 -top-2 -bottom-2" />
              </div>
              <div className="flex justify-between text-[11px] text-white/60 tabular-nums mt-2">
                <span>{formatTime(p.elapsed)}</span>
                <span>{formatTime(p.duration)}</span>
              </div>
            </div>

            {/* Seek shortcuts */}
            <div className="flex items-center gap-3 mt-2 w-full justify-center md:justify-start">
              <button
                onClick={() => p.seekToSeconds(Math.max(0, p.elapsed - 10))}
                className="text-xs text-white/50 hover:text-white/80 flex items-center gap-1 px-2 py-1 rounded-full bg-white/5 hover:bg-white/10 transition-colors"
              >
                <svg viewBox="0 0 24 24" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 2a10 10 0 0 0-7.07 2.93" strokeLinecap="round" />
                  <path d="M2 2v4h4" strokeLinecap="round" />
                  <path d="M2 12a10 10 0 1 0 10-10" strokeLinecap="round" />
                </svg>
                -10s
              </button>
              <button
                onClick={() => p.seekToSeconds(Math.min(p.duration, p.elapsed + 30))}
                className="text-xs text-white/50 hover:text-white/80 flex items-center gap-1 px-2 py-1 rounded-full bg-white/5 hover:bg-white/10 transition-colors"
              >
                +30s
                <svg viewBox="0 0 24 24" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 2a10 10 0 0 1 7.07 2.93" strokeLinecap="round" />
                  <path d="M22 2v4h-4" strokeLinecap="round" />
                  <path d="M22 12a10 10 0 1 1-10-10" strokeLinecap="round" />
                </svg>
              </button>
            </div>

            {/* Controls */}
            <div className="flex items-center justify-center md:justify-start gap-4 md:gap-6 mt-4 w-full">
              <button
                onClick={p.toggleShuffle}
                className={`h-10 w-10 grid place-items-center rounded-full transition-colors ${p.shuffle ? "text-emerald-400" : "text-white/70 hover:text-white"
                  }`}
                aria-label="Shuffle"
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M17 3l4 4-4 4M3 17l4 4 4-4M3 7h3l3 3 3-3 3-3h3M3 17h3l3-3 3 3 3 3h3" />
                </svg>
              </button>
              <button
                onClick={p.prev}
                className="h-12 w-12 grid place-items-center rounded-full text-white hover:bg-white/10 transition-colors"
                aria-label="Previous"
              >
                <svg viewBox="0 0 24 24" className="h-6 w-6" fill="currentColor">
                  <path d="M6 6h2v12H6zM20 6v12L9 12z" />
                </svg>
              </button>
              <button
                onClick={p.togglePlay}
                className="h-16 w-16 rounded-full bg-white text-black grid place-items-center hover:scale-105 transition-transform shadow-2xl"
                aria-label="Play/Pause"
              >
                {p.isPlaying ? (
                  <svg viewBox="0 0 24 24" className="h-7 w-7" fill="currentColor">
                    <path d="M6 5h4v14H6zM14 5h4v14h-4z" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" className="h-7 w-7 translate-x-[2px]" fill="currentColor">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                )}
              </button>
              <button
                onClick={p.next}
                className="h-12 w-12 grid place-items-center rounded-full text-white hover:bg-white/10 transition-colors"
                aria-label="Next"
              >
                <svg viewBox="0 0 24 24" className="h-6 w-6" fill="currentColor">
                  <path d="M16 6h2v12h-2zM4 6v12l11-6z" />
                </svg>
              </button>
              <button
                onClick={p.cycleRepeat}
                className={`h-10 w-10 grid place-items-center rounded-full transition-colors ${p.repeat !== "off" ? "text-emerald-400" : "text-white/70 hover:text-white"
                  }`}
                aria-label="Repeat"
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M17 2l4 4-4 4M3 11V9a4 4 0 0 1 4-4h14M7 22l-4-4 4-4M21 13v2a4 4 0 0 1-4 4H3" />
                </svg>
              </button>
            </div>

            {/* Volume */}
            <div className="flex items-center gap-3 mt-6 w-full max-w-xs">
              <svg viewBox="0 0 24 24" className="h-4 w-4 text-white/60 shrink-0" fill="currentColor">
                <path d="M4 10v4h4l5 5V5L8 10H4Zm12.5 2a5 5 0 0 0-2.5-4.33v8.66A5 5 0 0 0 16.5 12Z" />
              </svg>
              <div className="relative flex-1 h-1 group">
                <div className="absolute inset-0 bg-white/15 rounded-full" />
                <div
                  className="absolute inset-y-0 left-0 bg-white/80 group-hover:bg-white rounded-full"
                  style={{ width: `${p.volume * 100}%` }}
                />
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(p.volume * 100)}
                  onChange={(e) => p.setVolume(Number(e.target.value) / 100)}
                  className="wv-range absolute inset-0 h-full"
                />
              </div>
              <svg viewBox="0 0 24 24" className="h-5 w-5 text-white/60 shrink-0" fill="currentColor">
                <path d="M4 10v4h4l5 5V5L8 10H4Zm12.5 2a5 5 0 0 0-2.5-4.33v8.66A5 5 0 0 0 16.5 12Zm0-7v2.06a8 8 0 0 1 0 13.88V21a10 10 0 0 0 0-18Z" />
              </svg>
            </div>
          </div>

          {/* Queue panel (up next) */}
          {showQueue && (
            <div className="w-full md:w-80 shrink-0 md:h-full overflow-y-auto md:ml-4">
              <div className="bg-white/5 backdrop-blur-xl rounded-xl p-4 max-h-80 md:max-h-full">
                <h3 className="text-sm font-semibold text-white/80 mb-3 flex items-center gap-2">
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M4 6h16M4 12h16M4 18h10" strokeLinecap="round" />
                  </svg>
                  Up Next
                </h3>
                {p.upNext.length === 0 ? (
                  <p className="text-xs text-white/40">No more songs in queue</p>
                ) : (
                  <div className="space-y-1">
                    {p.upNext.map((s, i) => {
                      const absoluteIndex = p.currentIndex + 1 + i;
                      return (
                        <div
                          key={`${s.id}-${absoluteIndex}`}
                          className="flex items-center gap-3 px-2 py-2 rounded-lg hover:bg-white/10 transition-colors group cursor-pointer"
                          onClick={() => p.playFromQueue(absoluteIndex)}
                        >
                          <img src={s.coverUrl} alt="" className="h-10 w-10 rounded object-cover shrink-0" />
                          <div className="min-w-0 flex-1">
                            <div className="text-sm font-medium text-white truncate">{s.title}</div>
                            <div className="text-xs text-white/60 truncate">{s.artist}</div>
                          </div>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              p.removeFromUpNext(absoluteIndex);
                            }}
                            className="h-7 w-7 rounded-full grid place-items-center text-white/40 hover:text-white/80 hover:bg-white/10 opacity-0 group-hover:opacity-100 transition-all"
                            aria-label="Remove"
                          >
                            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                              <path d="M18 6L6 18M6 6l12 12" />
                            </svg>
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Bottom padding */}
        <div className="h-4 shrink-0" />
      </div>
    </div>
  );
}