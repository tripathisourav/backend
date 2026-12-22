import { Link } from "react-router";
import AuroraBackground from "../../components/brand/AuroraBackground";
import BulldogLogo from "../../components/brand/BulldogLogo";

/** 404 fallback for unknown routes. */
const NotFound = () => (
    <section className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-void px-4 text-center">
        <AuroraBackground />
        <div className="relative z-10 flex flex-col items-center">
            <div className="relative mb-6">
                <div className="absolute inset-0 rounded-2xl bg-[#F4F3EF]/10 blur-xl" aria-hidden="true" />
                <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl border border-white/[0.10] bg-[#111419] shadow-panel">
                    <BulldogLogo className="h-11 w-11 text-[#F4F3EF]" animated />
                </div>
            </div>

            <p className="text-6xl font-semibold tracking-tight text-[#F4F3EF]">404</p>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#A1A1AA]">
                This trail went cold. The page you were sniffing around for doesn&apos;t exist.
            </p>

            <Link
                to="/"
                className="mt-7 inline-flex h-11 cursor-pointer items-center justify-center rounded-xl bg-[#F4F3EF] px-6 text-sm font-semibold text-[#08090B] transition-colors hover:bg-white focus-visible:ring-2 focus-visible:ring-[#38BDF8]/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#07080A] focus-visible:outline-none"
            >
                Back to OI
            </Link>
        </div>
    </section>
);

export default NotFound;
