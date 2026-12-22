import { useRef, useState, useCallback } from "react";
import { Paperclip, Mic, Send, Square, ArrowUpRight, Globe, Cpu, BookOpen, Code, Newspaper } from "lucide-react";
import BulldogLogo from "../../../components/brand/BulldogLogo";
import { gsap, motionOK, useGSAP, EASE, DURATION } from "../../../lib/gsap";
import { cn } from "../../../lib/cn";
import ModelSelector from "./ModelSelector";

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
        {/* Apex emblem (40px) in a dark badge — amber eye marks the brand */}
        <div
          ref={logoRef}
          className="mb-6 flex justify-center"
          aria-hidden="true"
        >
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-white/[0.08] bg-[#111419] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06),0_18px_40px_-20px_rgba(0,0,0,0.9)]">
            <BulldogLogo className="h-10 w-10 text-[#F4F3EF]" animated />
          </div>
        </div>

        {/* Eyebrow mono label */}
        <p
          ref={eyebrowRef}
          className="mb-3 text-center font-mono text-[10px] uppercase tracking-[0.28em] text-[#63666E]"
        >
          OI · LIVE WEB SEARCH
        </p>

        {/* Editorial headline with "understand" in serif italic */}
        <h1
          ref={headlineRef}
          className="mb-8 text-center text-[36px] font-medium leading-tight tracking-tight text-[#F4F3EF] sm:text-[42px]"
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
              "relative flex items-center gap-2 rounded-2xl border bg-[#0F1217] transition-all duration-200",
              "shadow-[inset_0_1px_0_0_rgba(255,255,255,0.05),0_20px_40px_-24px_rgba(0,0,0,0.9)]",
              "border-white/[0.09]",
              composerFocused && "border-[#38BDF8]/40 ring-1 ring-[#38BDF8]/25"
            )}
          >
            {/* Attach button - left */}
            <button
              type="button"
              disabled={disabled || isStreaming}
              className={cn(
                "flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl",
                "text-[#63666E] hover:bg-white/[0.045] hover:text-zinc-300",
                "transition-colors duration-150",
                "disabled:cursor-not-allowed disabled:opacity-40",
                "focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#38BDF8]/50"
              )}
              title="Attach files (Soon)"
              aria-label="Attach files - coming soon"
            >
              <Paperclip className="h-5 w-5" aria-hidden="true" />
            </button>

            {/* Model selector */}
            <ModelSelector isStreaming={isStreaming} disabled={disabled} />

            {/* Textarea - center, flexible */}
            <textarea
              ref={textareaRef}
              onChange={handleTextareaChange}
              onKeyDown={handleKeyDown}
              onFocus={() => setComposerFocused(true)}
              onBlur={() => setComposerFocused(false)}
              disabled={disabled || isStreaming}
              placeholder="Ask OI anything... (Press Enter to send)"
              className={cn(
                "flex-1 min-h-[56px] max-h-[180px] px-4 py-3.5",
                "bg-transparent text-[#F4F3EF] placeholder:text-[#52555C]",
                "text-[15px] leading-relaxed",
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
                  "flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl",
                  "text-[#63666E] hover:bg-white/[0.045] hover:text-zinc-300",
                  "transition-colors duration-150",
                  "disabled:cursor-not-allowed disabled:opacity-40",
                  "focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#38BDF8]/50"
                )}
                title="Voice input (Soon)"
                aria-label="Voice input - coming soon"
              >
                <Mic className="h-5 w-5" aria-hidden="true" />
              </button>

              {/* Ivory send disc (becomes a crimson stop while streaming) */}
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
                  "flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-all duration-200",
                  textareaValue.trim() && !disabled
                    ? "cursor-pointer bg-[#F4F3EF] text-[#08090B] hover:bg-white"
                    : "cursor-not-allowed bg-white/[0.06] text-zinc-600",
                  isStreaming && "rounded-md bg-[#EF4444] text-white",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#07080A]"
                )}
                aria-label={isStreaming ? "Stop generation" : "Send message"}
                title={isStreaming ? "Stop" : "Send"}
              >
                {isStreaming ? (
                  <Square className="h-4 w-4 fill-current" aria-hidden="true" />
                ) : (
                  <Send className="h-4.5 w-4.5 rotate-45" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          {/* Tiny muted hint line below composer */}
          <p className="mt-2.5 text-center font-mono text-[10px] text-[#4B4E55]">
            OI searches the live web and cites its sources · Shift+Enter for new line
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
                  "cursor-pointer rounded-full px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.14em] transition-all duration-150",
                  "focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#38BDF8]/50",
                  "disabled:cursor-not-allowed disabled:opacity-50",
                  isActive
                    ? "border border-[#F4F3EF] bg-[#F4F3EF] text-[#08090B]"
                    : "border border-white/[0.08] bg-transparent text-[#63666E] hover:border-white/[0.14] hover:bg-white/[0.045] hover:text-[#A1A1AA]"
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
                "prompt-card group relative flex cursor-pointer items-start gap-3 rounded-2xl",
                "border border-white/[0.08] bg-[#0F1217] p-3.5 text-left",
                "transition-all duration-200",
                "hover:border-white/[0.16] hover:bg-[#141820] hover:-translate-y-0.5",
                "focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#38BDF8]/50",
                "disabled:cursor-not-allowed disabled:opacity-50"
              )}
              role="listitem"
            >
              <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-white/[0.06] bg-white/[0.04] text-[#63666E] transition-colors group-hover:text-[#A1A1AA]">
                <prompt.icon className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[13px] leading-snug text-[#ECEBE6]">
                  {prompt.text}
                </span>
              </span>
              <ArrowUpRight
                className={cn(
                  "mt-0.5 h-4 w-4 shrink-0 text-[#4B4E55] opacity-0",
                  "transition-all duration-200",
                  "group-hover:translate-x-0.5 group-hover:text-[#A1A1AA] group-hover:opacity-100"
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