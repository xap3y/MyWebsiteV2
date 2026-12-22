import { Icon } from "@iconify/react";
import type { ProjectStats as Stats } from "@/types/project";

const relative = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

function timeAgo(iso: string) {
    const days = Math.max(0, Math.floor((Date.now() - Date.parse(iso)) / 86_400_000));
    if (days < 30) return relative.format(-days, "day");
    if (days < 365) return relative.format(-Math.floor(days / 30), "month");
    return relative.format(-Math.floor(days / 365), "year");
}

const count = (n: number) => n.toLocaleString("en-US");

export default function ProjectStats({ stats, detailed = false }: { stats?: Stats; detailed?: boolean }) {
    if (!stats) return null;

    const sources = [
        stats.spigot !== undefined && `SpigotMC ${count(stats.spigot)}`,
        stats.modrinth !== undefined && `Modrinth ${count(stats.modrinth)}`,
    ].filter(Boolean);
    const breakdown = sources.join(" · ");

    if (!sources.length && !stats.stars && !stats.pushedAt) return null;

    return (
        <ul className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-white/50">
            {sources.length > 0 && (
                <li className="flex items-center gap-1" title={breakdown}>
                    <Icon icon="mdi:download" width={14} height={14} aria-hidden="true" className="text-emerald-400" />
                    {count((stats.spigot ?? 0) + (stats.modrinth ?? 0))} downloads
                    {detailed && <span className="text-white/30">({breakdown})</span>}
                </li>
            )}
            {!!stats.stars && (
                <li className="flex items-center gap-1">
                    <Icon icon="mdi:star" width={14} height={14} aria-hidden="true" className="text-yellow-400" />
                    {count(stats.stars)} {stats.stars === 1 ? "star" : "stars"}
                </li>
            )}
            {stats.pushedAt && (
                <li className="flex items-center gap-1" title={new Date(stats.pushedAt).toLocaleString()}>
                    <Icon icon="mdi:source-commit" width={14} height={14} aria-hidden="true" />
                    Updated {timeAgo(stats.pushedAt)}
                </li>
            )}
        </ul>
    );
}
