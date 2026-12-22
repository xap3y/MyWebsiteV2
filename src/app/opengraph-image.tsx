import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const alt = "XAP3Y - Developer from the Czech Republic";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpengraphImage() {
    const pfp = await readFile(join(process.cwd(), "public/icons/mypfp.png"), "base64");

    return new ImageResponse(
        (
            <div
                style={{
                    width: "100%",
                    height: "100%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 64,
                    background: "#0A0A0A",
                    color: "#f5f5f5",
                }}
            >
                <img
                    src={`data:image/png;base64,${pfp}`}
                    alt=""
                    width={260}
                    height={260}
                    style={{ borderRadius: 130, border: "8px solid #242424" }}
                />
                <div style={{ display: "flex", flexDirection: "column" }}>
                    <div style={{ fontSize: 112 }}>XAP3Y</div>
                    <div style={{ fontSize: 40, color: "#858585" }}>Developer from the Czech Republic</div>
                    <div style={{ fontSize: 32, color: "#fef9c3", marginTop: 24 }}>xap3y.eu</div>
                </div>
            </div>
        ),
        size
    );
}
