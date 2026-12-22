import AuroraBackground from "../../../components/brand/AuroraBackground";
import ScanPanel from "../../../components/brand/ScanPanel";

/**
 * Two-column auth shell: brand panel on the left (lg+), form card on the right.
 * Collapses to a single centered column on mobile.
 */
const AuthLayout = ({ panel = {}, children }) => (
    <section className="relative min-h-screen overflow-hidden bg-void">
        <AuroraBackground />
        <div className="relative z-10 mx-auto grid min-h-screen w-full max-w-6xl grid-cols-1 lg:grid-cols-[1.05fr_1fr]">
            <ScanPanel {...panel} />
            <div className="flex items-center justify-center px-4 py-12 sm:px-8">
                <div className="w-full max-w-md">{children}</div>
            </div>
        </div>
    </section>
);

export default AuthLayout;
