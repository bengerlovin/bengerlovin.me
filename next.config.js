const withBundleAnalyzer = require('@next/bundle-analyzer')({
  enabled: process.env.ANALYZE === 'true',
})

module.exports = withBundleAnalyzer({
  reactStrictMode: true,
  typescript: {
    tsconfigPath: './tsconfig.json'
  },
  async redirects() {
    return [
      {
        source: '/download/resume',
        destination: '/resume/ben-gerlovin-cv-2022.pdf',
        permanent: false,
      },
      {
        source: '/download/cv',
        destination: '/resume/ben-gerlovin-cv-2022.pdf',
        permanent: false,
      },
    ];
  },
});
