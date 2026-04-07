"use client";

import { FileText, RotateCcw } from "lucide-react";

interface TranscriptSectionProps {
  transcript: string;
  onReset: () => void;
}

export function TranscriptSection({ transcript, onReset }: TranscriptSectionProps) {
  return (
    <section className="w-full max-w-3xl mx-auto px-4 animate-fade-up">
      {/* Divider */}
      <div className="flex items-center gap-4 mb-6">
        <div className="flex-1 h-px bg-border" />
        <div className="flex items-center gap-2 text-text-muted">
          <FileText className="w-3.5 h-3.5" />
          <span className="text-xs font-medium uppercase tracking-widest">
            Transcript
          </span>
        </div>
        <div className="flex-1 h-px bg-border" />
      </div>

      {/* Transcript card */}
      <div className="relative rounded-2xl bg-card border border-border shadow-card p-6">
        {/* Subtle gradient overlay at top */}
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/5 to-transparent rounded-t-2xl" />

        <p className="text-text-secondary leading-relaxed text-sm sm:text-base whitespace-pre-wrap">
          {transcript}
        </p>
      </div>

      {/* New recording button */}
      <div className="flex justify-center mt-6">
        <button
          onClick={onReset}
          className="flex items-center gap-2 px-4 py-2 rounded-full text-sm text-text-muted hover:text-text-primary border border-border hover:border-white/10 transition-all duration-200 hover:bg-white/5"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          New recording
        </button>
      </div>
    </section>
  );
}
