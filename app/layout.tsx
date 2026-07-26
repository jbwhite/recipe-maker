import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Link from "next/link";

const geistSans = Geist({
    variable: "--font-geist-sans",
    subsets: ["latin"],
});

const geistMono = Geist_Mono({
    variable: "--font-geist-mono",
    subsets: ["latin"],
});

export const metadata: Metadata = {
    title: "Recipe Maker 5000",
    description: "Let's make some recipes.",
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html
            lang="en"
            className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
        >
            <body className="min-h-full flex flex-col">
                <div className="flex flex-1 flex-col bg-zinc-50">
                    <main className="flex w-full flex-1 flex-col px-16 py-8 bg-white items-start">
                        {children}
                    </main>
                    <footer className="flex w-full flex-col items-center text-center my-4">
                        <div>
                            <Link href="/">
                                Home
                            </Link>
                        </div>
                    </footer>
                </div>
            </body>
        </html>
    );
}
