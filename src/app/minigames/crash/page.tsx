import {Navigation} from "@/components/navigation";
import React from "react";
import {Metadata} from "next";
import CrashGame from "@/app/minigames/crash/client";
import { minigames } from "@/util/minigames";

export const metadata: Metadata = {
    title: "@XAP3Y - Crash",
    description: minigames.find((game) => game.slug === "crash")?.description,
}

export default function CrashMinigamePage() {

    return (
        <>
            <Navigation animations={false} value={"minigames"} back={true} />
            <CrashGame />
        </>
    )
}