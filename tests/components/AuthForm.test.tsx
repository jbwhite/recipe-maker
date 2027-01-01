// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import AuthForm from "@/components/AuthForm";
import LogoutButton from "@/components/LogoutButton";

const router = { push: vi.fn(), refresh: vi.fn() };
vi.mock("next/navigation", () => ({ useRouter: () => router }));

const fetchMock = vi.fn();
beforeEach(() => {
    router.push.mockReset();
    router.refresh.mockReset();
    fetchMock.mockReset().mockResolvedValue(new Response("{}", { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => vi.unstubAllGlobals());

const field = (label: string) => screen.getByLabelText(label);

describe("AuthForm", () => {
    it("logs in, then goes home and refreshes the header", async () => {
        const user = userEvent.setup();
        render(<AuthForm mode="login" />);
        expect(screen.queryByLabelText("Confirm password")).not.toBeInTheDocument();
        expect(field("Password")).toHaveAttribute("type", "password");

        await user.type(field("Email"), "me@example.com");
        await user.type(field("Password"), "correct horse{enter}");

        expect(fetchMock).toHaveBeenCalledWith("/api/auth/login", expect.objectContaining({
            method: "POST",
            body: JSON.stringify({ email: "me@example.com", password: "correct horse" }),
        }));
        expect(router.push).toHaveBeenCalledWith("/");
        expect(router.refresh).toHaveBeenCalled();
    });

    it("signs up only when both passwords match", async () => {
        const user = userEvent.setup();
        render(<AuthForm mode="signup" />);
        await user.type(field("Email"), "me@example.com");
        await user.type(field("Password"), "correct horse");
        await user.type(field("Confirm password"), "correct hors");
        await user.click(screen.getByRole("button", { name: "Sign up" }));
        expect(screen.getByRole("alert")).toHaveTextContent("The passwords don't match.");
        expect(fetchMock).not.toHaveBeenCalled();

        await user.type(field("Confirm password"), "e{enter}");
        expect(fetchMock).toHaveBeenCalledWith("/api/auth/signup", expect.anything());
        expect(router.push).toHaveBeenCalledWith("/");
    });

    it("shows the server's error and stays on the page", async () => {
        fetchMock.mockResolvedValue(Response.json({ error: "Wrong email or password." }, { status: 401 }));
        const user = userEvent.setup();
        render(<AuthForm mode="login" />);
        await user.type(field("Email"), "me@example.com");
        await user.type(field("Password"), "nope{enter}");

        expect(await screen.findByRole("alert")).toHaveTextContent("Wrong email or password.");
        expect(router.push).not.toHaveBeenCalled();
    });
});

describe("LogoutButton", () => {
    it("logs out and refreshes the page", async () => {
        const user = userEvent.setup();
        render(<LogoutButton />);
        await user.click(screen.getByRole("button", { name: "Log out" }));
        expect(fetchMock).toHaveBeenCalledWith("/api/auth/logout", { method: "POST" });
        expect(router.refresh).toHaveBeenCalled();
    });

    it("says so when logging out fails", async () => {
        fetchMock.mockRejectedValue(new Error("offline"));
        const user = userEvent.setup();
        render(<LogoutButton />);
        await user.click(screen.getByRole("button", { name: "Log out" }));
        expect(await screen.findByRole("button", { name: /Try again/ })).toBeInTheDocument();
        expect(router.refresh).not.toHaveBeenCalled();
    });
});
