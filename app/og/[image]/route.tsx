import { blogPosts, getPostBySlug } from "../../blog/_data/posts";
import { renderEffortKeeperOg, renderOg } from "../../_og/og";

// Share images are emitted as real .png files (out/og/<name>.png) so GitHub
// Pages serves them as image/png, which link previews require.
export const dynamic = "force-static";

export function generateStaticParams() {
  return [
    { image: "site.png" },
    { image: "writing.png" },
    { image: "effort-keeper.png" },
    ...blogPosts.map((p) => ({ image: `${p.slug}.png` })),
  ];
}

export async function GET(_: Request, { params }: { params: Promise<{ image: string }> }) {
  const { image } = await params;
  if (image === "effort-keeper.png") return renderEffortKeeperOg();
  if (image === "writing.png") return renderOg("Writing", "miguelbatalha.com");
  const post = getPostBySlug(image.replace(/\.png$/, ""));
  return post
    ? renderOg(post.title, "Writing")
    : renderOg("Head of Product & Strategy at KovaaK Games", "miguelbatalha.com");
}
