import {Navigation} from "@/components/navigation";
import React from "react";
import {Metadata} from "next";
import CoinFlipGame from "@/app/minigames/coinflip/client";
import { minigames } from "@/util/minigames";

export const metadata: Metadata = {
    title: "@XAP3Y - Coin Flip",
    description: minigames.find((game) => game.slug === "coinflip")?.description,
}

export default function CrashMinigamePage() {

    return (
        <>
            <Navigation animations={false} value={"minigames"} back={true} />
            <CoinFlipGame />
        </>
    )
}