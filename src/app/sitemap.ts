import type { MetadataRoute } from "next";
import { SITE_URL } from "@/util/config";
import { minigames } from "@/util/minigames";

export default function sitemap(): MetadataRoute.Sitemap {
    const games = minigames
        .filter((game) => game.enabled !== false)
        .map((game) => `/minigames/${game.slug}`);

    return ["", "/about", "/projects", "/links", "/minigames", ...games].map((path) => ({
        url: SITE_URL + path,
    }));
}
