'use client';

import React from "react";
import { Icon } from "@iconify/react";
import { ArrowUpRight } from "lucide-react";
import { Technology } from "@/types/core";

export function TechnologyCard({ label, icon, link }: Technology) {
    const content = (
        <>
            {(icon.startsWith("http") || icon.startsWith("/")) ? (
                <img src={icon} alt="" className="h-5 w-5 shrink-0" />
            ) : (
                <Icon icon={icon} width={20} height={20} className="shrink-0 text-white/80" />
            )}
            <span className="truncate text-sm font-medium">{label}</span>
            {link ? (
                <ArrowUpRight
                    size={14}
                    aria-hidden="true"
                    className="ml-auto shrink-0 text-white/30 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white"
                />
            ) : null}
        </>
    );

    const className = "group box-primary flex items-center gap-3 px-3 py-2.5 select-none";

    return link ? (
        <a
            href={link}
            target="_blank"
            rel="noreferrer"
            className={`${className} transition-colors hover:border-white/20 focus-visible:border-white/20 focus-visible:outline-none`}
        >
            {content}
        </a>
    ) : (
        <div className={className}>{content}</div>
    );
}
