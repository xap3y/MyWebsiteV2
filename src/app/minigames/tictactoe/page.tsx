import {Navigation} from "@/components/navigation";
import React from "react";
import {Metadata} from "next";
import TicTacToeGame from "@/app/minigames/tictactoe/client";
import { minigames } from "@/util/minigames";

export const metadata: Metadata = {
    title: "@XAP3Y - TicTacToe",
    description: minigames.find((game) => game.slug === "tictactoe")?.description,
}

export default function DiceMinigamePage() {

    return (
        <>
            <Navigation animations={false} value={"minigames"} back={true} />
            <TicTacToeGame />
        </>
    )
}