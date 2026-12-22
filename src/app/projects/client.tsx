'use client';

import React, { useEffect, useMemo, useState } from "react";
import type { ProjectStats } from "@/types/project";
import { projects } from "@/util/projects";
import ProjectCard from "@/components/ProjectCard";
import ProjectModal from "@/components/ProjectModal";

export default function Projects() {
    const [openName, setOpenName] = useState<string | null>(null);
    const [stats, setStats] = useState<Record<string, ProjectStats>>({});

    useEffect(() => {
        fetch("/api/stats")
            .then((res) => (res.ok ? res.json() : {}))
            .then(setStats)
            .catch(() => {}); // cards work without the numbers
    }, []);

    const selectedProject = useMemo(
        () => projects.find((p) => p.name === openName) || null,
        [openName]
    );

    return (
        <main className="animate-fadeBlur">
            <div className="mx-auto max-w-screen-2xl px-4 sm:px-6 pt-12">
                <header className="mb-8">
                    <h1 className="text-3xl font-bold">Projects</h1>
                    <p className="mt-2 text-sm text-white/50">
                        A selection of things I’ve built and maintained.
                    </p>
                </header>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
                    {projects.map((project) => (
                        <ProjectCard
                            key={project.name}
                            project={project}
                            stats={stats[project.name]}
                            onOpen={() => setOpenName(project.name)}
                        />
                    ))}
                </div>

                <div className="mt-16 h-1" />
            </div>

            <ProjectModal
                project={selectedProject}
                stats={selectedProject ? stats[selectedProject.name] : undefined}
                open={!!selectedProject}
                onClose={() => setOpenName(null)}
            />
        </main>
    );
}