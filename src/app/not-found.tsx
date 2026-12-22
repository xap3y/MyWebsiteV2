import type { Metadata } from "next";
import Link from "next/link";
import { Navigation } from "@/components/navigation";

export const metadata: Metadata = {
    title: "@XAP3Y - Page not found",
};

export default function NotFound() {
    return (
        <>
            <Navigation animations={false} />

            <main className="animate-fadeBlur mt-32 flex flex-col items-center px-4 text-center">
                <p className="font-source-code-pro text-7xl font-bold text-yellow-100">404</p>
                <h1 className="mt-4 text-2xl font-bold">Page not found</h1>
                <p className="mt-2 text-white/50">This page does not exist or has been moved.</p>
                <Link
                    href="/"
                    className="box-primary mt-8 px-5 py-3 transition-colors hover:border-white/20 focus-visible:border-white/20 focus-visible:outline-none"
                >
                    Back home
                </Link>
            </main>
        </>
    );
}
