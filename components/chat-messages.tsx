"use client"
import { CardContent } from "./ui/card";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "./ui/empty";
import { IconMessageCircle } from "@tabler/icons-react";
import { MessageAnimated } from "./message-animated";
import { MessageScroller } from "./ui/message-scroller";
import { MessageScrollerButton } from "./ui/message-scroller";
import { MessageScrollerContent } from "./ui/message-scroller";
import { MessageScrollerViewport } from "./ui/message-scroller";
import { Shimmer } from "./shimmer";
import { EmptyMessages } from "./empty-messages";
import useChatContext from "@/hooks/use-chat-context";

export function ChatMessages() {
    const { messages, status } = useChatContext()
    return <CardContent className="flex-1 min-h-0 overflow-hidden p-0">
        {messages.length === 0 ? (
            <EmptyMessages />
        ) : (
            <MessageScroller>
                <MessageScrollerViewport>
                    <MessageScrollerContent
                        className="p-4 space-y-4"
                    >
                        {messages.map((message, index) => {
                            return (
                                <MessageAnimated
                                    key={message.id}
                                    message={message}
                                    scrollAnchor={message.role === "user" && index === messages.length - 2}
                                />
                            )
                        }
                        )}


                    </MessageScrollerContent>
                </MessageScrollerViewport>
                <MessageScrollerButton />
            </MessageScroller>
        )}
    </CardContent>
}