
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

type MarkdownRendererProps = {
    content: string;
};

export function MarkdownRenderer({
    content,
}: MarkdownRendererProps) {
    return (
        <div className="prose prose-sm dark:prose-invert max-w-none
                        wrap-break-word
                        prose-table:w-full
                        prose-th:border prose-td:border
                        prose-th:border-border prose-td:border-border
                        prose-th:px-3 prose-td:px-3
                        prose-th:py-2 prose-td:py-2">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {content}
            </ReactMarkdown>
        </div>
    );
}
