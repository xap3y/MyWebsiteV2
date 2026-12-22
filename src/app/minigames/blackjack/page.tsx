import {Navigation} from "@/components/navigation";
import React from "react";
import BlackJack from "@/app/minigames/blackjack/client";
import {Metadata} from "next";
import { minigames } from "@/util/minigames";

export const metadata: Metadata = {
    title: "@XAP3Y - BlackJack",
    description: minigames.find((game) => game.slug === "blackjack")?.description,
}

export default function BlackJackGame() {

    return (
        <>
            <Navigation animations={false} value={"minigames"} back={true} />
            <BlackJack />
        </>
    )
}