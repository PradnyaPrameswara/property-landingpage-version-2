/** A headed block of long-form copy, shared by journal articles and project stories. */
export interface StorySection {
  heading: string;
  paragraphs: string[];
  list?: string[];
}
