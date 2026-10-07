import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Stratifyr",
    short_name: "Stratifyr",
    description: "Build with logic not luck!",
    start_url: "/",
    display: "standalone",
    background_color: "#09090b",
    theme_color: "#09090b",
    icons: [
      { src: "/iconlight.png", sizes: "any", type: "image/png" },
      {
        src: "/icondark.png",
        sizes: "any",
        type: "image/png",
      },
    ],
  };
}
