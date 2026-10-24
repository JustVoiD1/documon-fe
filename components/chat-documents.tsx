
"use client"
import { IconFileText, IconMarkdown, IconFileTypePdf, IconFileTypeTxt, IconX, ReactNode, IconFileTypeXls } from "@tabler/icons-react"
import Link from "next/link"
import useChatContext from "@/hooks/use-chat-context"
import { deleteDocument } from "@/lib/chats/actions";
const DocIcon = new Map<string, ReactNode>([
    ["pdf", <IconFileTypePdf className="h-3.5 w-3.5 text-red-500" />],
    ["txt", <IconFileTypeTxt className="h-3.5 w-3.5 text-blue-500" />],
    ["xlsx", <IconFileTypeXls className="h-3.5 w-3.5 text-green-500" />],
    ["xls", <IconFileTypeXls className="h-3.5 w-3.5 text-green-500" />],
    ["md", <IconMarkdown className="h-3.5 w-3.5 text-yellow-500" />],
    ["docx", <IconFileText className="h-3.5 w-3.5 text-blue-500" />],
    ["doc", <IconFileText className="h-3.5 w-3.5 text-blue-500" />],
]);
export function ChatDocuments() {
    const { chatId, documents, removeDocument } = useChatContext()
    const handleRemoveDocument = async (id: string) => {
        removeDocument(id)
        try {
            const response = await deleteDocument(id, chatId!);
            if (!response.success) {
                console.error(response.error)
            }
        } catch (err) {
            console.error("Delete document error:", err);
        }
    }

    return (
        documents.length > 0 && <div className="flex flex-wrap items-center gap-2 pb-1">
            {documents.map((doc, idx) => (
                <div
                    key={doc.id}
                    className="bg-secondary/80 border border-border/40 hover:bg-secondary rounded-xl px-3 py-1.5 flex items-center gap-2 text-xs font-medium text-foreground transition-all group"
                >
                    <div className="bg-background/80 p-1 rounded-md text-muted-foreground group-hover:text-foreground">
                        {DocIcon.get(doc.doc_type) || <IconFileText className="h-3.5 w-3.5" />}
                    </div>
                    <Link
                        href={doc.download_url || '#'}
                        target="_blank" className="truncate max-w-50">{doc.name}</Link>
                    <button
                        type="button"
                        onClick={() => handleRemoveDocument(doc.id)}
                        className="text-muted-foreground hover:text-foreground transition-colors p-0.5 rounded-full hover:bg-background/50 ml-0.5"
                        title="Remove document"
                    >
                        <IconX className="h-3.5 w-3.5" />
                    </button>
                </div>
            ))}
        </div>
    )
}