import { Link } from "react-router";
import AuroraBackground from "../../components/brand/AuroraBackground";
import BulldogLogo from "../../components/brand/BulldogLogo";

/** 404 fallback for unknown routes. */
const NotFound = () => (
    <section className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-void px-4 text-center">
        <AuroraBackground />
        <div className="relative z-10 flex flex-col items-center">
            <div className="relative mb-6">
                <div className="absolute inset-0 rounded-2xl bg-cyan-400/20 blur-xl" aria-hidden="true" />
                <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl border border-strong/60 bg-elevated shadow-card">
                    <BulldogLogo className="h-11 w-11" animated />
                </div>
            </div>

            <p className="text-6xl font-bold tracking-tight text-primary">404</p>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-secondary">
                This trail went cold. The page you were sniffing around for doesn&apos;t exist.
            </p>

            <Link
                to="/"
                className="mt-7 inline-flex h-11 items-center justify-center rounded-xl bg-gradient-to-r from-cyan-400 to-blue-600 px-6 text-sm font-semibold text-black shadow-lg shadow-cyan-500/20 transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-cyan-400/60 focus-visible:ring-offset-2 focus-visible:ring-offset-void focus-visible:outline-none"
            >
                Back to Oi
            </Link>
        </div>
    </section>
);

export default NotFound;
