import type { SitePath } from "@/lib/url";

/** A destination on this site. */
export interface InternalLink {
  href: SitePath;
  label: string;
}

/** A headed block of long-form copy, shared by journal articles, projects and services. */
export interface StorySection {
  heading: string;
  paragraphs: string[];
  list?: string[];
  link?: InternalLink;
}
