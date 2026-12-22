import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { gsap, motionOK, useGSAP, DURATION, EASE } from "../../lib/gsap";
import { cn } from "../../lib/cn";

/** Portal modal with a blurred backdrop and a GSAP scale-in entrance. */
export const Modal = ({ open, onClose, title, children, className }) => {
    const scopeRef = useRef(null);

    useGSAP(
        () => {
            if (!open) return undefined;
            return motionOK(() => {
                const tl = gsap.timeline({ defaults: { ease: EASE.out } });
                tl.fromTo(".modal-backdrop", { opacity: 0 }, { opacity: 1, duration: DURATION.fast }, 0);
                tl.fromTo(
                    ".modal-panel",
                    { opacity: 0, scale: 0.94, y: 12 },
                    { opacity: 1, scale: 1, y: 0, duration: DURATION.base },
                    0.04
                );
            });
        },
        { scope: scopeRef, dependencies: [open] }
    );

    useEffect(() => {
        if (!open) return undefined;
        const handleKeyDown = (event) => {
            if (event.key === "Escape") onClose?.();
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [open, onClose]);

    if (!open) return null;

    return createPortal(
        <div ref={scopeRef} className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <div
                className="modal-backdrop absolute inset-0 bg-black/70 backdrop-blur-sm"
                onClick={onClose}
                aria-hidden="true"
            />
            <div
                role="dialog"
                aria-modal="true"
                aria-label={title}
                className={cn(
                    "modal-panel relative w-full max-w-lg rounded-xl border border-subtle bg-elevated/95 p-6 shadow-card backdrop-blur-xl",
                    className
                )}
            >
                <div className="mb-4 flex items-start justify-between gap-4">
                    {title ? <h2 className="text-base font-semibold text-primary">{title}</h2> : <span />}
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close dialog"
                        className="rounded-lg p-1.5 text-muted transition-colors hover:bg-hover hover:text-primary focus-visible:ring-2 focus-visible:ring-cyan-400/60 focus-visible:outline-none"
                    >
                        <X className="h-4 w-4" />
                    </button>
                </div>
                {children}
            </div>
        </div>,
        document.body
    );
};

export default Modal;
