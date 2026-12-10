'use client';

import { linktree } from "@/util/config";
import { Icon } from "@iconify/react";
import { ArrowUpRight } from "lucide-react";
import React from "react";

export default function Links() {
    return (
        <main className="animate-fadeBlur">
            <div className="mx-auto max-w-2xl px-4 sm:px-6 pt-12 pb-16">
                <header className="mb-8 flex items-center gap-4">
                    <img
                        src="/icons/mypfp.png"
                        alt=""
                        width={56}
                        height={56}
                        className="h-14 w-14 rounded-full border-4 border-primary0"
                    />
                    <div>
                        <h1 className="text-2xl font-bold">@XAP3Y</h1>
                        <p className="text-sm text-white/50">Where else you can find me.</p>
                    </div>
                </header>

                <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {linktree.map((link) => (
                        <li key={link.name}>
                            <a
                                href={link.link}
                                target="_blank"
                                rel="noreferrer"
                                draggable={false}
                                style={{ "--accent": link.color } as React.CSSProperties}
                                className="group box-primary flex items-center gap-3 p-4 transition-colors hover:border-[var(--accent)] focus-visible:border-[var(--accent)] focus-visible:outline-none"
                            >
                                {link.img ? (
                                    <Icon
                                        icon={link.img}
                                        width={24}
                                        height={24}
                                        className="shrink-0 text-[var(--accent)]"
                                    />
                                ) : null}

                                <div className="min-w-0 flex-1">
                                    <p className="font-semibold leading-tight">{link.name}</p>
                                    {link.desc ? (
                                        <p className="truncate text-xs text-white/40">{link.desc}</p>
                                    ) : null}
                                </div>

                                <ArrowUpRight
                                    size={16}
                                    aria-hidden="true"
                                    className="shrink-0 text-white/30 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white"
                                />
                            </a>
                        </li>
                    ))}
                </ul>
            </div>
        </main>
    );
}
