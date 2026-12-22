import { useRef, useState } from "react";
import { Link } from "react-router";
import { ArrowLeft, MailCheck } from "lucide-react";
import { toast } from "sonner";
import AuthHeader from "../components/AuthHeader";
import AuthLayout from "../components/AuthLayout";
import { Button, Card, Input } from "../../../components/ui";
import { useAuth } from "../hooks/useAuth";
import { useAuthAnimations } from "../hooks/useAuthAnimations";

const PANEL = {
    eyebrow: "Account recovery",
    title: "Locked out?",
    highlight: "Let's fix that",
    subtitle: "Drop your email and we'll send a reset link that expires in one hour.",
    tags: ["Expires in 1 hour", "Single use link", "No password on file shared"],
};

const ForgotPassword = () => {
    const { handleForgotPassword } = useAuth();
    const [email, setEmail] = useState("");
    const [loading, setLoading] = useState(false);
    const [sent, setSent] = useState(false);
    const scopeRef = useRef(null);
    useAuthAnimations(scopeRef);

    const handleSubmit = async (event) => {
        event.preventDefault();
        setLoading(true);
        const result = await handleForgotPassword(email.trim());
        setLoading(false);
        if (result?.success) {
            setSent(true);
            toast.success("Reset link sent. Check your inbox.");
        } else {
            toast.error(result?.message ?? "Could not start the password reset.");
        }
    };

    return (
        <AuthLayout panel={PANEL}>
            <div ref={scopeRef} className="space-y-6">
                <AuthHeader
                    title={sent ? "Check your email" : "Forgot password?"}
                    subtitle={
                        sent
                            ? "The reset link is on its way"
                            : "We'll email you a link to reset it"
                    }
                />

                <Card className="p-6 sm:p-8">
                    {sent ? (
                        <div className="auth-field space-y-4 text-center">
                            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-white/[0.08] bg-[#111419]">
                                <MailCheck className="h-5 w-5 text-[#F59E0B]" aria-hidden="true" />
                            </div>
                            <p className="text-sm leading-relaxed text-[#A1A1AA]">
                                If an account exists for{" "}
                                <span className="font-medium text-[#F4F3EF]">{email.trim()}</span>, a reset
                                link has been sent. Follow it to choose a new password.
                            </p>
                            <Link
                                to="/login"
                                className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-white/[0.10] font-medium text-[#F4F3EF] transition-colors hover:border-white/[0.18] hover:bg-white/[0.045] focus-visible:ring-2 focus-visible:ring-[#38BDF8]/60 focus-visible:outline-none"
                            >
                                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                                Back to sign in
                            </Link>
                        </div>
                    ) : (
                        <form onSubmit={handleSubmit} className="space-y-4">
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
                                <Button type="submit" size="lg" loading={loading} className="w-full">
                                    Send reset link
                                </Button>
                            </div>
                        </form>
                    )}
                </Card>

                <p className="auth-field text-center text-sm text-[#A1A1AA]">
                    Remembered it?{" "}
                    <Link
                        to="/login"
                        className="font-medium text-zinc-300 underline-offset-4 transition-colors hover:text-white hover:underline"
                    >
                        Back to sign in
                    </Link>
                </p>
            </div>
        </AuthLayout>
    );
};

export default ForgotPassword;
