"use client";

import { useCallback, useRef, useState } from "react";

export interface AnalysisResult {
  summary: string;
  keyPoints: string;
  actionItems: string;
}

export interface UseStreamingAnalysisReturn {
  result: AnalysisResult;
  isStreaming: boolean;
  isDone: boolean;
  error: string | null;
  analyze: (transcript: string) => Promise<void>;
  reset: () => void;
}

const EMPTY_RESULT: AnalysisResult = {
  summary: "",
  keyPoints: "",
  actionItems: "",
};

/**
 * Parses accumulated XML text from Anthropic and extracts content
 * for summary, key_points, and action_items tags.
 */
function parseXmlChunks(raw: string): AnalysisResult {
  const extract = (tag: string): string => {
    const open = `<${tag}>`;
    const close = `</${tag}>`;
    const start = raw.indexOf(open);
    if (start === -1) return "";
    const contentStart = start + open.length;
    const end = raw.indexOf(close, contentStart);
    // If closing tag not yet present, return everything after opening tag
    return end === -1
      ? raw.slice(contentStart).trim()
      : raw.slice(contentStart, end).trim();
  };

  return {
    summary: extract("summary"),
    keyPoints: extract("key_points"),
    actionItems: extract("action_items"),
  };
}

export function useStreamingAnalysis(): UseStreamingAnalysisReturn {
  const [result, setResult] = useState<AnalysisResult>(EMPTY_RESULT);
  const [isStreaming, setIsStreaming] = useState(false);
  const [isDone, setIsDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const accumulatedRef = useRef<string>("");
  const abortRef = useRef<AbortController | null>(null);

  const analyze = useCallback(async (transcript: string) => {
    // Cancel any in-flight request
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setResult(EMPTY_RESULT);
    setIsStreaming(true);
    setIsDone(false);
    setError(null);
    accumulatedRef.current = "";

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transcript }),
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error(`Analysis request failed: ${response.statusText}`);
      }

      if (!response.body) {
        throw new Error("No response body");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";

        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          const jsonStr = line.slice(6).trim();
          if (!jsonStr) continue;

          try {
            const event = JSON.parse(jsonStr) as
              | { type: "delta"; text: string }
              | { type: "done" }
              | { type: "error"; message: string };

            if (event.type === "delta") {
              accumulatedRef.current += event.text;
              setResult(parseXmlChunks(accumulatedRef.current));
            } else if (event.type === "done") {
              setIsDone(true);
              setIsStreaming(false);
            } else if (event.type === "error") {
              throw new Error(event.message);
            }
          } catch (parseError) {
            // Skip malformed SSE lines
          }
        }
      }
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") return;
      const message =
        err instanceof Error ? err.message : "AI analysis failed";
      setError(message);
    } finally {
      setIsStreaming(false);
    }
  }, []);

  const reset = useCallback(() => {
    abortRef.current?.abort();
    setResult(EMPTY_RESULT);
    setIsStreaming(false);
    setIsDone(false);
    setError(null);
    accumulatedRef.current = "";
  }, []);

  return { result, isStreaming, isDone, error, analyze, reset };
}
