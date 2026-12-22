import {Navigation} from "@/components/navigation";
import React from "react";
import {Metadata} from "next";
import RouletteGame from "@/app/minigames/roulette/client";
import { minigames } from "@/util/minigames";

export const metadata: Metadata = {
    title: "@XAP3Y - Roulette",
    description: minigames.find((game) => game.slug === "roulette")?.description,
}

export default function RoulettePage() {

    return (
        <>
            <Navigation animations={false} value={"minigames"} back={true} />
            <RouletteGame />
        </>
    )
}