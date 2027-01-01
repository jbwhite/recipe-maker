import { redirect } from "next/navigation";
import AuthForm from "@/components/AuthForm";
import { getCurrentUser } from "@/lib/session";

export default async function LoginPage() {
    if (await getCurrentUser()) redirect("/");

    return (
        <div className="mx-auto max-w-md">
            <h1 className="mb-6 text-2xl font-semibold tracking-tight">Log in</h1>
            <AuthForm mode="login" />
        </div>
    );
}
