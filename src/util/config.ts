export const SITE_URL = "https://xap3y.eu";

export const socials = [
    {
        name: "GitHub",
        link: "https://github.com/xap3y",
        icon: "mdi:github",
    },
    {
        name: "Discord",
        link: "https://discordapp.com/users/853316867544449025",
        icon: "logos:discord-icon",
    },
    {
        name: "Mail",
        link: "mailto:e@xap3y.eu",
        icon: "material-symbols:mail",
    }
] satisfies {
    name: string;
    link: string;
    icon: string;
}[];

export const linktree = [
    {
        name: "My site",
        link: "https://xap3y.eu",
        desc: "Portfolio & projects",
        img: "mdi:home",
        color: "#e4e4e7",
    },
    {
        name: "GitHub",
        link: "https://github.com/xap3y",
        desc: "@xap3y",
        img: "mdi:github",
        color: "#e4e4e7",
    },
    {
        name: "Discord",
        link: "https://discordapp.com/users/853316867544449025",
        desc: "@xap3y",
        img: "ic:baseline-discord",
        color: "#5865F2",
    },
    {
        name: "Telegram",
        link: "https://t.me/xap3y",
        desc: "@xap3y",
        img: "ic:baseline-telegram",
        color: "#2AABEE",
    },
    {
        name: "Ko-fi",
        link: "https://ko-fi.com/xap3y",
        desc: "Support my work",
        img: "simple-icons:kofi",
        color: "#FF5E5B",
    },
    {
        name: "SpigotMC",
        link: "https://www.spigotmc.org/members/minecubek.797215/",
        desc: "@Minecubek",
        img: "simple-icons:spigotmc",
        color: "#F59E0B",
    },
    {
        name: "Modrinth",
        link: "https://modrinth.com/user/xap3y",
        desc: "@xap3y",
        img: "simple-icons:modrinth",
        color: "#1BD96A",
    },
    {
        name: "SkyCrypt",
        link: "https://sky.shiiyu.moe/stats/XAP3Y/Raspberry",
        desc: "Stats",
        img: "mdi:graph-box",
        color: "#10b981",
    },
    /*{
        name: "Space",
        link: "https://space.xap3y.eu/user/xap3y",
        desc: "@xap3y",
        img: "token:space",
        color: "#e4e4e7",
    },*/
] satisfies {
    name: string;
    link: string;
    desc?: string;
    img?: string;
    color: string; // brand accent, used for icon and hover
}[];