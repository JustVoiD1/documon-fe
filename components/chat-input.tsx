"use client"
import { useRouter } from "next/navigation"
import { useRef } from "react"

import useChatContext from "@/hooks/use-chat-context"
import { prepareChatAndUserMessage, saveAssistantMessage, sendMessageAndGetAIResponse, uploadDocument } from "@/lib/chats/actions"
import { ChatDocumentItem, ChatMessageItem } from "@/types"
import { DropdownMenu, DropdownMenuItem, DropdownMenuContent, DropdownMenuSeparator } from "./ui/dropdown-menu"
import { IconPaperclip, IconLoader2, IconGlobe, IconArrowUp } from "@tabler/icons-react"

export function ChatInput() {

    const router = useRouter()
    const context = useChatContext()
    const { chatId, input, setInput, isBusy, setIsBusy, uploadStatus, setUploadStatus, documents, setDocuments, setMessages } = context


    const fileInputRef = useRef<HTMLInputElement>(null)
    const textareaRef = useRef<HTMLTextAreaElement>(null)

    const adjustTextareaHeight = () => {
        if (textareaRef.current) {
            textareaRef.current.style.height = "auto"
            const nextHeight = Math.min(textareaRef.current.scrollHeight, 200)
            textareaRef.current.style.height = `${nextHeight}px`
        }
    }



    const updateMessagesState = (updater: (prev: ChatMessageItem[]) => ChatMessageItem[]) => {
        if (context) {
            setMessages(updater as any)
        }
    }
    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files
        if (!files || files.length === 0) return

        const file = files[0]
        setIsBusy(true)
        setUploadStatus(`Uploading "${file.name}"...`)

        const formData = new FormData()
        formData.append("file", file)
        if (chatId) {
            formData.append("chat_id", chatId)
        }

        try {
            const file = await uploadDocument(formData)
            if (file) {
                setUploadStatus(`Uploaded "${file.name}" successfully!`)
                const newDoc: ChatDocumentItem = { id: file.id, name: file.name, doc_type: file.doc_type, download_url: file.download_url }
                setDocuments((prev: ChatDocumentItem[]) => [...prev, newDoc])

                // const systemMsg: ChatMessageItem = {
                //     id: `upload-sys-${Date.now()}`,
                //     role: "assistant",
                //     content: `📎 **Uploaded document:** ${file.name}`,
                // }
                // updateMessagesState((prev) => [...prev, systemMsg])
            } else {
                setUploadStatus(`Upload error`)
            }
        } catch (err: any) {
            console.error("Upload error:", err)
            setUploadStatus(`Failed to upload "${file.name}".`)
        } finally {
            setIsBusy(false)
            if (fileInputRef.current) {
                fileInputRef.current.value = ""
            }
            setTimeout(() => setUploadStatus(null), 5000)
        }
    }


    const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        setInput(e.target.value)
        adjustTextareaHeight()
    }

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault()
            handleSubmit(e)
        }
    }


    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const queryText = input.trim();
        if (!queryText || isBusy) return;

        setInput("");
        if (textareaRef.current) {
            textareaRef.current.style.height = "auto";
        }

        const tempUserId = `temp-user-${Date.now()}`;
        const streamAssistantId = `stream-assistant-${Date.now()}`;

        updateMessagesState((prev) => [
            ...prev,
            { id: tempUserId, role: "user", content: queryText },
            { id: streamAssistantId, role: "assistant", content: "" },
        ]);
        setIsBusy(true);

        let activeChatId = chatId ?? null;
        let fullReply = "";

        try {
            // 1. Create chat (if needed) & persist user message in Postgres
            const prepared = await prepareChatAndUserMessage({
                chatId: activeChatId,
                query: queryText,
            });

            activeChatId = prepared.chatId;
            context?.setChatId(activeChatId);

            updateMessagesState((prev) =>
                prev.map((m) =>
                    m.id === tempUserId ? (prepared.userMessage as ChatMessageItem) : m
                )
            );

            // 2. Open streaming response from Next.js route -> FastAPI /api/query
            const res = await fetch("/api/stream", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    query: queryText,
                    chat_id: activeChatId,
                    top_k: 3,
                }),
            });

            if (!res.ok || !res.body) {
                throw new Error(`Stream request failed with status ${res.status}`);
            }

            const reader = res.body.getReader();
            const decoder = new TextDecoder();

            while (true) {
                const { done, value } = await reader.read();
                if (done) break;

                const chunk = decoder.decode(value, { stream: true });
                if (!chunk) continue;

                fullReply += chunk;
                updateMessagesState((prev) =>
                    prev.map((m) =>
                        m.id === streamAssistantId ? { ...m, content: fullReply } : m
                    )
                );
            }

            const finalText = fullReply.trim() || "Unable to get response";

            // 3. Persist completed assistant response in Postgres
            const savedAssistant = await saveAssistantMessage({
                chatId: activeChatId,
                content: finalText,
            });

            updateMessagesState((prev) =>
                prev.map((m) =>
                    m.id === streamAssistantId
                        ? (savedAssistant as ChatMessageItem)
                        : m
                )
            );

            if (!chatId && activeChatId) {
                router.replace(`/chat/${activeChatId}`, { scroll: false });
                router.refresh();
            }
        } catch (err) {
            console.error("Failed to stream message:", err);
            const fallbackError =
                fullReply.trim() ||
                "Sorry, an error occurred while generating a response. Please try again.";

            updateMessagesState((prev) =>
                prev.map((m) =>
                    m.id === streamAssistantId ? { ...m, content: fallbackError } : m
                )
            );
        } finally {
            setIsBusy(false);
        }
    };


    return <form onSubmit={handleSubmit} className="w-full flex flex-col gap-2.5" style={{
        cursor: isBusy ? "not-allowed" : "auto"
    }}>
        {chatId && <input type="hidden" value={chatId} name="chatId" />}

        <textarea
            ref={textareaRef}
            rows={1}
            value={input}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            placeholder={"Ask anything..."}
            disabled={isBusy}
            className="w-full bg-transparent text-foreground placeholder:text-muted-foreground/70 resize-none border-none outline-none text-sm px-1 py-1 min-h-[38px] max-h-[200px] overflow-y-auto focus:outline-none focus:ring-0 leading-relaxed"
        />

        {/* Bottom Action Controls */}
        <div className="flex items-center justify-between pt-1 border-t border-border/20">
            <div className="flex items-center gap-2">
                {/* File Attachment Pill Button */}
                <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isBusy}
                    className="h-9 w-9 rounded-full bg-secondary/80 hover:bg-secondary flex items-center justify-center text-foreground transition-all border border-border/30 disabled:opacity-50"
                    title="Attach document"
                >
                    <IconPaperclip className="h-4 w-4" />
                    <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleFileUpload}
                        className="hidden"
                        accept=".pdf,.txt,.docx,.csv,.md,.png,.jpg,.jpeg"
                    />
                </button>

                <DropdownMenu>
                    <DropdownMenuContent align="start" side="top" className="w-48">
                        <DropdownMenuItem onClick={() => fileInputRef.current?.click()} className="cursor-pointer">
                            <IconPaperclip className="h-4 w-4 mr-2" />
                            <span>Upload Document</span>
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem>
                            <IconGlobe className="h-4 w-4 mr-2" />
                            <span>Web Search</span>
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>

            {/* Circular Blue Send Button */}
            <button
                type="submit"
                disabled={!input.trim() || isBusy}
                className="h-9 w-9 rounded-full bg-primary hover:bg-primary/80 active:scale-95 text-white flex items-center justify-center shadow-md transition-all disabled:opacity-40 disabled:bg-primary/50 disabled:cursor-not-allowed  disabled:text-muted-foreground disabled:active:scale-100 shrink-0 ml-auto"
                title="Send message"
            >
                {isBusy ? (
                    <IconLoader2 className="h-4 w-4 animate-spin" />
                ) : (
                    <IconArrowUp className="h-4 w-4 stroke-[2.5]" />
                )}
                <span className="sr-only">Send</span>
            </button>
        </div>
    </form>
}