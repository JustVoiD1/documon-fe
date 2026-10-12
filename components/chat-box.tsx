
import { ChatDocuments } from "./chat-documents"
import { ChatInput } from "./chat-input"
import { UploadBanner } from "./upload-banner"

export function ChatBox() {

    return (
        <div className={`w-full flex flex-col`}>

            <UploadBanner />

            <div className="w-full bg-card border border-border/60 rounded-2xl p-3 flex flex-col gap-2.5 transition-all focus-within:border-primary/50 focus-within:ring-1 focus-within:ring-primary/20">

                <ChatDocuments />

                <ChatInput />
            </div>
        </div>
    )
}
