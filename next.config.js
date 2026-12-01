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
      // Pages removed in the site cleanup; send old links home
      { source: '/uses', destination: '/', permanent: true },
      { source: '/projects/:path*', destination: '/', permanent: true },
      { source: '/blog/:path*', destination: '/', permanent: true },
    ];
  },
});
