import { defineCollection, reference, type SchemaContext } from "astro:content";
import { file, glob } from "astro/loaders";
import { z } from "astro/zod";
import { isSitePath, type SitePath } from "@/lib/url";

const text = z.string().trim().min(1);
const order = z.number().int().positive();
/** Used for search results and link previews, which cut off longer texts. */
const description = text.max(160);
const photo = ({ image }: SchemaContext) => z.strictObject({ src: image(), alt: text });
const link = z.strictObject({
  href: z.custom<SitePath>(isSitePath, "Must be a page on this site, such as /contact"),
  label: text,
});

const markdown = (name: string) => glob({ base: `./src/content/${name}`, pattern: "*.md" });
/** A JSON list that is shown in the order it is written. */
const list = (name: string) =>
  file(`./src/content/${name}.json`, {
    parser: (json) =>
      (JSON.parse(json) as Record<string, unknown>[]).map((entry, index) => ({
        ...entry,
        order: index + 1,
      })),
  });

export const collections = {
  projects: defineCollection({
    loader: markdown("projects"),
    schema: (context) =>
      z.strictObject({
        title: text,
        order,
        city: text,
        year: z.number().int(),
        description,
        services: z.array(reference("services")).min(1),
        cover: photo(context),
        photos: z.array(photo(context)).min(1),
      }),
  }),
  services: defineCollection({
    loader: markdown("services"),
    schema: (context) =>
      z.strictObject({
        title: text,
        order,
        description,
        /** Opens the service page and is its summary on the overview. */
        intro: text,
        photo: photo(context),
        /** The question on the FAQ page that fits this service best. */
        question: reference("questions"),
      }),
  }),
  articles: defineCollection({
    loader: markdown("articles"),
    schema: (context) =>
      z.strictObject({
        title: text,
        order,
        description,
        /** Teaser on the blog overview. */
        excerpt: text,
        cover: photo(context),
        photos: z.array(photo(context)).default([]),
        link: link.optional(),
      }),
  }),
  team: defineCollection({
    loader: list("team"),
    schema: (context) =>
      z.strictObject({ id: text, order, name: text, role: text, portrait: photo(context) }),
  }),
  /** Each id is a public anchor, such as /faq#costs. Keep them stable. */
  questions: defineCollection({
    loader: list("questions"),
    schema: z.strictObject({
      id: text,
      order,
      group: text,
      question: text,
      answer: text,
      link: link.optional(),
    }),
  }),
};
