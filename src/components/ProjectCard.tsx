'use client';

import { Project, ProjectButton, ProjectStats as Stats } from "@/types/project";
import ProjectStats from "@/components/ProjectStats";
import React from "react";
import { Icon } from "@iconify/react";
import { parseTag } from "@/util/projects";

// One row of tags keeps every card the same height; the modal lists them all.
const MAX_TAGS = 3;

export default function ProjectCard({
    project,
    stats,
    onOpen,
}: {
    project: Project;
    stats?: Stats;
    onOpen: () => void;
}) {
    const { name, tags, description, large_image, left_button, right_button } = project;
    const buttons = [left_button, right_button].filter(Boolean) as ProjectButton[];
    const hidden = (tags?.length ?? 0) - MAX_TAGS;

    return (
        <div
            role="button"
            tabIndex={0}
            onClick={onOpen}
            onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onOpen();
                }
            }}
            className="group box-primary flex h-full cursor-pointer select-none flex-col overflow-hidden transition-colors hover:border-white/20 focus-visible:border-white/20 focus-visible:outline-none"
        >
            {large_image && (
                <div
                    className="h-32 bg-cover bg-center"
                    style={{ backgroundImage: `url(${large_image})` }}
                />
            )}

            <div className="flex flex-1 flex-col p-4">
                <h3 className="font-bold">{name}</h3>

                <p className="mt-1 line-clamp-2 text-sm text-white/50">
                    {description}
                </p>

                {tags?.length > 0 && (
                    <ul className="mt-3 flex items-center gap-1 overflow-hidden">
                        {tags.slice(0, MAX_TAGS).map((tag) => (
                            <li key={tag} className="shrink-0">
                                <TagChip tag={tag} />
                            </li>
                        ))}
                        {hidden > 0 && (
                            <li className="shrink-0 px-1 text-[11px] text-white/40">+{hidden}</li>
                        )}
                    </ul>
                )}

                <ProjectStats stats={stats} />

                <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1 pt-3 text-sm">
                    {buttons.map((b) => (
                        <a
                            key={b.href + b.label}
                            href={b.href}
                            onClick={(e) => e.stopPropagation()}
                            className="inline-flex items-center gap-1.5 whitespace-nowrap text-white/60 transition-colors hover:text-white"
                        >
                            {/* @ts-ignore */}
                            {b.icon && <Icon icon={b.icon} width={16} height={16} />}
                            {b.label}
                        </a>
                    ))}
                    <span className="ml-auto whitespace-nowrap text-xs text-white/30 transition-colors group-hover:text-white/70">
                        Details →
                    </span>
                </div>
            </div>
        </div>
    );
}

export function TagChip({ tag }: { tag: string }) {
    const t = parseTag(tag);
    return t ? (
        <span className="flex items-center gap-1 rounded border border-white/10 bg-white/[0.03] px-1.5 py-0.5 text-[11px] leading-4 text-white/70">
            {t.icon && <Icon icon={t.icon} width={12} height={12} style={{ color: t.color }} className="shrink-0 text-white/70" />}
            {t.label}
        </span>
    ) : (
        <img src={tag} alt="" loading="lazy" draggable={false} className="h-5 w-auto" />
    );
}
