import faqJson from "../../content/faq.json";

export type FaqGroup = {
  id: string;
  title: string;
  intro: string;
  linkUrl: string;
  linkLabel: string;
  /** Answers may contain [label](/link) and price tokens such as {face}. */
  items: { q: string; a: string }[];
};

/** FAQ page groups, edited in content/faq.json. */
export const FAQ_GROUPS: FaqGroup[] = faqJson;

export const FAQ_COUNT = FAQ_GROUPS.reduce((n, g) => n + g.items.length, 0);
