import { Resend } from "resend";

let resendClient = null;

function getClient() {
    if (!resendClient) {
        resendClient = new Resend(process.env.RESEND_API_KEY);
    }
    return resendClient;
}

export async function sendEmail({ to, subject, html, text }) {
    try {
        const { data, error } = await getClient().emails.send({
            from: process.env.MAIL_FROM || "OI <onboarding@resend.dev>",
            to: [to],
            subject,
            html,
            text,
        });

        if (error) {
            console.error("Resend error:", error);
            throw new Error(error.message);
        }

        return data;
    } catch (error) {
        console.error("Error sending email:", error.message);
        throw error;
    }
}
