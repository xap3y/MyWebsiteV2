import type { Metadata } from "next";
import {Navigation} from "@/components/navigation";
import Projects from "@/app/projects/client";

export const metadata: Metadata = {
    title: "@XAP3Y - Projects",
    description: "Projects by XAP3Y: Space file hosting, the XaGUI Minecraft menu API, Minecraft plugins and web tools.",
};

export default function Page() {
    return (
        <>
            <Navigation animations={false} />

            <Projects />
        </>
    )
}