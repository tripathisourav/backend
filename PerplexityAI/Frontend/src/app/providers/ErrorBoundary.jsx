import { Component } from "react";
import BulldogLogo from "../../components/brand/BulldogLogo";

/** Catches render errors anywhere below it and offers a reload. */
class ErrorBoundary extends Component {
    constructor(props) {
        super(props);
        this.state = { error: null };
        this.handleReload = this.handleReload.bind(this);
    }

    static getDerivedStateFromError(error) {
        return { error };
    }

    componentDidCatch(error, info) {
        console.error("[Oi] Unhandled UI error", error, info?.componentStack);
    }

    handleReload() {
        window.location.reload();
    }

    render() {
        const { error } = this.state;

        if (error) {
            return (
                <div className="flex min-h-screen flex-col items-center justify-center bg-void px-4 text-center text-primary">
                    <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-danger/40 bg-danger/10">
                        <BulldogLogo className="h-11 w-11" />
                    </div>
                    <h1 className="text-2xl font-bold tracking-tight">Oi hit a snag</h1>
                    <p className="mt-3 max-w-sm text-sm leading-relaxed text-secondary">
                        Something broke while rendering this page. Reload to try again.
                    </p>
                    <p className="mt-3 max-w-md font-mono text-[11px] break-words text-muted">
                        {error.message}
                    </p>
                    <button
                        type="button"
                        onClick={this.handleReload}
                        className="mt-7 inline-flex h-11 items-center justify-center rounded-xl bg-gradient-to-r from-cyan-400 to-blue-600 px-6 text-sm font-semibold text-black transition-opacity hover:opacity-90"
                    >
                        Reload the app
                    </button>
                </div>
            );
        }

        return this.props.children;
    }
}

export default ErrorBoundary;
