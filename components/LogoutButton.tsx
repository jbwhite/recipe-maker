"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { buttonStyles } from "./button";

export default function LogoutButton() {
    const router = useRouter();
    const [failed, setFailed] = useState(false);

    async function handleLogout() {
        const response = await fetch("/api/auth/logout", { method: "POST" }).catch(() => null);
        setFailed(!response?.ok);
        if (response?.ok) router.refresh();
    }

    return (
        <button type="button" onClick={handleLogout} className={buttonStyles.secondary}>
            {failed ? "Couldn't log out. Try again" : "Log out"}
        </button>
    );
}
