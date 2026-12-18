"use client"

import { useState } from "react"
import { cn } from "cn"
import { MessageScrollerItem } from "@/components/ui/message-scroller"
import { Message, MessageAvatar, MessageContent } from "@/components/ui/message"
import { Bubble, BubbleContent } from "@/components/ui/bubble"
import { getMessageText } from "@/lib/ai"
import { MarkdownRenderer } from "./markdown-renderer"
import { IconCheck, IconCopy } from "@tabler/icons-react"

interface MessageAnimatedProps extends React.ComponentProps<typeof MessageScrollerItem> {
    message: any
    scrollAnchor?: boolean
}

function FormattedText({ text }: { text: string }) {
    if (!text) return null

    const paragraphs = text.split("\n\n")

    return (
        <div className="space-y-2.5">
            {paragraphs.map((paragraph, pIdx) => {
                const parts = paragraph.split(/(`[^`]+`)/g)

                return (
                    <p key={pIdx} className="leading-relaxed">
                        {parts.map((part, idx) => {
                            if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
                                return (
                                    <code
                                        key={idx}
                                        className="mx-0.5 rounded bg-muted-foreground/15 px-1.5 py-0.5 font-mono text-[0.85em] font-medium text-foreground border border-border/40"
                                    >
                                        {part.slice(1, -1)}
                                    </code>
                                )
                            }
                            return <span key={idx}>{part}</span>
                        })}
                    </p>
                )
            })}
        </div>
    )
}

export function MessageAnimated({
    message,
    scrollAnchor = false,
    className,
    ...props
}: MessageAnimatedProps) {
    const isUser = message?.role === "user"
    const text = getMessageText(message)
    const [isCopied, setIsCopied] = useState(false) // State to track copy feedback

    const handleCopy = async () => {
        if (!text) return
        try {
            await navigator.clipboard.writeText(text)
            setIsCopied(true)
            setTimeout(() => setIsCopied(false), 2000) // Reset after 2 seconds
        } catch (err) {
            console.error("Failed to copy text: ", err)
        }
    }

    return (
        <MessageScrollerItem
            scrollAnchor={scrollAnchor}
            className={cn("animate-in fade-in-0 slide-in-from-bottom-2 duration-300", className)}
            {...props}
        >
            <Message align={isUser ? "end" : "start"}>
                <MessageContent>
                    {/* The group class lets us show/hide the copy button on hover if desired */}
                    <Bubble variant={isUser ? "default" : "outline"} align={isUser ? "end" : "start"} className="group relative flex items-start gap-2">
                        <BubbleContent className={cn("px-4 py-3 text-sm shadow-xs", isUser ? "rounded-2xl rounded-tr-xs" : "rounded-2xl rounded-tl-xs bg-muted/40 border-none")}>
                            {/* <FormattedText text={text} /> */}
                            <MarkdownRenderer content={text} />
                        </BubbleContent>

                        {/* Copy button component */}
                        {Boolean(text?.trim()) && <button
                            onClick={handleCopy}
                            aria-label="Copy message"
                            className={cn(
                                "mt-1.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-border bg-background text-muted-foreground transition-all hover:bg-muted hover:text-foreground active:scale-95",
                                // Option 1: Always visible next to the message
                                "opacity-70 hover:opacity-100",
                                // Option 2 (Uncomment below if you prefer it hidden until mouse hover):
                                // "opacity-0 group-hover:opacity-100 focus:opacity-100" 
                            )}
                        >
                            {isCopied ? (
                                <IconCheck className="h-3.5 w-3.5 text-emerald-500 animate-in fade-in zoom-in-75 duration-200" />
                            ) : (
                                <IconCopy className="h-3.5 w-3.5" />
                            )}
                        </button>}
                    </Bubble>
                </MessageContent>
            </Message>
        </MessageScrollerItem>
    )
}