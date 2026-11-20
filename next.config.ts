import type { NextConfig } from "next";

const nextConfig: NextConfig = {
    agentRules: false,
    turbopack: {
        root: __dirname,
    },
    outputFileTracingRoot: __dirname,
    images: {
        remotePatterns: [
            {
                protocol: 'https',
                hostname: 'call.xap3y.eu',
                port: '',
                pathname: '/v1/**',
                search: '',
            },
        ],
    },
};

export default nextConfig;
