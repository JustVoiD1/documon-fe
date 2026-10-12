"use client"
import useChatContext from "@/hooks/use-chat-context";
import { IconFileCheck } from "@tabler/icons-react";

export function UploadBanner() {

    const { uploadStatus } = useChatContext()

    return uploadStatus && <div className="mb-2 px-4 py-1.5 bg-accent/60 text-xs text-accent-foreground flex items-center gap-2 rounded-xl border border-border/40">
        <IconFileCheck className="h-3.5 w-3.5 shrink-0 text-primary" />
        <span className="truncate">{uploadStatus}</span>
    </div>
}