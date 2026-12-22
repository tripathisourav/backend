import { Navigate } from "react-router";
import AuroraBackground from "../../../components/brand/AuroraBackground";
import BulldogLogo from "../../../components/brand/BulldogLogo";
import { useAuth } from "../hooks/useAuth";

/**
 * Gate for authenticated routes.
 * Waits for the session bootstrap (`initialized`) before deciding, which
 * prevents the redirect loop between "/" and "/login".
 */
const Protected = ({ children }) => {
    const { user, initialized } = useAuth();

    if (!initialized) {
        return (
            <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-void">
                <AuroraBackground />
                <div className="relative z-10 flex flex-col items-center gap-5">
                    <div className="relative">
                        <div className="absolute inset-0 rounded-2xl bg-cyan-500/20 blur-xl" aria-hidden="true" />
                        <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl border border-strong/60 bg-elevated shadow-card">
                            <BulldogLogo className="h-11 w-11" animated />
                        </div>
                    </div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-muted">
                        Authenticating
                    </p>
                </div>
            </div>
        );
    }

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    return children;
};

export default Protected;

