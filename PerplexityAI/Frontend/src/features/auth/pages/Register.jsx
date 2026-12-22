import { useRef, useState } from "react";
import { Link } from "react-router";
import { Mail } from "lucide-react";
import { toast } from "sonner";
import AuthHeader from "../components/AuthHeader";
import AuthLayout from "../components/AuthLayout";
import { Button, Card, Input, PasswordInput } from "../../../components/ui";
import { useAuth } from "../hooks/useAuth";
import { useAuthAnimations } from "../hooks/useAuthAnimations";

const PANEL = {
    eyebrow: "Get started",
    title: "Search the web like",
    highlight: "you mean it",
    subtitle:
        "Oi reads the live internet, cites its sources and keeps the receipts. No fluff, no paywalls.",
    tags: ["No credit card", "Cited sources", "Follow-up questions"],
};

const Register = () => {
    const { handleRegister, handleResendVerification } = useAuth();
    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [resending, setResending] = useState(false);
    const [pendingEmail, setPendingEmail] = useState("");
    const scopeRef = useRef(null);
    const { logoRef } = useAuthAnimations(scopeRef);

    const handleSubmit = async (event) => {
        event.preventDefault();
        setSubmitting(true);
        const result = await handleRegister({
            username: username.trim(),
            email: email.trim(),
            password,
        });
        setSubmitting(false);

        if (result?.success) {
            setPendingEmail(email.trim());
            toast.success("Account created. Check your inbox to verify.");
        } else {
            toast.error(result?.message ?? "Registration failed. Please try again.");
        }
    };

    const handleResend = async () => {
        if (!pendingEmail) return;
        setResending(true);
        const result = await handleResendVerification(pendingEmail);
        setResending(false);
        if (result?.success) {
            toast.success("Verification email resent.");
        } else {
            toast.error(result?.message ?? "Could not resend the verification email.");
        }
    };

    return (
        <AuthLayout panel={PANEL}>
            <div ref={scopeRef} className="space-y-6">
                <AuthHeader title="Create your account" subtitle="Join Oi and start searching" ref={logoRef} />

                <Card className="p-6 shadow-card sm:p-8">
                    {pendingEmail && (
                        <div className="auth-field mb-4 rounded-xl border border-cyan-400/30 bg-cyan-400/[0.07] p-4">
                            <div className="flex items-start gap-3">
                                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300" aria-hidden="true" />
                                <div className="min-w-0 flex-1">
                                    <p className="text-sm font-semibold text-primary">
                                        Verification email sent
                                    </p>
                                    <p className="mt-1 text-xs leading-relaxed text-secondary">
                                        We sent a verification link to{" "}
                                        <span className="text-cyan-300">{pendingEmail}</span>. Click it to
                                        activate your account.
                                    </p>
                                </div>
                                <Button
                                    size="sm"
                                    variant="outline"
                                    loading={resending}
                                    onClick={handleResend}
                                    className="shrink-0"
                                >
                                    Resend email
                                </Button>
                            </div>
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="auth-field">
                            <Input
                                label="Username"
                                name="username"
                                autoComplete="username"
                                placeholder="johndoe"
                                value={username}
                                onChange={(event) => setUsername(event.target.value)}
                                required
                            />
                        </div>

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
                                autoComplete="new-password"
                                placeholder="••••••••"
                                value={password}
                                onChange={(event) => setPassword(event.target.value)}
                                minLength={8}
                                required
                            />
                        </div>

                        <div className="auth-field">
                            <Button type="submit" size="lg" loading={submitting} className="w-full">
                                Create account
                            </Button>
                        </div>
                    </form>
                </Card>

                <p className="auth-field text-center text-sm text-secondary">
                    Already have an account?{" "}
                    <Link
                        to="/login"
                        className="font-semibold text-cyan-400 transition-colors hover:text-cyan-300"
                    >
                        Sign in
                    </Link>
                </p>
            </div>
        </AuthLayout>
    );
};

export default Register;
