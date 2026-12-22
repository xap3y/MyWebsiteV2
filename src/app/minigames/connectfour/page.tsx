import {Navigation} from "@/components/navigation";
import React from "react";
import {Metadata} from "next";
import ConnectFourGame from "@/app/minigames/connectfour/client";
import { minigames } from "@/util/minigames";

export const metadata: Metadata = {
    title: "@XAP3Y - Connect Four",
    description: minigames.find((game) => game.slug === "connectfour")?.description,
}

export default function DiceMinigamePage() {

    return (
        <>
            <Navigation animations={false} value={"minigames"} back={true} />
            <ConnectFourGame />
        </>
    )
}