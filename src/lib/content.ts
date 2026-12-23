import { getCollection, type CollectionEntry } from "astro:content";

type Ordered = "articles" | "projects" | "questions" | "services" | "team";

/** All entries of a collection in display order. Astro does not promise an order by itself. */
export async function getOrdered<C extends Ordered>(collection: C): Promise<CollectionEntry<C>[]> {
  const entries = await getCollection(collection);
  return entries.sort((a, b) => a.data.order - b.data.order);
}
