import type { Metadata } from "next";
import { Navigation } from "@/components/navigation";
import { lastCarrier } from "@/util/minigames";
import CarrierTerminal from "./terminal";

export const metadata: Metadata = {
    title: `@XAP3Y - ${lastCarrier.name}`,
    description: lastCarrier.description,
};

export default function LastCarrierPage() {
    return (
        <>
            <Navigation animations={false} value="minigames" back />
            <CarrierTerminal />
        </>
    );
}
