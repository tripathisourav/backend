import { useRef, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router";
import AuthHeader from "../components/AuthHeader";
import AuthLayout from "../components/AuthLayout";
import { Button, Card, Input, PasswordInput } from "../../../components/ui";
import { useAuth } from "../hooks/useAuth";
import { useAuthAnimations } from "../hooks/useAuthAnimations";

const PANEL = {
    eyebrow: "Welcome back",
    title: "Continue your",
    highlight: "research",
    subtitle: "Every thread, citation, and pinned answer stays put. Sign in and keep digging.",
    tags: ["Live search", "Cited answers", "Pinned threads"],
};

const Login = () => {
    const navigate = useNavigate();
    const { handleLogin, loading, error, user, initialized } = useAuth();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const scopeRef = useRef(null);
    const { logoRef } = useAuthAnimations(scopeRef);

    if (initialized && user) {
        return <Navigate to="/" replace />;
    }

    const handleSubmit = async (event) => {
        event.preventDefault();
        const result = await handleLogin({ email: email.trim(), password });
        if (result?.success) navigate("/", { replace: true });
    };

    return (
        <AuthLayout panel={PANEL}>
            <div ref={scopeRef} className="space-y-6">
                <AuthHeader title="Welcome back" subtitle="Sign in to continue to OI" ref={logoRef} />

                <Card className="p-6 sm:p-8">
                    <form onSubmit={handleSubmit} className="space-y-4">
                        {error && (
                            <p
                                role="alert"
                                className="rounded-xl border border-[#EF4444]/30 bg-[#EF4444]/[0.08] px-4 py-3 text-sm text-[#FCA5A5]"
                            >
                                {error}
                            </p>
                        )}

                        <div className="auth-field">
                            <Input
                                label="Email"
                                type="email"
                                name="email"
                                autoComplete="email"
                                placeholder="you@example.com"
                                value={email}
                                onChange={(event) => setEmail(event.target.value)}
                                required
                            />
                        </div>

                        <div className="auth-field">
                            <PasswordInput
                                label="Password"
                                name="password"
                                placeholder="••••••••"
                                value={password}
                                onChange={(event) => setPassword(event.target.value)}
                                required
                            />
                        </div>

                        <div className="auth-field flex justify-end">
                            <Link
                                to="/forgot-password"
                                className="text-xs font-medium text-zinc-300 underline-offset-4 transition-colors hover:text-white hover:underline"
                            >
                                Forgot password?
                            </Link>
                        </div>

                        <div className="auth-field">
                            <Button type="submit" size="lg" variant="ivory" loading={loading} className="w-full">
                                Sign in
                            </Button>
                        </div>
                    </form>
                </Card>

                <p className="auth-field text-center text-sm text-[#A1A1AA]">
                    Don&apos;t have an account?{" "}
                    <Link
                        to="/register"
                        className="font-medium text-zinc-300 underline-offset-4 transition-colors hover:text-white hover:underline"
                    >
                        Create one
                    </Link>
                </p>
            </div>
        </AuthLayout>
    );
};

export default Login;
