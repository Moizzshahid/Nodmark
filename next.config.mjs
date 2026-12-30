const headers = [
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "no-referrer" },
];
export default {
  headers: async () => [{ source: "/:path*", headers }],
  redirects: async () => [{ source: "/", destination: "/studio/index.html", permanent: false }],
};
