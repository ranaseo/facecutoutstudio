/** One before/after sample. Shared by the public page and the admin. */
export type PortfolioItem = {
  id: string;
  title: string;
  category: string;
  published: boolean;
  beforeImage: string;
  beforeAlt: string;
  afterImage: string;
  afterAlt: string;
  /** What was awkward about the original photo. */
  photo: string;
  /** What was changed. */
  work: string;
  /** Product it was made for, if known. */
  product: string;
};

export const isItemId = (s: string) => /^[a-z0-9]+(-[a-z0-9]+)*$/.test(s) && s.length <= 60;

export const toItemId = (title: string) =>
  title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .slice(0, 50)
    .replace(/^-|-$/g, "");
