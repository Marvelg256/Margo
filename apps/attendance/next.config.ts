export default {
  // Keep Next's file tracing and Turbopack watch scope inside this app. The
  // parent user profile has an unrelated package.json/workspace file.
  outputFileTracingRoot: process.cwd(),
  turbopack: { root: process.cwd() },
  poweredByHeader: false,
  async headers() {
    return [{ source: '/:path*', headers: [
      {key:'Referrer-Policy',value:'no-referrer'},
      {key:'X-Content-Type-Options',value:'nosniff'},
      {key:'X-Frame-Options',value:'DENY'},
      {key:'Permissions-Policy',value:'camera=(self), microphone=(), geolocation=()'}
    ]}];
  }
};
