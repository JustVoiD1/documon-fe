'use client'
import useChatContext from "@/hooks/use-chat-context";
export function Shimmer() {

    const { status } = useChatContext()
    return (
        (status === "streaming") && (
            <p className="shimmer text-sm text-muted-foreground">
                Generating response&hellip;
            </p>
        )
    )
}