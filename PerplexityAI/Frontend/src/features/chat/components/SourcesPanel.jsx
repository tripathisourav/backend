import { useRef, useState } from "react";
import { ChevronDown, ExternalLink, Globe } from "lucide-react";
import { gsap, motionOK, reducedMotion, useGSAP, EASE, DURATION } from "../../../lib/gsap";
import { getDomain, truncate } from "../../../lib/format";
import { cn } from "../../../lib/cn";

function hideBrokenImage(event) {
    event.currentTarget.style.display = "none";
}

/** Collapsible source cards (Tavily results) under an AI answer. */
const SourcesPanel = ({ sources = [], className }) => {
    const [open, setOpen] = useState(false);
    const contentRef = useRef(null);
    const firstRunRef = useRef(true);

    useGSAP(
        () => {
            const element = contentRef.current;
            if (!element) return undefined;

            if (firstRunRef.current) {
                firstRunRef.current = false;
                gsap.set(element, { height: open ? "auto" : 0 });
                return undefined;
            }

            if (reducedMotion()) {
                gsap.set(element, { height: open ? "auto" : 0 });
                return undefined;
            }

            return motionOK(() => {
                if (open) {
                    gsap.set(element, { height: "auto" });
                    const target = element.offsetHeight;
                    gsap.fromTo(
                        element,
                        { height: 0 },
                        {
                            height: target,
                            duration: DURATION.base,
                            ease: EASE.out,
                            onComplete: () => gsap.set(element, { height: "auto" }),
                        }
                    );
                    gsap.fromTo(
                        element.querySelectorAll(".source-card"),
                        { y: 10, opacity: 0 },
                        {
                            y: 0,
                            opacity: 1,
                            duration: DURATION.fast,
                            stagger: 0.05,
                            delay: 0.06,
                            ease: EASE.out,
                        }
                    );
                } else {
                    gsap.to(element, { height: 0, duration: DURATION.fast, ease: EASE.inOut });
                }
            });
        },
        { scope: contentRef, dependencies: [open] }
    );

    if (!sources.length) return null;

    return (
        <div className={cn("mt-3", className)}>
            <button
                type="button"
                onClick={() => setOpen((current) => !current)}
                aria-expanded={open}
                className="inline-flex items-center gap-2 rounded-lg border border-subtle bg-elevated/60 px-3 py-1.5 text-xs text-secondary transition-colors hover:border-cyan-400/30 hover:text-primary focus-visible:ring-2 focus-visible:ring-cyan-400/60 focus-visible:outline-none"
            >
                <Globe className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
                Sources ({sources.length})
                <ChevronDown
                    className={cn("h-3.5 w-3.5 transition-transform", open && "rotate-180")}
                    aria-hidden="true"
                />
            </button>

            <div ref={contentRef} className="overflow-hidden">
                <div className="grid gap-2 pt-2.5 sm:grid-cols-2">
                    {sources.map((source, index) => (
                        <a
                            key={`${source.url || "source"}-${index}`}
                            href={source.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="source-card group flex flex-col gap-1 rounded-xl border border-subtle bg-elevated/40 p-3 transition-colors hover:border-cyan-400/30 hover:bg-elevated/70"
                        >
                            <div className="flex items-center gap-2">
                                {source.favicon ? (
                                    <img
                                        src={source.favicon}
                                        alt=""
                                        className="h-4 w-4 rounded"
                                        loading="lazy"
                                        onError={hideBrokenImage}
                                    />
                                ) : (
                                    <Globe className="h-3.5 w-3.5 text-muted" aria-hidden="true" />
                                )}
                                <span className="truncate text-[11px] text-muted">
                                    {getDomain(source.url) || "source"}
                                </span>
                                <ExternalLink
                                    className="ml-auto h-3 w-3 shrink-0 text-muted opacity-0 transition-opacity group-hover:opacity-100"
                                    aria-hidden="true"
                                />
                            </div>
                            <p className="line-clamp-2 text-xs font-medium text-primary">
                                {source.title || getDomain(source.url)}
                            </p>
                            {source.snippet && (
                                <p className="line-clamp-2 text-[11px] leading-relaxed text-muted">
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
