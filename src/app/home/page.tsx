import type { Metadata } from "next";
import {Navigation} from "@/components/navigation";
import Home from "@/app/home/client";

export const metadata: Metadata = {
    alternates: { canonical: "/" },
};

export default function Page() {
    return (
        <>
            <Navigation animations={false} back={true} />

            <Home loading={false} />

        </>
    )
}