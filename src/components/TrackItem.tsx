"use client";

import { useState, useRef } from "react";
import type { Track } from "@/types";

function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export default function TrackItem({ track }: { track: Track }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [audioDuration, setAudioDuration] = useState(0);
  const audioRef = useRef<HTMLAudioElement>(null);

  const togglePlay = () => {
    if (!track.previewUrl) {
      window.open(track.externalUrl, "_blank");
      return;
    }
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) audio.pause();
    else audio.play();
    setIsPlaying(!isPlaying);
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) setCurrentTime(audioRef.current.currentTime);
  };

  const handleLoadedMetadata = () => {
    if (audioRef.current) {
      setAudioDuration(audioRef.current.duration);
    }
  };

  const handleEnded = () => {
    setIsPlaying(false);
    setCurrentTime(0);
  };

  // Use actual audio duration (for previews ~30s) when available,
  // otherwise fall back to full track duration
  const displayDuration = audioDuration > 0 ? audioDuration : track.duration;
  const progress = displayDuration > 0 ? (currentTime / displayDuration) * 100 : 0;

  return (
    <div className="flex flex-col md:flex-row md:items-center">

      {/* ─── Track row ─── */}
      <div className="flex items-center gap-3 md:gap-[15px] lg:w-[725px] md:shrink-0 border-t border-b border-black/10 py-3 md:py-[15px] md:h-[97px]">
        {/* Cover */}
        <div className="w-[50px] h-[50px] md:w-[67px] md:h-[67px] rounded-[5px] overflow-hidden shrink-0 bg-black/5">
          {track.albumCover ? (
            <img
              src={track.albumCover}
              alt={`${track.title} - ${track.artist}`}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-black/10" />
          )}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <p style={{ fontFamily: "var(--font-impact-reversed)" }} className="text-[14px] md:text-[16px] leading-tight truncate">
            {track.title}
          </p>
          <p style={{ fontFamily: "var(--font-impact-reversed)" }} className="text-[10px] text-black/60 mt-1 md:mt-[7px]">
            {track.artist}
          </p>

          {/* Progress row */}
          <div className="mt-2 md:mt-[8px] flex items-center gap-2 md:gap-[10px]">
            <div className="flex-1 h-[8px] md:h-[11px] bg-black/10 relative">
              <div
                className="absolute left-0 top-0 h-full bg-black/30 transition-all"
                style={{ width: `${Math.min(progress, 100)}%` }}
              />
            </div>

            <span style={{ fontFamily: "var(--font-impact-reversed)" }} className="text-[10px] whitespace-nowrap">
              <span className="text-black/50">{formatTime(currentTime)}</span>
              {` / ${formatTime(track.duration)}`}
            </span>

            {/* Play ▶ Pause ❚❚ */}
            <button
              onClick={togglePlay}
              className="flex items-center gap-[4px] hover:opacity-70 transition-opacity shrink-0"
              aria-label={isPlaying ? "Pause" : "Play"}
            >
              {isPlaying ? (
                <>
                  <div className="w-[3px] md:w-[4px] h-[16px] md:h-[20px] bg-black rounded-[1px]" />
                  <div className="w-[3px] md:w-[4px] h-[16px] md:h-[20px] bg-black rounded-[1px]" />
                </>
              ) : (
                <svg width="20" height="20" viewBox="0 0 25 25" fill="black" className="rotate-90 md:w-[25px] md:h-[25px]">
                  <polygon points="12.5,4 21,19 4,19" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* ─── Added by: outside track row ─── */}
      <p style={{ fontFamily: "var(--font-impact-reversed)" }} className="text-[10px] text-black/60 md:text-black mt-1 md:mt-0 md:ml-[20px] shrink-0 pl-[62px] md:pl-0">
        Added by {track.addedBy}
      </p>

      {track.previewUrl && (
        <audio
          ref={audioRef}
          src={track.previewUrl}
          onTimeUpdate={handleTimeUpdate}
          onLoadedMetadata={handleLoadedMetadata}
          onEnded={handleEnded}
          preload="none"
        />
      )}
    </div>
  );
}
