"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { cn } from "@/lib/utils";

interface ResultCardProps {
  title: string;
  icon: React.ReactNode;
  content: string;
  isStreaming: boolean;
  accentColor?: string;
}

export function ResultCard({
  title,
  icon,
  content,
  isStreaming,
  accentColor = "text-accent",
}: ResultCardProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!content) return;
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard not available
    }
  };

  const hasContent = content.trim().length > 0;

  return (
    <div
      className={cn(
        "relative flex flex-col rounded-2xl bg-card border border-border shadow-card",
        "transition-all duration-300",
        hasContent && "shadow-card-hover"
      )}
    >
      {/* Top gradient line */}
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/5 to-transparent rounded-t-2xl" />

      {/* Header */}
      <div className="flex items-center justify-between px-5 pt-5 pb-4 border-b border-border/50">
        <div className="flex items-center gap-2.5">
          <span className={cn("w-4 h-4", accentColor)}>{icon}</span>
          <h3 className="text-sm font-semibold text-text-primary">{title}</h3>
        </div>

        <button
          onClick={handleCopy}
          disabled={!hasContent}
          aria-label="Copy to clipboard"
          className={cn(
            "flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium",
            "transition-all duration-200",
            hasContent
              ? "text-text-muted hover:text-text-primary hover:bg-white/5 cursor-pointer"
              : "text-text-muted/30 cursor-not-allowed"
          )}
        >
          {copied ? (
            <>
              <Check className="w-3 h-3 text-green-400" />
              <span className="text-green-400">Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-3 h-3" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 px-5 py-4 min-h-[120px]">
        {!hasContent && !isStreaming ? (
          <div className="flex items-center justify-center h-full min-h-[80px]">
            <div className="flex gap-1.5">
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  className="w-1.5 h-1.5 rounded-full bg-text-muted/40 animate-bounce"
                  style={{ animationDelay: `${i * 0.15}s` }}
                />
              ))}
            </div>
          </div>
        ) : (
          <div className="text-sm text-text-secondary leading-relaxed whitespace-pre-wrap">
            {content}
            {isStreaming && hasContent && (
              <span className="inline-block w-0.5 h-4 bg-accent ml-0.5 align-middle animate-[typewriter-cursor_0.8s_step-end_infinite]" />
            )}
          </div>
        )}
      </div>
    </div>
  );
}
