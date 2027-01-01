import { redirect } from "next/navigation";
import AuthForm from "@/components/AuthForm";
import { getCurrentUser } from "@/lib/session";

export default async function SignupPage() {
    if (await getCurrentUser()) redirect("/");

    return (
        <div className="mx-auto max-w-md">
            <h1 className="mb-6 text-2xl font-semibold tracking-tight">Sign up</h1>
            <AuthForm mode="signup" />
        </div>
    );
}
