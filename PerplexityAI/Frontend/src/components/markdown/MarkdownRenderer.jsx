import { memo, useRef } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";
import { Copy } from "lucide-react";
import { toast } from "sonner";
import { cn } from "../../lib/cn";

/** Fenced code block with a language label and a copy button. */
const CodeBlock = ({ language, className, children }) => {
    const codeRef = useRef(null);

    const handleCopy = async () => {
        const code = codeRef.current?.textContent ?? "";
        if (!code) return;
        try {
            await navigator.clipboard.writeText(code);
            toast.success("Copied");
        } catch {
            toast.error("Could not copy code");
        }
    };

    return (
        <div className="group/code my-4 overflow-hidden rounded-xl border border-border-hairline">
            <div className="flex items-center justify-between border-b border-border-subtle px-3 py-2 bg-surface-2">
                <span className="text-[11px] font-mono uppercase tracking-wider text-text-muted">
                    {language || "code"}
                </span>
                <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-mono text-text-muted transition-colors hover:bg-surface-hover hover:text-primary focus-visible:ring-2 focus-visible:ring-accent-focus focus-visible:outline-none cursor-pointer"
                >
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    Copy
                </button>
            </div>
            <pre className="overflow-x-auto p-4 text-[13px] leading-relaxed bg-[#0A0B0D]">
                <code ref={codeRef} className={className}>
                    {children}
                </code>
            </pre>
        </div>
    );
};

// COMPONENTS defined outside component to avoid recreation on every render
const MARKDOWN_COMPONENTS = {
    code({ className, children }) {
        const isInline = !className && !String(children).includes("\n");
        if (isInline) {
            return (
                <code className="rounded-md border border-border-hairline bg-surface-hover px-1.5 py-0.5 font-mono text-[0.8125rem] text-accent">
                    {children}
                </code>
            );
        }
        const language = /language-(\w+)/.exec(className ?? "")?.[1];
        return (
            <CodeBlock language={language} className={className}>
                {children}
            </CodeBlock>
        );
    },
    // CodeBlock renders its own <pre>, so drop the outer wrapper.
    pre: ({ children }) => <>{children}</>,
    a({ href, children }) {
        const isExternal = typeof href === "string" && /^https?:\/\//.test(href);
        return (
            <a
                href={href}
                className="text-accent underline decoration-accent/50 underline-offset-2 transition-colors hover:text-accent/80 cursor-pointer"
                {...(isExternal ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            >
                {children}
            </a>
        );
    },
    h1: ({ children }) => (
        <h1 className="mt-6 mb-3 text-xl font-semibold text-primary tracking-tight">{children}</h1>
    ),
    h2: ({ children }) => (
        <h2 className="mt-5 mb-2.5 text-lg font-semibold text-primary tracking-tight">{children}</h2>
    ),
    h3: ({ children }) => (
        <h3 className="mt-4 mb-2 text-base font-semibold text-primary tracking-tight">{children}</h3>
    ),
    blockquote: ({ children }) => (
        <blockquote className="my-4 border-l-2 pl-4 text-text-secondary italic" style={{ borderColor: "rgba(94, 234, 212, 0.5)" }}>
            {children}
        </blockquote>
    ),
    hr: () => <hr className="my-6 border-border-hairline" />,
    table: ({ children }) => (
        <div className="my-4 overflow-x-auto rounded-xl border border-border-subtle">
            <table className="w-full border-collapse text-sm">{children}</table>
        </div>
    ),
    th: ({ children }) => (
        <th className="border-b border-border-subtle bg-surface-hover px-4 py-2.5 text-left font-semibold text-primary">
            {children}
        </th>
    ),
    td: ({ children }) => (
        <td className="border-b border-border-subtle px-4 py-2.5 align-top text-text-secondary">{children}</td>
    ),
};

/** Markdown renderer for AI answers (GFM + syntax highlighting). */
const MarkdownRenderer = ({ content = "", className }) => (
    <div className={cn("markdown-body", className)}>
        <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            rehypePlugins={[rehypeHighlight]}
            components={MARKDOWN_COMPONENTS}
        >
            {content}
        </ReactMarkdown>
    </div>
);

export default memo(MarkdownRenderer);