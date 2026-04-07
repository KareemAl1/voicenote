"use client";

import { useCallback, useEffect, useState } from "react";
import { useAudioRecorder } from "@/hooks/useAudioRecorder";
import { useStreamingAnalysis } from "@/hooks/useStreamingAnalysis";
import { RecordSection } from "@/components/RecordSection";
import { TranscriptSection } from "@/components/TranscriptSection";
import { ResultsSection } from "@/components/ResultsSection";

type AppState =
  | "idle"
  | "recording"
  | "processing"
  | "streaming"
  | "done"
  | "error"
  | "empty";

export default function HomePage() {
  const [appState, setAppState] = useState<AppState>("idle");
  const [transcript, setTranscript] = useState<string>("");
  const [transcriptError, setTranscriptError] = useState<string | null>(null);

  const recorder = useAudioRecorder();
  const analysis = useStreamingAnalysis();

  // Sync recorder state → app state
  useEffect(() => {
    if (recorder.state === "recording") {
      setAppState("recording");
    } else if (recorder.state === "idle" && appState === "recording") {
      // This shouldn't happen directly; stopRecording drives the flow
    }
  }, [recorder.state, appState]);

  // Handle stop: upload audio and transcribe
  const handleStop = useCallback(async () => {
    recorder.stopRecording();
    setAppState("processing");
    setTranscriptError(null);
  }, [recorder]);

  // When audioBlob becomes available after stopping, transcribe it
  useEffect(() => {
    if (!recorder.audioBlob || appState !== "processing") return;

    const transcribe = async () => {
      try {
        const formData = new FormData();
        formData.append("audio", recorder.audioBlob!, "recording.webm");

        const res = await fetch("/api/transcribe", {
          method: "POST",
          body: formData,
        });

        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          throw new Error(data.error ?? "Transcription failed");
        }

        const data = await res.json();
        const text: string = data.transcript ?? "";

        if (!text.trim()) {
          setAppState("empty");
          setTranscript("");
          return;
        }

        setTranscript(text);
        setAppState("streaming");

        // Kick off AI analysis
        analysis.analyze(text);
      } catch (err) {
        const message = err instanceof Error ? err.message : "Transcription failed";
        setTranscriptError(message);
        setAppState("error");
      }
    };

    transcribe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [recorder.audioBlob]);

  // Track when streaming finishes
  useEffect(() => {
    if (analysis.isDone && appState === "streaming") {
      setAppState("done");
    }
  }, [analysis.isDone, appState]);

  const handleReset = useCallback(() => {
    recorder.reset();
    analysis.reset();
    setTranscript("");
    setTranscriptError(null);
    setAppState("idle");
  }, [recorder, analysis]);

  const showTranscript =
    transcript &&
    (appState === "streaming" || appState === "done" || appState === "empty");

  const showResults =
    appState === "streaming" || appState === "done" || analysis.error;

  const isProcessing = appState === "processing";

  return (
    <div className="relative min-h-screen flex flex-col">
      {/* Subtle radial gradient background */}
      <div
        className="pointer-events-none fixed inset-0 z-0"
        aria-hidden="true"
        style={{
          background:
            "radial-gradient(ellipse 80% 50% at 50% -10%, rgba(249,115,22,0.07) 0%, transparent 70%)",
        }}
      />

      {/* Top nav */}
      <header className="relative z-10 flex items-center justify-between px-6 py-5 border-b border-border/50">
        <div className="flex items-center gap-2.5">
          {/* Logo mark */}
          <div className="w-7 h-7 rounded-lg bg-accent flex items-center justify-center shadow-accent-glow">
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <rect x="6" y="1" width="4" height="9" rx="2" fill="white" />
              <path
                d="M3 8c0 2.761 2.239 5 5 5s5-2.239 5-5"
                stroke="white"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
              <line
                x1="8"
                y1="13"
                x2="8"
                y2="15"
                stroke="white"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <span className="text-sm font-semibold tracking-tight text-text-primary">
            VoiceNote
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden sm:inline-flex items-center gap-1.5 text-xs text-text-muted px-2.5 py-1 rounded-full border border-border/50">
            <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
            Powered by ElevenLabs &amp; Claude
          </span>
        </div>
      </header>

      {/* Main content */}
      <main className="relative z-10 flex-1 flex flex-col items-center w-full">
        {/* Hero heading */}
        {appState === "idle" && (
          <div className="text-center pt-12 pb-4 px-4 animate-fade-up">
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-text-primary leading-tight">
              Speak your thoughts.
              <br />
              <span className="text-accent">Get instant insights.</span>
            </h1>
            <p className="mt-3 text-sm sm:text-base text-text-secondary max-w-md mx-auto leading-relaxed">
              Record a voice memo and receive an AI-powered summary, key points,
              and action items — streamed in real time.
            </p>
          </div>
        )}

        {/* Record section */}
        <RecordSection
          recorder={recorder}
          isProcessing={isProcessing}
          onStop={handleStop}
        />

        {/* Error state */}
        {appState === "error" && transcriptError && (
          <div className="w-full max-w-lg mx-auto px-4 mb-8 animate-fade-up">
            <div className="rounded-2xl bg-red-500/10 border border-red-500/20 px-6 py-5 text-center">
              <p className="text-sm font-medium text-red-400">
                {transcriptError}
              </p>
              <button
                onClick={handleReset}
                className="mt-3 text-xs text-red-400/70 hover:text-red-400 underline underline-offset-2 transition-colors"
              >
                Try again
              </button>
            </div>
          </div>
        )}

        {/* Empty transcript state */}
        {appState === "empty" && (
          <div className="w-full max-w-lg mx-auto px-4 mb-8 animate-fade-up">
            <div className="rounded-2xl bg-surface border border-border px-6 py-8 text-center">
              <p className="text-text-secondary text-sm">
                No speech detected in the recording.
              </p>
              <p className="text-text-muted text-xs mt-1">
                Make sure your microphone is working and speak clearly.
              </p>
              <button
                onClick={handleReset}
                className="mt-4 text-sm text-accent hover:text-accent-hover transition-colors"
              >
                Try again
              </button>
            </div>
          </div>
        )}

        {/* Transcript */}
        {showTranscript && (
          <div className="w-full">
            <TranscriptSection transcript={transcript} onReset={handleReset} />
          </div>
        )}

        {/* Spacer before results */}
        {showResults && <div className="h-8" />}

        {/* Results */}
        {showResults && (
          <div className="w-full">
            <ResultsSection
              result={analysis.result}
              isStreaming={analysis.isStreaming}
              isDone={analysis.isDone}
              error={analysis.error}
            />
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-border/50 px-6 py-4 text-center">
        <p className="text-xs text-text-muted">
          VoiceNote — Built as a portfolio project to demonstrate real-time AI
          integration using the ElevenLabs and Anthropic APIs
        </p>
      </footer>
    </div>
  );
}
