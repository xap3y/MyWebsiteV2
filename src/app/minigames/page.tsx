import {Navigation} from "@/components/navigation";
import React from "react";
import Minigames from "@/app/minigames/client";
import {Metadata} from "next";

export const metadata: Metadata = {
    title: "@XAP3Y - Minigames",
    description: "Free browser minigames by XAP3Y: Blackjack, Roulette, Plinko, Mines, Connect4, Tic Tac Toe and a terminal CTF puzzle.",
}

export default function MinigamesPage() {

    return (
        <>
            <Navigation animations={false} redirect={true} />
            <Minigames />
        </>
    )
}