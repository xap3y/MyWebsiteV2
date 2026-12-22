import type { Metadata } from "next";
import {Navigation} from "@/components/navigation";
import React from "react";


export const metadata: Metadata = {
    robots: { index: false },
};

export default function Page() {

    return (
        <>
            <Navigation animations={false} />
        </>
    )
}