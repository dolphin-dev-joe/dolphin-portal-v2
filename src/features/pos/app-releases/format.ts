import type { IAppRelease } from "./interfaces";

/**
 * Public link anyone can open to download this APK, no login needed.
 * On older builds (Supabase Storage) `?download=` sends it as an attachment
 * with a readable file name. Newer builds (Neon Object Storage) already have
 * a readable file name and the APK content type, so the link is used as is.
 */
export function shareableDownloadUrl(release: Pick<IAppRelease, "fileUrl" | "versionName">) {
  try {
    const url = new URL(release.fileUrl);
    if (!url.pathname.includes("/storage/v1/object/")) return release.fileUrl;
    url.searchParams.set("download", `dolphin-pos-${release.versionName}.apk`);
    return url.toString();
  } catch {
    return release.fileUrl;
  }
}

/** "24,3 MB" */
export function formatMegabytes(bytes: number) {
  return `${(bytes / (1024 * 1024)).toLocaleString("id-ID", { maximumFractionDigits: 1 })} MB`;
}
