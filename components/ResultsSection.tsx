"use client";

import { AlignLeft, List, Zap } from "lucide-react";
import { ResultCard } from "./ResultCard";
import type { AnalysisResult } from "@/hooks/useStreamingAnalysis";

interface ResultsSectionProps {
  result: AnalysisResult;
  isStreaming: boolean;
  isDone: boolean;
  error: string | null;
}

export function ResultsSection({
  result,
  isStreaming,
  isDone,
  error,
}: ResultsSectionProps) {
  if (error) {
    return (
      <section className="w-full max-w-3xl mx-auto px-4 animate-fade-up">
        <div className="rounded-2xl bg-red-500/10 border border-red-500/20 px-6 py-5 text-center">
          <p className="text-sm font-medium text-red-400">
            Analysis failed: {error}
          </p>
          <p className="text-xs text-red-400/70 mt-1">
            Please check your Anthropic API key and try again.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="w-full max-w-3xl mx-auto px-4 pb-16">
      {/* Section header */}
      <div className="flex items-center gap-4 mb-6">
        <div className="flex-1 h-px bg-border" />
        <div className="flex items-center gap-2 text-text-muted">
          <Zap className="w-3.5 h-3.5" />
          <span className="text-xs font-medium uppercase tracking-widest">
            AI Analysis
          </span>
          {isStreaming && (
            <span className="flex gap-0.5 ml-1">
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  className="w-1 h-1 rounded-full bg-accent animate-bounce"
                  style={{ animationDelay: `${i * 0.1}s` }}
                />
              ))}
            </span>
          )}
        </div>
        <div className="flex-1 h-px bg-border" />
      </div>

      {/* Cards grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 animate-fade-up">
        <ResultCard
          title="Summary"
          icon={<AlignLeft className="w-4 h-4" />}
          content={result.summary}
          isStreaming={isStreaming}
          accentColor="text-accent"
        />
        <ResultCard
          title="Key Points"
          icon={<List className="w-4 h-4" />}
          content={result.keyPoints}
          isStreaming={isStreaming}
          accentColor="text-blue-400"
        />
        <ResultCard
          title="Action Items"
          icon={<Zap className="w-4 h-4" />}
          content={result.actionItems}
          isStreaming={isStreaming}
          accentColor="text-purple-400"
        />
      </div>

      {isDone && (
        <p className="text-center text-xs text-text-muted mt-6 animate-fade-in">
          Analysis complete — powered by Claude &amp; ElevenLabs
        </p>
      )}
    </section>
  );
}
