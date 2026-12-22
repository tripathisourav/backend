import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { Check, MailWarning } from "lucide-react";
import AuroraBackground from "../../../components/brand/AuroraBackground";
import BulldogLogo from "../../../components/brand/BulldogLogo";
import { gsap, motionOK, useGSAP, EASE } from "../../../lib/gsap";
import { useAuth } from "../hooks/useAuth";

const REDIRECT_DELAY = 2000;

/**
 * Landing page for the emailed verification link.
 * The API redirects here with `?status=verified` or `?status=already`.
 */
const VerifyEmailSuccess = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const status = searchParams.get("status");
    const { user, initialized, handleGetMe } = useAuth();
    const [phase, setPhase] = useState("checking");
    const scopeRef = useRef(null);
    const attemptedRef = useRef(false);
    const isSuccess = Boolean(initialized && user) || phase === "success";

    useGSAP(
        () => {
            if (!isSuccess) return undefined;
            return motionOK(() => {
                gsap.fromTo(
                    ".verify-check",
                    { scale: 0.4, opacity: 0 },
                    { scale: 1, opacity: 1, duration: 0.6, ease: "back.out(1.7)" }
                );
                gsap.fromTo(
                    ".verify-copy",
                    { y: 10, opacity: 0 },
                    { y: 0, opacity: 1, duration: 0.45, delay: 0.15, ease: EASE.out }
                );
            });
        },
        { scope: scopeRef, dependencies: [isSuccess] }
    );

    useEffect(() => {
        if (!initialized || user || attemptedRef.current) return undefined;
        attemptedRef.current = true;

        let timer;
        const bootstrap = async () => {
            const result = await handleGetMe();
            if (result?.user) {
                setPhase("success");
                timer = setTimeout(() => navigate("/", { replace: true }), REDIRECT_DELAY);
            } else {
                setPhase("error");
            }
        };
        bootstrap();

        return () => clearTimeout(timer);
    }, [initialized, user, handleGetMe, navigate]);

    return (
        <section className="relative flex min-h-screen items-center justify-center overflow-hidden bg-void px-4">
            <AuroraBackground />
            <div ref={scopeRef} className="relative z-10 w-full max-w-md text-center">
                <div className="mb-6 flex justify-center">
                    <div className="relative">
                        <div className="absolute inset-0 rounded-2xl bg-[#F4F3EF]/10 blur-xl" aria-hidden="true" />
                        <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl border border-white/[0.10] bg-[#111419] shadow-panel">
                            <BulldogLogo className="h-11 w-11 text-[#F4F3EF]" animated />
                        </div>
                    </div>
                </div>

                {isSuccess && (
                    <>
                        <div className="verify-check mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-full border border-[#F59E0B]/30 bg-[#F59E0B]/10">
                            <Check className="h-7 w-7 text-[#F59E0B]" aria-hidden="true" />
                        </div>
                        <div className="verify-copy">
                            <h1 className="text-2xl font-semibold tracking-tight text-[#F4F3EF]">
                                Email verified
                            </h1>
                            <p className="mt-3 text-sm leading-relaxed text-[#A1A1AA]">
                                {status === "already"
                                    ? "This address was already confirmed — you're good to go."
                                    : "Your account is active. Welcome to OI."}
                                {!user && " Taking you to your dashboard…"}
                            </p>
                        </div>
                        <Link
                            to="/"
                            className="mt-6 inline-flex h-11 cursor-pointer items-center justify-center rounded-xl bg-[#F4F3EF] px-6 text-sm font-semibold text-[#08090B] transition-colors hover:bg-white"
                        >
                            Continue to OI
                        </Link>
                    </>
                )}

                {phase === "error" && (
                    <>
                        <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-full border border-[#EF4444]/30 bg-[#EF4444]/10">
                            <MailWarning className="h-7 w-7 text-[#EF4444]" aria-hidden="true" />
                        </div>
                        <h1 className="text-2xl font-semibold tracking-tight text-[#F4F3EF]">
                            Couldn&apos;t confirm your session
                        </h1>
                        <p className="mt-3 text-sm leading-relaxed text-[#A1A1AA]">
                            The verification link may have expired. Sign in, and we&apos;ll prompt you to
                            verify again if needed.
                        </p>
                        <Link
                            to="/login"
                            className="mt-6 inline-flex h-11 cursor-pointer items-center justify-center rounded-xl border border-white/[0.10] px-6 text-sm font-medium text-[#F4F3EF] transition-colors hover:border-white/[0.18] hover:bg-white/[0.045]"
                        >
                            Back to sign in
                        </Link>
                    </>
                )}

                {phase === "checking" && !isSuccess && (
                    <>
                        <h1 className="text-2xl font-bold tracking-tight text-primary">
                            Verifying your email
                        </h1>
                        <p className="mt-3 text-sm text-secondary">One moment…</p>
                    </>
                )}
            </div>
        </section>
    );
};

export default VerifyEmailSuccess;
