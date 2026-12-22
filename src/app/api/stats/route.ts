import { NextResponse } from "next/server";
import { projects } from "@/util/projects";
import type { ProjectStats } from "@/types/project";

// One refresh an hour for all visitors, far below every API's rate limit.
export const revalidate = 3600;

async function getJson(url: string) {
    const res = await fetch(url, {
        headers: { "User-Agent": "MyWebsiteV2" },
        signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) throw new Error(`${res.status} ${url}`);
    return res.json();
}

// A failed source is left out instead of breaking the others.
async function optional<T>(load: Promise<T>): Promise<T | undefined> {
    try {
        return await load;
    } catch (e) {
        console.error("[stats]", e);
        return undefined;
    }
}

export async function GET() {
    const slugs = projects.flatMap((p) => p.modrinth ?? []);

    const [repos, mods, spigot] = await Promise.all([
        // shortcut: reads the first 100 repos only, paginate once the profile has more
        optional<{ name: string; stargazers_count: number; pushed_at: string }[]>(
            getJson("https://api.github.com/users/xap3y/repos?per_page=100&sort=pushed")
        ),
        optional<{ slug: string; downloads: number }[]>(
            getJson(`https://api.modrinth.com/v2/projects?ids=${encodeURIComponent(JSON.stringify(slugs))}`)
        ),
        Promise.all(
            projects.map((p) =>
                p.spigot
                    ? optional<{ stats: { downloads: number | string } }>(
                        getJson(`https://api.spigotmc.org/simple/0.2/index.php?action=getResource&id=${p.spigot}`)
                    )
                    : undefined
            )
        ),
    ]);

    const stats: Record<string, ProjectStats> = {};
    projects.forEach((p, i) => {
        const repo = repos?.find((r) => r.name === p.github);
        const spigotDownloads = Number(spigot[i]?.stats?.downloads);
        stats[p.name] = {
            stars: repo?.stargazers_count,
            pushedAt: repo?.pushed_at,
            modrinth: mods?.find((m) => m.slug === p.modrinth)?.downloads,
            spigot: Number.isFinite(spigotDownloads) ? spigotDownloads : undefined,
        };
    });

    return NextResponse.json(stats);
}
