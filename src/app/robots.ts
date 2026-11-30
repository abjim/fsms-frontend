import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/services", "/pricing", "/about", "/contact"],
        disallow: ["/admin", "/dashboard", "/provider", "/api", "/payment"],
      },
    ],
  };
}
