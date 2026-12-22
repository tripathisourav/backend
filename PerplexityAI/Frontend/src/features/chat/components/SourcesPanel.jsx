import { useRef, useState } from "react";
import { ChevronDown, ExternalLink, Globe } from "lucide-react";
import { getDomain, truncate } from "../../../lib/format";
import { cn } from "../../../lib/cn";

function hideBrokenImage(event) {
    event.currentTarget.style.display = "none";
}

/** Collapsible source cards (Tavily results) under an AI answer. CSS-only expand/collapse. */
const SourcesPanel = ({ sources = [], className }) => {
    const [open, setOpen] = useState(false);
    const contentRef = useRef(null);

    if (!sources.length) return null;

    return (
        <div className={cn("mt-3", className)}>
            <button
                type="button"
                onClick={() => setOpen((current) => !current)}
                aria-expanded={open}
                className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-white/[0.08] bg-[#0F1217] px-3 py-1.5 text-xs text-[#A1A1AA] transition-colors hover:border-white/[0.16] hover:bg-white/[0.045] hover:text-[#F4F3EF] focus-visible:ring-2 focus-visible:ring-[#38BDF8]/50 focus-visible:outline-none"
            >
                <Globe className="h-3.5 w-3.5 text-[#63666E]" aria-hidden="true" />
                Sources ({sources.length})
                <ChevronDown
                    className={cn("h-3.5 w-3.5 text-[#63666E] transition-transform duration-200", open && "rotate-180")}
                    aria-hidden="true"
                />
            </button>

            <div
                ref={contentRef}
                className="overflow-hidden transition-all duration-200 ease-out"
                style={{
                    maxHeight: open ? "500px" : "0",
                    opacity: open ? 1 : 0,
                    paddingTop: open ? "10px" : "0",
                }}
            >
                <div className="grid gap-2 sm:grid-cols-2">
                    {sources.map((source, index) => (
                        <a
                            key={`${source.url || "source"}-${index}`}
                            href={source.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="source-card group flex cursor-pointer flex-col gap-1.5 rounded-xl border border-white/[0.08] bg-[#0F1217] p-3 transition-colors hover:border-white/[0.16] hover:bg-[#13161C]"
                        >
                            <div className="flex items-center gap-2">
                                {source.favicon ? (
                                    <img
                                        src={source.favicon}
                                        alt=""
                                        className="h-3.5 w-3.5 shrink-0 rounded opacity-80"
                                        loading="lazy"
                                        onError={hideBrokenImage}
                                    />
                                ) : (
                                    <Globe className="h-3.5 w-3.5 shrink-0 text-[#63666E]" aria-hidden="true" />
                                )}
                                <span className="truncate font-mono text-[10px] uppercase tracking-[0.12em] text-[#63666E]">
                                    {getDomain(source.url) || "source"}
                                </span>
                                <ExternalLink
                                    className="ml-auto h-3 w-3 shrink-0 text-[#63666E] opacity-0 transition-opacity group-hover:opacity-100"
                                    aria-hidden="true"
                                />
                            </div>
                            <p className="line-clamp-2 text-xs font-medium text-[#F4F3EF]">
                                {source.title || getDomain(source.url)}
                            </p>
                            {source.snippet && (
                                <p className="line-clamp-2 text-[11px] leading-relaxed text-[#A1A1AA]">
                                    {truncate(source.snippet, 140)}
                                </p>
                            )}
                        </a>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default SourcesPanel;