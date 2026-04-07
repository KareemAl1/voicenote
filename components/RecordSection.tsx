"use client";

import { Mic, Square, Loader2 } from "lucide-react";
import { WaveformVisualizer } from "./WaveformVisualizer";
import { formatDuration } from "@/lib/utils";
import type { UseAudioRecorderReturn } from "@/hooks/useAudioRecorder";

interface RecordSectionProps {
  recorder: UseAudioRecorderReturn;
  isProcessing: boolean;
  onStop: () => void;
}

export function RecordSection({
  recorder,
  isProcessing,
  onStop,
}: RecordSectionProps) {
  const { state, elapsedSeconds, analyserNode, startRecording, error } =
    recorder;

  const isRecording = state === "recording";
  const isIdle = state === "idle" && !isProcessing;

  const handleClick = () => {
    if (isIdle) {
      startRecording();
    } else if (isRecording) {
      onStop();
    }
  };

  return (
    <section className="flex flex-col items-center justify-center gap-8 py-16 px-4">
      {/* Label */}
      <div className="text-center">
        <h2 className="text-sm font-medium tracking-widest uppercase text-text-muted">
          {isProcessing
            ? "Transcribing"
            : isRecording
            ? "Recording"
            : "Voice Memo"}
        </h2>
      </div>

      {/* Main button + rings */}
      <div className="relative flex items-center justify-center">
        {/* Pulse rings when recording */}
        {isRecording && (
          <>
            <span className="absolute inline-flex h-28 w-28 rounded-full bg-accent opacity-20 animate-ping" />
            <span
              className="absolute inline-flex h-36 w-36 rounded-full bg-accent opacity-10 animate-ping"
              style={{ animationDelay: "0.3s" }}
            />
          </>
        )}

        <button
          onClick={handleClick}
          disabled={isProcessing}
          aria-label={isRecording ? "Stop recording" : "Start recording"}
          className={[
            "relative z-10 flex items-center justify-center",
            "w-24 h-24 rounded-full",
            "transition-all duration-300 ease-out",
            "focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background",
            isProcessing
              ? "bg-surface border border-border cursor-not-allowed"
              : isRecording
              ? "bg-red-500 hover:bg-red-400 shadow-[0_0_40px_rgba(239,68,68,0.4)] scale-105"
              : "bg-accent hover:bg-accent-hover shadow-accent-glow hover:scale-105 active:scale-95",
          ].join(" ")}
        >
          {isProcessing ? (
            <Loader2 className="w-8 h-8 text-text-secondary animate-spin" />
          ) : isRecording ? (
            <Square className="w-8 h-8 text-white fill-white" />
          ) : (
            <Mic className="w-8 h-8 text-white" />
          )}
        </button>
      </div>

      {/* Timer */}
      <div className="h-7 flex items-center justify-center">
        {isRecording && (
          <span className="font-mono text-2xl font-light tabular-nums text-text-primary animate-fade-in">
            {formatDuration(elapsedSeconds)}
          </span>
        )}
        {isProcessing && (
          <span className="text-sm text-text-secondary animate-pulse">
            Sending to ElevenLabs…
          </span>
        )}
        {isIdle && (
          <span className="text-sm text-text-muted">
            Click to start recording
          </span>
        )}
      </div>

      {/* Waveform */}
      <div className="h-16 flex items-center justify-center w-full max-w-xs">
        <WaveformVisualizer analyserNode={analyserNode} isActive={isRecording} />
      </div>

      {/* Error */}
      {error && (
        <div className="animate-fade-in max-w-sm px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-center">
          <p className="text-sm text-red-400">{error}</p>
        </div>
      )}
    </section>
  );
}
