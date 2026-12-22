import {Navigation} from "@/components/navigation";
import React from "react";
import {Metadata} from "next";
import PlinkoGame from "@/app/minigames/plinko/client";
import { minigames } from "@/util/minigames";

export const metadata: Metadata = {
    title: "@XAP3Y - Plinko",
    description: minigames.find((game) => game.slug === "plinko")?.description,
}

export default function DiceMinigamePage() {

    return (
        <>
            <Navigation animations={false} value={"minigames"} back={true} />
            <PlinkoGame />
        </>
    )
}