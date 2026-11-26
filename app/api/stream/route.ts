import { authenticate } from "@/app/auth/user/actions";
import { NextRequest } from "next/server";
import axios, { AxiosError } from "axios";

export async function POST(req: NextRequest) {
    await authenticate();

    const { query, chat_id, top_k = 3 } = await req.json();
    const backendUrl = process.env.BACKEND_URL;

    if (!backendUrl) {
        return new Response("BACKEND_URL is not configured", { status: 500 });
    }
    let upstreamStream: ReadableStream<Uint8Array>;
    try {
        const upstream = await axios.post<ReadableStream<Uint8Array>>(
            `${backendUrl}/api/query`,
            { query, chat_id, top_k },
            {
                headers: {
                    "Content-Type": "application/json",
                    "Accept": "text/event-stream",
                    "Cache-Control": "no-store",
                },
                responseType: "stream",
                adapter: "fetch", // Returns a Web ReadableStream instead of a Node stream
            }
        );

        upstreamStream = upstream.data;
    } catch (err) {
        const axiosErr = err as AxiosError;
        const status = axiosErr.response?.status || 502;
        const errText = axiosErr.message || "Upstream stream failed";
        return new Response(errText, { status });
    }

    const encoder = new TextEncoder();
    const decoder = new TextDecoder();

    const stream = new ReadableStream({
        async start(controller) {
            const reader = upstreamStream.getReader();
            let buffer = "";

            try {
                while (true) {
                    const { done, value } = await reader.read();
                    if (done) break;

                    buffer += decoder.decode(value, { stream: true });
                    const lines = buffer.split("\n");
                    buffer = lines.pop() ?? "";

                    for (const line of lines) {
                        const trimmed = line.trim();
                        if (!trimmed.startsWith("data:")) continue;

                        const payload = trimmed.slice(5).trim();
                        if (!payload || payload === "[DONE]") continue;

                        try {
                            const parsed = JSON.parse(payload);
                            // Supports Vercel AI SDK UI message events ({ type: "text-delta", delta })
                            // and generic { delta } / { token } / { content } payloads
                            const delta =
                                parsed.type === "text-delta"
                                    ? parsed.delta
                                    : (parsed.delta ?? parsed.token ?? parsed.content ?? "");

                            if (typeof delta === "string" && delta.length > 0) {
                                controller.enqueue(encoder.encode(delta));
                            }
                        } catch {
                            // If FastAPI sent raw text after `data:`, forward it directly
                            controller.enqueue(encoder.encode(payload));
                        }
                    }
                }
            } catch (err) {
                controller.error(err);
            } finally {
                reader.releaseLock();
                controller.close();
            }
        },
    });

    return new Response(stream, {
        headers: {
            "Content-Type": "text/plain; charset=utf-8",
            "Cache-Control": "no-cache, no-transform",
            "X-Accel-Buffering": "no",
        },
    });
}