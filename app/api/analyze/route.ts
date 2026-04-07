import Anthropic from "@anthropic-ai/sdk";
import { NextRequest } from "next/server";

export const runtime = "nodejs";

const client = new Anthropic();

const SYSTEM_PROMPT = `You are a voice memo analyst. Your job is to process voice memo transcripts and extract structured insights.

You must respond with exactly three XML sections in this order:
1. <summary> — A concise 2-3 sentence summary capturing the core message
2. <key_points> — The most important points as a markdown bullet list (use "• " prefix for each bullet)
3. <action_items> — Concrete next steps or tasks as a markdown bullet list (use "• " prefix for each bullet). If there are no action items, write "• No action items identified."

Be concise, insightful, and practical. Extract real value from what was said.`;

function buildUserPrompt(transcript: string): string {
  return `Please analyze this voice memo transcript and provide the structured output:

<transcript>
${transcript}
</transcript>

Respond with the three XML sections: <summary>, <key_points>, and <action_items>.`;
}

export async function POST(req: NextRequest) {
  try {
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      return new Response(
        JSON.stringify({ error: "Anthropic API key not configured" }),
        { status: 500, headers: { "Content-Type": "application/json" } }
      );
    }

    const { transcript } = await req.json();

    if (!transcript || typeof transcript !== "string") {
      return new Response(
        JSON.stringify({ error: "No transcript provided" }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    // Create a ReadableStream for SSE
    const stream = new ReadableStream({
      async start(controller) {
        const encoder = new TextEncoder();

        function send(data: object) {
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify(data)}\n\n`)
          );
        }

        try {
          const anthropicStream = client.messages.stream({
            model: "claude-opus-4-5",
            max_tokens: 1024,
            system: SYSTEM_PROMPT,
            messages: [
              {
                role: "user",
                content: buildUserPrompt(transcript),
              },
            ],
          });

          for await (const chunk of anthropicStream) {
            if (
              chunk.type === "content_block_delta" &&
              chunk.delta.type === "text_delta"
            ) {
              send({ type: "delta", text: chunk.delta.text });
            }
          }

          send({ type: "done" });
          controller.close();
        } catch (error) {
          console.error("Anthropic streaming error:", error);
          send({ type: "error", message: "AI analysis failed" });
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
        "X-Accel-Buffering": "no",
      },
    });
  } catch (error) {
    console.error("Analyze route error:", error);
    return new Response(
      JSON.stringify({ error: "An unexpected error occurred" }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}
