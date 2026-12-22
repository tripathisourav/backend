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
    subtitle: "Real-time answers with citations. No fluff, no paywalls.",
    tags: ["Live web search with sources", "Private threads, zero noise", "Fast streaming answers"],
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
                <AuthHeader title="Create your account" subtitle="Join OI and start searching" ref={logoRef} />

                <Card className="p-6 sm:p-8">
                    {pendingEmail && (
                        <div className="auth-field mb-4 rounded-xl border border-white/[0.08] bg-white/[0.03] p-4">
                            <div className="flex items-start gap-3">
                                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#F59E0B]" aria-hidden="true" />
                                <div className="min-w-0 flex-1">
                                    <p className="text-sm font-semibold text-[#F4F3EF]">
                                        Verification email sent
                                    </p>
                                    <p className="mt-1 text-xs leading-relaxed text-[#A1A1AA]">
                                        We sent a verification link to{" "}
                                        <span className="font-medium text-[#F4F3EF]">{pendingEmail}</span>. Click
                                        it to activate your account.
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

                <p className="auth-field text-center text-sm text-[#A1A1AA]">
                    Already have an account?{" "}
                    <Link
                        to="/login"
                        className="font-medium text-zinc-300 underline-offset-4 transition-colors hover:text-white hover:underline"
                    >
                        Sign in
                    </Link>
                </p>
            </div>
        </AuthLayout>
    );
};

export default Register;
