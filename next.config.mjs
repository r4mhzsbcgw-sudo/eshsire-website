/** @type {import('next').NextConfig} */
const nextConfig = {
  ...(process.env.ESHSIRE_STANDALONE === "1" ? { output: "standalone" } : {}),
  images: {
    formats: ["image/webp"],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
  },
  async redirects() {
    return [
      // Retire legacy Russian URLs that previously exposed English-only
      // editions. Send visitors and crawlers to the closest native Russian
      // article or procurement page instead of duplicating the English page.
      {
        source: "/ru/blog/7-mistakes-importing-spc-flooring-from-china",
        destination: "/ru/blog/spc-first-sample-five-checks",
        permanent: true,
      },
      {
        source: "/ru/blog/how-flooring-distributors-can-increase-profit-margins-without-raising-prices",
        destination: "/ru/blog/sebestoimost-spc-optom-do-sklada",
        permanent: true,
      },
      {
        source: "/ru/blog/spc-flooring-quality-control-before-shipment",
        destination: "/ru/blog/spc-before-shipment-qc",
        permanent: true,
      },
      {
        source: "/ru/blog/spc-flooring-factory-price-bulk-container-orders",
        destination: "/ru/blog/spc-carton-pallet-landed-cost",
        permanent: true,
      },
      {
        source: "/ru/blog/what-is-spc-flooring-commercial-projects",
        destination: "/ru/blog/spc-hotel-room-pilot",
        permanent: true,
      },
      {
        source: "/ru/blog/load-40hq-container-spc-flooring-export",
        destination: "/ru/spc-flooring-container-loading",
        permanent: true,
      },
      {
        source: "/ru/blog/how-to-evaluate-an-spc-flooring-supplier-before-your-first-order",
        destination: "/ru/blog/spc-check-test-report-model",
        permanent: true,
      },
      {
        source: "/ru/blog/spc-flooring-container-loading-strategies-that-reduce-import-costs",
        destination: "/ru/mixed-container-spc-flooring-wall-panels",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
