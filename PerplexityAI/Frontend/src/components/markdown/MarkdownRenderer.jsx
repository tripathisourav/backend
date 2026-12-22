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
        <div className="group/code my-4 overflow-hidden rounded-xl border border-white/[0.08]">
            <div className="flex items-center justify-between border-b border-white/[0.06] bg-[#0D0F13] px-3 py-2">
                <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#63666E]">
                    {language || "code"}
                </span>
                <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1 font-mono text-[11px] text-zinc-500 transition-colors hover:bg-white/[0.045] hover:text-zinc-200 focus-visible:ring-2 focus-visible:ring-[#38BDF8]/50 focus-visible:outline-none"
                >
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    Copy
                </button>
            </div>
            <pre className="overflow-x-auto bg-[#08090C] p-4 text-[13px] leading-relaxed">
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
                <code className="rounded-md border border-white/[0.08] bg-white/[0.05] px-1.5 py-0.5 font-mono text-[0.8125rem] text-[#F4F3EF]">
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
        <blockquote className="my-4 border-l-2 pl-4 text-[#A1A1AA] italic" style={{ borderColor: "rgba(56, 189, 248, 0.45)" }}>
            {children}
        </blockquote>
    ),
    hr: () => <hr className="my-6 border-white/[0.08]" />,
    table: ({ children }) => (
        <div className="my-4 overflow-x-auto rounded-xl border border-white/[0.08]">
            <table className="w-full border-collapse text-sm">{children}</table>
        </div>
    ),
    th: ({ children }) => (
        <th className="border-b border-white/[0.08] bg-white/[0.04] px-4 py-2.5 text-left font-semibold text-[#F4F3EF]">
            {children}
        </th>
    ),
    td: ({ children }) => (
        <td className="border-b border-white/[0.06] px-4 py-2.5 align-top text-[#A1A1AA]">{children}</td>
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