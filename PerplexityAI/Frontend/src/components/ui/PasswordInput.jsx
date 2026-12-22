import { forwardRef, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Input } from "./Input";

/** Password field with a show/hide toggle. */
export const PasswordInput = forwardRef(function PasswordInput(
    { autoComplete = "current-password", ...props },
    ref
) {
    const [visible, setVisible] = useState(false);

    return (
        <Input
            ref={ref}
            type={visible ? "text" : "password"}
            autoComplete={autoComplete}
            rightAddon={
                <button
                    type="button"
                    onClick={() => setVisible((current) => !current)}
                    aria-label={visible ? "Hide password" : "Show password"}
                    aria-pressed={visible}
                    className="cursor-pointer rounded-lg p-2 text-[#63666E] transition-colors hover:bg-white/[0.045] hover:text-[#F4F3EF] focus-visible:ring-2 focus-visible:ring-[#38BDF8]/60 focus-visible:outline-none"
                >
                    {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
            }
            {...props}
        />
    );
});

export default PasswordInput;
