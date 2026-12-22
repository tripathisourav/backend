import { useRef, useState, useCallback } from "react";
import { Paperclip, Mic, Send, Square, ArrowUpRight, Globe, Cpu, BookOpen, Code, Newspaper } from "lucide-react";
import BulldogLogo from "../../../components/brand/BulldogLogo";
import { gsap, motionOK, useGSAP, EASE, DURATION } from "../../../lib/gsap";
import { cn } from "../../../lib/cn";

const CATEGORIES = ["All", "Web", "Tech", "Research", "Code", "News"];

const SUGGESTED_PROMPTS = [
  { icon: Globe, text: "What happened in tech this week?", category: "Tech" },
  { icon: Cpu, text: "How do vector databases work?", category: "Research" },
  { icon: Code, text: "Compare Redis and Postgres for caching", category: "Code" },
  { icon: BookOpen, text: "Draft a product launch plan", category: "Research" },
  { icon: Globe, text: "Summarize latest AI research papers", category: "Research" },
  { icon: Newspaper, text: "Write SQL to find churned users", category: "Code" },
];

const EmptyState = ({ onSelect, disabled = false, isStreaming = false }) => {
  const scopeRef = useRef(null);
  const logoRef = useRef(null);
  const eyebrowRef = useRef(null);
  const headlineRef = useRef(null);
  const composerRef = useRef(null);
  const categoryPillsRef = useRef([]);
  const promptCardsRef = useRef([]);
  const [activeCategory, setActiveCategory] = useState("All");
  const [composerFocused, setComposerFocused] = useState(false);
  const [textareaValue, setTextareaValue] = useState("");
  const textareaRef = useRef(null);

  // GSAP mount animations
  useGSAP(
    () => {
      return motionOK(() => {
        const timeline = gsap.timeline({ defaults: { ease: EASE.out } });

        // Logo - subtle pulse on teal dot only (handled by BulldogLogo animated prop)
        if (logoRef.current) {
          timeline.fromTo(
            logoRef.current,
            { scale: 0.85, opacity: 0 },
            { scale: 1, opacity: 1, duration: DURATION.slow },
            0
          );
        }

        // Eyebrow label
        if (eyebrowRef.current) {
          timeline.fromTo(
            eyebrowRef.current,
            { y: 8, opacity: 0 },
            { y: 0, opacity: 1, duration: DURATION.base },
            "-=0.35"
          );
        }

        // Headline
        if (headlineRef.current) {
          timeline.fromTo(
            headlineRef.current,
            { y: 10, opacity: 0 },
            { y: 0, opacity: 1, duration: DURATION.base },
            "-=0.28"
          );
        }

        // Composer
        if (composerRef.current) {
          timeline.fromTo(
            composerRef.current,
            { y: 14, opacity: 0 },
            { y: 0, opacity: 1, duration: DURATION.slow },
            "-=0.22"
          );
        }

        // Category pills
        const pills = categoryPillsRef.current.filter(Boolean);
        if (pills.length) {
          timeline.fromTo(
            pills,
            { y: 10, opacity: 0 },
            { y: 0, opacity: 1, duration: DURATION.base, stagger: 0.04 },
            "-=0.18"
          );
        }

        // Prompt cards
        const cards = promptCardsRef.current.filter(Boolean);
        if (cards.length) {
          timeline.fromTo(
            cards,
            { y: 16, opacity: 0 },
            { y: 0, opacity: 1, duration: DURATION.base, stagger: 0.05 },
            "-=0.12"
          );
        }

        // NO continuous animation on logo - only the subtle pulse on teal dot from BulldogLogo
      });
    },
    { scope: scopeRef }
  );

  // Handle textarea height auto-resize
  const handleTextareaChange = useCallback((e) => {
    const textarea = e.target;
    const value = textarea.value;
    setTextareaValue(value);
    textarea.style.height = "auto";
    textarea.style.height = `${Math.min(textarea.scrollHeight, 180)}px`;
  }, []);

  const handleKeyDown = useCallback(
    (e) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        const value = e.target.value.trim();
        if (value && onSelect) {
          onSelect(value);
          e.target.value = "";
          e.target.style.height = "auto";
        }
      }
    },
    [onSelect]
  );

  const handleCategoryClick = useCallback((category) => {
    setActiveCategory(category);
  }, []);

  const handlePromptClick = useCallback((text) => {
    if (onSelect) onSelect(text);
  }, [onSelect]);

  const filteredPrompts =
    activeCategory === "All"
      ? SUGGESTED_PROMPTS
      : SUGGESTED_PROMPTS.filter((p) => p.category === activeCategory);

  return (
    <div
      ref={scopeRef}
      className="flex min-h-[calc(100vh-var(--header-height,0px))] w-full flex-col items-center justify-center px-4 py-10"
      role="region"
      aria-label="Empty state - start a new conversation"
    >
      <div className="w-full max-w-2xl">
        {/* Minimal monochrome brand mark (24px) with subtle pulse on teal dot */}
        <div
          ref={logoRef}
          className="flex justify-center mb-6"
          aria-hidden="true"
        >
          <BulldogLogo className="h-6 w-6" animated />
        </div>

        {/* Eyebrow mono label */}
        <p
          ref={eyebrowRef}
          className="text-[11px] font-mono uppercase tracking-widest text-text-muted text-center mb-3"
        >
          OI · LIVE WEB SEARCH
        </p>

        {/* Refined headline with "understand" in italic serif */}
        <h1
          ref={headlineRef}
          className="text-[36px] sm:text-[40px] font-medium tracking-tight text-text-primary text-center leading-tight mb-8"
        >
          What do you want to{" "}
          <span className="font-serif italic font-normal">understand</span>?
        </h1>

        {/* LARGE central Composer */}
        <div
          ref={composerRef}
          className="relative mb-3"
        >
          <div
            className={cn(
              "relative flex items-center gap-2 rounded-2xl border bg-surface-2 transition-all duration-200",
              "border-border-hairline",
              "before:absolute before:inset-0 before:rounded-2xl before:border-t before:border-white/4 before:pointer-events-none",
              "focus-within:border-accent focus-within:ring-1 focus-within:ring-accent focus-within:ring-accent-subtle",
              composerFocused && "border-accent ring-1 ring-accent ring-accent-subtle"
            )}
          >
            {/* Attach button - left */}
            <button
              type="button"
              disabled={disabled || isStreaming}
              className={cn(
                "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
                "text-text-muted hover:text-text-secondary hover:bg-surface-hover",
                "transition-colors duration-150",
                "disabled:cursor-not-allowed disabled:opacity-40",
                "focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent"
              )}
              title="Attach files (Soon)"
              aria-label="Attach files - coming soon"
            >
              <Paperclip className="h-5 w-5" aria-hidden="true" />
            </button>

            {/* Textarea - center, flexible */}
            <textarea
              ref={textareaRef}
              onChange={handleTextareaChange}
              onKeyDown={handleKeyDown}
              onFocus={() => setComposerFocused(true)}
              onBlur={() => setComposerFocused(false)}
              disabled={disabled || isStreaming}
              placeholder="Ask Oi anything... (Press Enter to send)"
              className={cn(
                "flex-1 min-h-[56px] max-h-[180px] px-4 py-3.5",
                "bg-transparent text-text-primary placeholder:text-text-muted",
                "text-base leading-relaxed",
                "resize-none border-none outline-none",
                "font-sans",
                "disabled:cursor-not-allowed disabled:opacity-50"
              )}
              rows={1}
              aria-label="Message input"
            />

            {/* Right side: Mic + Send/Stop button */}
            <div className="flex items-center gap-1.5 pr-1.5">
              <button
                type="button"
                disabled={disabled || isStreaming}
                className={cn(
                  "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
                  "text-text-muted hover:text-text-secondary hover:bg-surface-hover",
                  "transition-colors duration-150",
                  "disabled:cursor-not-allowed disabled:opacity-40",
                  "focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent"
                )}
                title="Voice input (Soon)"
                aria-label="Voice input - coming soon"
              >
                <Mic className="h-5 w-5" aria-hidden="true" />
              </button>

              {/* SOLID IVORY circular Send button (transforms to Stop square while streaming) */}
              <button
                type="button"
                onClick={() => {
                  const value = textareaValue.trim();
                  if (value && onSelect) {
                    onSelect(value);
                    setTextareaValue("");
                    if (textareaRef.current) {
                      textareaRef.current.value = "";
                      textareaRef.current.style.height = "auto";
                    }
                  }
                }}
                disabled={disabled || !textareaValue.trim()}
                className={cn(
                  "flex h-10 w-10 shrink-0 items-center justify-center rounded-full",
                  "bg-cta-bg text-cta-text",
                  "hover:bg-cta-hover",
                  "transition-all duration-200",
                  "disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-cta-bg",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface-2",
                  isStreaming && "rounded-md"
                )}
                aria-label={isStreaming ? "Stop generation" : "Send message"}
                title={isStreaming ? "Stop" : "Send"}
              >
                {isStreaming ? (
                  <Square className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Send className="h-4.5 w-4.5 rotate-45" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          {/* Tiny muted hint line below composer */}
          <p className="mt-2.5 text-center text-[11px] font-mono text-text-muted">
            Oi searches the live web and cites its sources · Shift+Enter for new line
          </p>
        </div>

        {/* Clean category pills */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-6" role="group" aria-label="Filter categories">
          {CATEGORIES.map((category, index) => {
            const isActive = activeCategory === category;
            return (
              <button
                key={category}
                ref={(el) => { if (categoryPillsRef.current) categoryPillsRef.current[index] = el; }}
                type="button"
                onClick={() => handleCategoryClick(category)}
                disabled={disabled}
                className={cn(
                  "px-3 py-1.5 text-[12px] font-medium font-mono rounded-full transition-all duration-150",
                  "focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent",
                  "disabled:cursor-not-allowed disabled:opacity-50",
                  isActive
                    ? "bg-cta-bg text-cta-text border-border-hairline shadow-[0_0_0_1px_rgba(255,255,255,0.08)]"
                    : "bg-transparent text-text-muted border border-border-hairline hover:text-text-secondary hover:border-border-strong hover:bg-surface-hover"
                )}
                aria-pressed={isActive}
                aria-label={`Filter by ${category}`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* Suggested prompts - 2-column clean cards */}
        <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-2" role="list" aria-label="Suggested prompts">
          {filteredPrompts.map((prompt, index) => (
            <button
              key={prompt.text}
              ref={(el) => { if (promptCardsRef.current) promptCardsRef.current[index] = el; }}
              type="button"
              onClick={() => handlePromptClick(prompt.text)}
              disabled={disabled || isStreaming}
              className={cn(
                "prompt-card group relative flex items-start gap-3 rounded-xl",
                "border border-border-hairline bg-surface-2 p-3.5 text-left",
                "transition-all duration-200",
                "hover:border-border-strong hover:bg-surface-hover hover:shadow-card hover:-translate-y-0.5",
                "focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent",
                "disabled:cursor-not-allowed disabled:opacity-50",
                "cursor-pointer"
              )}
              role="listitem"
            >
              <span className="flex h-8 w-8 shrink-0 mt-0.5 items-center justify-center rounded-lg bg-surface-1 text-text-muted">
                <prompt.icon className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm text-text-primary leading-snug">
                  {prompt.text}
                </span>
              </span>
              <ArrowUpRight
                className={cn(
                  "h-4 w-4 shrink-0 mt-0.5 text-text-muted opacity-0",
                  "transition-all duration-200",
                  "group-hover:translate-x-0.5 group-hover:opacity-100 group-hover:text-accent"
                )}
                aria-hidden="true"
              />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default EmptyState;