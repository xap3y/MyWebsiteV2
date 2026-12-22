import {Navigation} from "@/components/navigation";
import React from "react";
import {Metadata} from "next";
import MinesGame from "@/app/minigames/mines/client";
import { minigames } from "@/util/minigames";

export const metadata: Metadata = {
    title: "@XAP3Y - Mines",
    description: minigames.find((game) => game.slug === "mines")?.description,
}

export default function DiceMinigamePage() {

    return (
        <>
            <Navigation animations={false} value={"minigames"} back={true} />
            <MinesGame />
        </>
    )
}