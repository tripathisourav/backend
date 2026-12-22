import { useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { KeyRound } from "lucide-react";
import { toast } from "sonner";
import AuthHeader from "../components/AuthHeader";
import AuthLayout from "../components/AuthLayout";
import { Button, Card, PasswordInput } from "../../../components/ui";
import { useAuth } from "../hooks/useAuth";
import { useAuthAnimations } from "../hooks/useAuthAnimations";

const PANEL = {
    eyebrow: "Choose a new password",
    title: "Fresh keys,",
    highlight: "same kennel",
    subtitle: "Pick something long and unique. Your sessions stay signed in after the reset.",
    tags: ["Minimum 8 characters", "Encrypted at rest", "Logout from settings"],
};

const ResetPassword = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const token = searchParams.get("token") ?? "";
    const { handleResetPassword } = useAuth();
    const [password, setPassword] = useState("");
    const [confirm, setConfirm] = useState("");
    const [loading, setLoading] = useState(false);
    const [formError, setFormError] = useState("");
    const scopeRef = useRef(null);
    useAuthAnimations(scopeRef);

    const handleSubmit = async (event) => {
        event.preventDefault();
        setFormError("");

        if (password.length < 8) {
            setFormError("Use at least 8 characters.");
            return;
        }
        if (password !== confirm) {
            setFormError("Passwords do not match.");
            return;
        }

        setLoading(true);
        const result = await handleResetPassword({ token, password });
        setLoading(false);

        if (result?.success) {
            toast.success("Password updated. Welcome back.");
            navigate("/", { replace: true });
        } else {
            setFormError(result?.message ?? "Could not reset your password.");
        }
    };

    if (!token) {
        return (
            <AuthLayout panel={PANEL}>
                <div className="space-y-6">
                    <AuthHeader title="Invalid reset link" subtitle="That link is missing its token" />
                    <Card className="p-6 text-center sm:p-8">
                        <p className="text-sm leading-relaxed text-[#A1A1AA]">
                            Request a new password reset link and try again.
                        </p>
                        <Link
                            to="/forgot-password"
                            className="mt-5 inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#F4F3EF] text-sm font-semibold text-[#08090B] transition-colors hover:bg-white"
                        >
                            Request a new link
                        </Link>
                    </Card>
                </div>
            </AuthLayout>
        );
    }

    return (
        <AuthLayout panel={PANEL}>
            <div ref={scopeRef} className="space-y-6">
                <AuthHeader title="Set a new password" subtitle="Almost there — pick a strong one" />

                <Card className="p-6 sm:p-8">
                    <form onSubmit={handleSubmit} className="space-y-4">
                        {formError && (
                            <p
                                role="alert"
                                className="rounded-xl border border-[#EF4444]/30 bg-[#EF4444]/[0.08] px-4 py-3 text-sm text-[#FCA5A5]"
                            >
                                {formError}
                            </p>
                        )}

                        <div className="auth-field">
                            <PasswordInput
                                label="New password"
                                name="password"
                                autoComplete="new-password"
                                placeholder="••••••••"
                                value={password}
                                onChange={(event) => setPassword(event.target.value)}
                                required
                            />
                        </div>

                        <div className="auth-field">
                            <PasswordInput
                                label="Confirm password"
                                name="confirmPassword"
                                autoComplete="new-password"
                                placeholder="••••••••"
                                value={confirm}
                                onChange={(event) => setConfirm(event.target.value)}
                                required
                            />
                        </div>

                        <div className="auth-field">
                            <Button type="submit" size="lg" loading={loading} className="w-full">
                                <KeyRound className="h-4 w-4" aria-hidden="true" />
                                Update password
                            </Button>
                        </div>
                    </form>
                </Card>

                <p className="auth-field text-center text-sm text-[#A1A1AA]">
                    Need a new link?{" "}
                    <Link
                        to="/forgot-password"
                        className="font-medium text-zinc-300 underline-offset-4 transition-colors hover:text-white hover:underline"
                    >
                        Request one
                    </Link>
                </p>
            </div>
        </AuthLayout>
    );
};

export default ResetPassword;
