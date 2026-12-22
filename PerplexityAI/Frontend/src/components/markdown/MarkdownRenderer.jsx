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
        <div className="group/code my-3 overflow-hidden rounded-xl border border-subtle bg-black/50">
            <div className="flex items-center justify-between border-b border-subtle px-3 py-1.5">
                <span className="text-[11px] font-medium uppercase tracking-wider text-muted">
                    {language || "code"}
                </span>
                <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] text-muted transition-colors hover:bg-hover hover:text-primary focus-visible:ring-2 focus-visible:ring-cyan-400/60 focus-visible:outline-none cursor-pointer"
                >
                    <Copy className="h-3 w-3" aria-hidden="true" />
                    Copy
                </button>
            </div>
            <pre className="overflow-x-auto p-4 text-[13px] leading-relaxed">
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
                <code className="rounded-md border border-subtle bg-white/[0.08] px-1.5 py-0.5 font-mono text-[0.8125rem] text-cyan-200">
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
                className="text-cyan-300 underline decoration-cyan-400/50 underline-offset-2 transition-colors hover:text-cyan-200 cursor-pointer"
                {...(isExternal ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            >
                {children}
            </a>
        );
    },
    h1: ({ children }) => (
        <h1 className="mt-5 mb-2 text-xl font-semibold text-primary">{children}</h1>
    ),
    h2: ({ children }) => (
        <h2 className="mt-4 mb-2 text-lg font-semibold text-primary">{children}</h2>
    ),
    h3: ({ children }) => (
        <h3 className="mt-4 mb-1.5 text-base font-semibold text-primary">{children}</h3>
    ),
    blockquote: ({ children }) => (
        <blockquote className="my-3 border-l-2 border-cyan-400/50 pl-3 text-secondary italic">
            {children}
        </blockquote>
    ),
    hr: () => <hr className="my-5 border-subtle" />,
    table: ({ children }) => (
        <div className="my-4 overflow-x-auto rounded-lg border border-subtle">
            <table className="w-full border-collapse text-sm">{children}</table>
        </div>
    ),
    th: ({ children }) => (
        <th className="border-b border-subtle bg-white/[0.03] px-3 py-2 text-left font-semibold text-primary">
            {children}
        </th>
    ),
    td: ({ children }) => (
        <td className="border-b border-subtle px-3 py-2 align-top text-secondary">{children}</td>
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
