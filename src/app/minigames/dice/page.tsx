import {Navigation} from "@/components/navigation";
import React from "react";
import {Metadata} from "next";
import DiceGame from "@/app/minigames/dice/client";
import { minigames } from "@/util/minigames";

export const metadata: Metadata = {
    title: "@XAP3Y - Dice",
    description: minigames.find((game) => game.slug === "dice")?.description,
}

export default function DiceMinigamePage() {

    return (
        <>
            <Navigation animations={false} value={"minigames"} back={true} />
            <DiceGame />
        </>
    )
}