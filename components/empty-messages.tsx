import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "./ui/empty";
import { IconMessageCircle } from "@tabler/icons-react";

export function EmptyMessages() {
    return <Empty className="h-full flex flex-col items-center justify-center">
        <EmptyHeader>
            <EmptyMedia variant="icon">
                <IconMessageCircle className="h-10 w-10 text-primary" />
            </EmptyMedia>
            <EmptyTitle>Start a Conversation</EmptyTitle>
            <EmptyDescription>
                Ask questions or upload documents for intelligent analysis.
            </EmptyDescription>
        </EmptyHeader>
    </Empty>
}