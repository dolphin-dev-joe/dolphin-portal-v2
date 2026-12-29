// Seasonal theme of the public website (GET / PUT site-theme): one record.
export const SITE_THEME_URL = "site-theme";

export const WEBSITE_URL = "https://www.dolphin-laundry-kupang.biz.id";

export type SiteThemeName =
  | "christmas"
  | "imlek"
  | "nyepi"
  | "ramadan"
  | "idul-fitri"
  | "paskah"
  | "idul-adha"
  | "kemerdekaan";

export type SnowIntensity = "light" | "normal" | "heavy";

export interface ISiteThemeForm {
  enabled: boolean;
  theme: SiteThemeName;
  /** Christmas only: how heavy the snow is. */
  intensity: SnowIntensity;
}

export interface ISiteTheme extends ISiteThemeForm {
  /** null until it is saved for the first time. */
  updatedAt: string | null;
}
