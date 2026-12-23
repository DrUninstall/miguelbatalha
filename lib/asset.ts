/** The address of a file in /public. The base is empty on the site; the preview build sets its own. */
export const asset = (path: string) => `${process.env.NEXT_PUBLIC_ASSET_BASE ?? ""}${path}`;
