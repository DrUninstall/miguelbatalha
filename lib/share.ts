import type { Metadata } from "next";

/** Sharing metadata for a page with its own card. Next replaces `openGraph` whole, so every field is here. */
export function share(url: string, title: string, description: string, image: string): Metadata {
  return {
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      siteName: "Miguel Batalha",
      url,
      title,
      description,
      images: [{ url: image, width: 1200, height: 630, alt: title }],
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}
