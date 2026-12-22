import {ReactNode} from "react";


export interface Project {
    name: string;
    description: string;
    url?: string;
    large_image?: string;
    small_image?: string;
    gallery?: string[];
    tags: string[];
    left_button?: ProjectButton;
    right_button?: ProjectButton;
    github?: string; // repo name under github.com/xap3y
    modrinth?: string; // project slug
    spigot?: number; // SpigotMC resource id
}

export interface ProjectStats {
    stars?: number;
    pushedAt?: string;
    modrinth?: number;
    spigot?: number;
}

export interface ProjectData {
    projects: Project[];
}

export interface ProjectButton {
    label: string;
    href: string;
    text_color?: string;
    bg_color?: string;
    icon?: String;
}