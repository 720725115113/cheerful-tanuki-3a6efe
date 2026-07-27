import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  useCallback,
  type ReactNode,
} from "react";
import type { Song } from "../types";
import { songs as allSongs } from "../data/songs";

interface PlayerState {
  queue: Song[];
  currentIndex: number;
  currentSong: Song | null;
  isPlaying: boolean;
  progress: number; // 0..1
  duration: number; // seconds
  elapsed: number; // seconds
  volume: number; // 0..1
  shuffle: boolean;
  repeat: "off" | "all" | "one";
  upNext: Song[]; // upcoming songs in the queue
  playSong: (song: Song, queue?: Song[]) => void;
  togglePlay: () => void;
  next: () => void;
  prev: () => void;
  seek: (ratio: number) => void;
  seekToSeconds: (seconds: number) => void;
  setVolume: (v: number) => void;
  toggleShuffle: () => void;
  cycleRepeat: () => void;
  playFromQueue: (index: number) => void;
  removeFromUpNext: (index: number) => void;
  addToQueue: (song: Song) => void;
}

const PlayerContext = createContext<PlayerState | null>(null);

export function PlayerProvider({ children }: { children: ReactNode }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [queue, setQueue] = useState<Song[]>(allSongs);
  const [currentIndex, setCurrentIndex] = useState<number>(-1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [volume, setVolumeState] = useState(0.8);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState<"off" | "all" | "one">("off");
  const [shuffleQueue, setShuffleQueue] = useState<number[]>([]);
  const shuffleIndexRef = useRef(0);

  const currentSong = currentIndex >= 0 ? queue[currentIndex] ?? null : null;

  // Generate a shuffled order of indices
  const generateShuffleQueue = useCallback((length: number, startIndex: number) => {
    const indices = Array.from({ length }, (_, i) => i);
    // Remove the start index
    const filtered = indices.filter((i) => i !== startIndex);
    // Fisher-Yates shuffle
    for (let i = filtered.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [filtered[i], filtered[j]] = [filtered[j], filtered[i]];
    }
    return [startIndex, ...filtered];
  }, []);

  // Ensure a single <audio> element exists
  useEffect(() => {
    if (!audioRef.current) {
      const a = new Audio();
      a.preload = "metadata";
      audioRef.current = a;
      a.addEventListener("timeupdate", () => {
        if (a.duration) {
          setElapsed(a.currentTime);
          setProgress(a.currentTime / a.duration);
        }
      });
      a.addEventListener("loadedmetadata", () => {
        setDuration(a.duration || 0);
      });
      a.addEventListener("ended", () => {
        handleEnded();
      });
      a.addEventListener("play", () => setIsPlaying(true));
      a.addEventListener("pause", () => setIsPlaying(false));
    }
  }, []);

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume;
  }, [volume]);

  // Load song when currentSong changes
  useEffect(() => {
    const a = audioRef.current;
    if (!a || !currentSong) return;
    if (a.src !== currentSong.audioUrl) {
      a.src = currentSong.audioUrl;
    }
    a.play().catch(() => {
      // Autoplay may be blocked until the user interacts.
      setIsPlaying(false);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentSong?.id]);

  const goNext = useCallback(
    (fromEnded = false) => {
      if (queue.length === 0) return;
      let nextIndex: number;
      if (shuffle) {
        if (shuffleQueue.length > 0) {
          shuffleIndexRef.current += 1;
          if (shuffleIndexRef.current >= shuffleQueue.length) {
            if (repeat === "all" || fromEnded) {
              // Regenerate shuffle queue
              const newSQ = generateShuffleQueue(queue.length, currentIndex);
              setShuffleQueue(newSQ);
              shuffleIndexRef.current = 0;
              nextIndex = newSQ[0];
            } else {
              setIsPlaying(false);
              return;
            }
          } else {
            nextIndex = shuffleQueue[shuffleIndexRef.current];
          }
        } else {
          // Initialize shuffle queue
          const newSQ = generateShuffleQueue(queue.length, currentIndex);
          setShuffleQueue(newSQ);
          shuffleIndexRef.current = 0;
          nextIndex = newSQ[0];
        }
      } else {
        nextIndex = currentIndex + 1;
        if (nextIndex >= queue.length) {
          if (repeat === "all" || fromEnded) {
            nextIndex = 0;
          } else {
            setIsPlaying(false);
            return;
          }
        }
      }
      setCurrentIndex(nextIndex);
    },
    [queue, currentIndex, shuffle, shuffleQueue, repeat, generateShuffleQueue]
  );

  const handleEnded = useCallback(() => {
    if (repeat === "one") {
      const a = audioRef.current;
      if (a) {
        a.currentTime = 0;
        a.play();
      }
      return;
    }
    goNext(true);
  }, [repeat, goNext]);

  const playSong = (song: Song, newQueue?: Song[]) => {
    const q = newQueue ?? queue;
    if (newQueue) {
      setQueue(newQueue);
      // Reset shuffle queue when a new queue is set
      const idx = newQueue.findIndex((s) => s.id === song.id);
      if (idx !== -1) {
        const newSQ = generateShuffleQueue(newQueue.length, idx);
        setShuffleQueue(newSQ);
        shuffleIndexRef.current = 0;
      }
    }
    const idx = q.findIndex((s) => s.id === song.id);
    if (idx === -1) {
      const merged = [song, ...q.filter((s) => s.id !== song.id)];
      setQueue(merged);
      setCurrentIndex(0);
      const newSQ = generateShuffleQueue(merged.length, 0);
      setShuffleQueue(newSQ);
      shuffleIndexRef.current = 0;
    } else {
      setCurrentIndex(idx);
      if (shuffle) {
        const newSQ = generateShuffleQueue(q.length, idx);
        setShuffleQueue(newSQ);
        shuffleIndexRef.current = 0;
      }
    }
  };

  const togglePlay = () => {
    const a = audioRef.current;
    if (!a || !currentSong) {
      // If nothing is playing, start with the first song in the queue
      if (queue.length > 0 && currentIndex === -1) {
        setCurrentIndex(0);
      }
      return;
    }
    if (a.paused) a.play();
    else a.pause();
  };

  const next = useCallback(() => goNext(false), [goNext]);
  const prev = () => {
    const a = audioRef.current;
    if (a && a.currentTime > 3) {
      a.currentTime = 0;
      return;
    }
    if (queue.length === 0) return;
    let prevIndex = currentIndex - 1;
    if (prevIndex < 0) prevIndex = queue.length - 1;
    setCurrentIndex(prevIndex);
  };

  const seek = (ratio: number) => {
    const a = audioRef.current;
    if (!a || !a.duration) return;
    a.currentTime = Math.max(0, Math.min(1, ratio)) * a.duration;
  };

  const seekToSeconds = (seconds: number) => {
    const a = audioRef.current;
    if (!a || !a.duration) return;
    a.currentTime = Math.max(0, Math.min(a.duration, seconds));
  };

  const setVolume = (v: number) => {
    setVolumeState(Math.max(0, Math.min(1, v)));
  };

  const toggleShuffle = () => {
    setShuffle((s) => {
      if (!s) {
        // Enable shuffle - generate queue
        const newSQ = generateShuffleQueue(queue.length, currentIndex);
        setShuffleQueue(newSQ);
        shuffleIndexRef.current = 0;
      }
      return !s;
    });
  };

  const cycleRepeat = () =>
    setRepeat((r) => (r === "off" ? "all" : r === "all" ? "one" : "off"));

  const playFromQueue = (index: number) => {
    setCurrentIndex(index);
    if (shuffle) {
      const newSQ = generateShuffleQueue(queue.length, index);
      setShuffleQueue(newSQ);
      shuffleIndexRef.current = 0;
    }
  };

  const removeFromUpNext = (index: number) => {
    // Remove from queue
    if (index <= currentIndex) {
      // If removing before or at current, adjust currentIndex
      setCurrentIndex((prev) => (prev > index ? prev - 1 : prev));
    }
    setQueue((prev) => prev.filter((_, i) => i !== index));
  };

  const addToQueue = (song: Song) => {
    setQueue((prev) => [...prev, song]);
  };

  // Compute up next songs (songs after current index)
  const upNext = queue.slice(currentIndex + 1);

  return (
    <PlayerContext.Provider
      value={{
        queue,
        currentIndex,
        currentSong,
        isPlaying,
        progress,
        duration,
        elapsed,
        volume,
        shuffle,
        repeat,
        upNext,
        playSong,
        togglePlay,
        next,
        prev,
        seek,
        seekToSeconds,
        setVolume,
        toggleShuffle,
        cycleRepeat,
        playFromQueue,
        removeFromUpNext,
        addToQueue,
      }}
    >
      {children}
    </PlayerContext.Provider>
  );
}

export function usePlayer() {
  const ctx = useContext(PlayerContext);
  if (!ctx) throw new Error("usePlayer must be used inside PlayerProvider");
  return ctx;
}

export function formatTime(sec: number) {
  if (!isFinite(sec) || sec < 0) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}