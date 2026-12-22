import type { Metadata } from "next";
import {Navigation} from "@/components/navigation";
import About from "@/app/about/client";

export const metadata: Metadata = {
    title: "@XAP3Y - About",
    description: "About XAP3Y: a developer from the Czech Republic. Technologies I work with and how to contact me.",
};

export default function Page() {
    return (
        <>
            <Navigation animations={false} back={true}/>

            <About/>
        </>
    )
}