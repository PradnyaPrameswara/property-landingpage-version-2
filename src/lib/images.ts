import type { ImageMetadata } from "astro";

const BREAKPOINTS = [480, 800, 1200, 1800];

/** Candidate widths for `srcset`, never upscaling beyond the source file. */
export function imageWidths(image: ImageMetadata): number[] {
  return [...BREAKPOINTS.filter((width) => width < image.width), image.width];
}
