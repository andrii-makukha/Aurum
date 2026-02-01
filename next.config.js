const createNextIntlPlugin = require("next-intl/plugin");

// Конфиг next-intl лежит в /src/lib/i18n/request.ts
const withNextIntl = createNextIntlPlugin("./src/lib/i18n/request.ts");

/** @type {import('next').NextConfig} */
const nextConfig = {};

module.exports = withNextIntl(nextConfig);