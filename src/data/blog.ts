import type { ImageMetadata } from "astro";
import coverA from "../assets/65b28a50f69f76ddafb94648_blog-cover-image-1.webp";
import coverB from "../assets/65b3ae0d4045c37d94e4967b_blog-cover-image-2.webp";
import team1 from "../assets/65b26b78d55e2546b6c1f3d4_team-image-1.webp";
import detail2 from "../assets/65b28a63c60c0ad90ff10fc3_blog-post-image-2.webp";
import detail3 from "../assets/65b28a632b2489e8930f47f4_blog-post-image-3.webp";
import type { StorySection } from "./story";

export interface BlogPost {
  slug: string;
  title: string;
  cover: ImageMetadata;
  coverAlt: string;
  /** Search and social summary, at most 160 characters. */
  description: string;
  /** Teaser on the blog overview. */
  excerpt: string;
  images: { src: ImageMetadata; alt: string }[];
  /** Opening of the article, before the first heading. */
  paragraphs: string[];
  sections: StorySection[];
}

export const posts: BlogPost[] = [
  {
    slug: "dry-floral-compositions-guide-to-match-the-interior",
    title: "Dry floral compositions: guide to match the interior",
    cover: coverA,
    coverAlt: "Yellow craspedia stems in a blue glass vase on a sunlit windowsill",
    description:
      "How to choose stems, vessels and a place for a dried arrangement that belongs to the room.",
    excerpt:
      "Dried stems keep their shape for months, so they behave more like an object than a bouquet. Choose them the way you would choose a lamp or a ceramic: for scale, for texture, and for how they look when the light moves across the room.",
    images: [{ src: detail2, alt: "Pampas grass in a tall vase beside a sunlit window" }],
    paragraphs: [
      "Dried arrangements bring texture and shape to an interior without needing to compete with the surrounding materials. A few carefully selected stems can have more presence than a crowded arrangement.",
      "Look to the room's palette first. Muted greens, warm neutrals and organic shapes make it easier for a composition to feel part of the space rather than a separate decoration.",
    ],
    sections: [
      {
        heading: "Start with the vessel",
        paragraphs: [
          "The vase decides how the stems fall. A narrow neck holds two or three branches upright and leaves air between them. A wide bowl needs volume, and quickly looks unfinished without it.",
          "Coloured glass works well near a window, where it throws a soft tint on the sill. In a darker corner, matt ceramic is calmer and hides the stems.",
        ],
      },
      {
        heading: "Work with few materials",
        paragraphs: [
          "Limit yourself to one tall element, one round element and one that fills the space between. For example:",
        ],
        list: [
          "Pampas grass for height and movement.",
          "Craspedia for small, clear points of colour.",
          "Protea or heather for weight low in the arrangement.",
        ],
      },
      {
        heading: "Give it the right place",
        paragraphs: [
          "Keep dried flowers out of direct sun and away from steam, because both make them fade and shed. A bedside table, a sideboard or a deep window recess is a better home than a kitchen worktop. Dust them now and then with a hairdryer on its coolest setting.",
        ],
        link: { href: "/services/furniture-and-appliances-styling", label: "Our styling service" },
      },
    ],
  },
  {
    slug: "concrete-coating-in-interior",
    title: "Concrete coating in interior",
    cover: coverB,
    coverAlt: "Sand-coloured mineral wall finish beside a full-length cream curtain",
    description:
      "What to consider before choosing a concrete-look finish: tone, light, texture and neighbouring materials.",
    excerpt:
      "A mineral finish covers walls and floors without joints or pattern, and lets everything placed in front of it stand out. It is also a finish that shows every decision around it. Here is what we look at before we suggest one.",
    images: [
      { src: detail2, alt: "Pampas grass in a tall vase beside a sunlit window" },
      {
        src: detail3,
        alt: "Round wooden bedside table with proteas in a white vase and a green throw",
      },
    ],
    paragraphs: [
      "A continuous surface can make even a compact room feel composed. Concrete-like finishes offer a restrained backdrop for furnishings, artwork and the play of natural light.",
      "Consider how the material interacts with the rest of the room. Texture, tone and the treatment of adjoining surfaces have a stronger effect than colour alone.",
    ],
    sections: [
      {
        heading: "Look at it in your own light",
        paragraphs: [
          "Grey is rarely neutral. In a north-facing room it can turn blue, and beside oak it can look green. We place large samples against the wall and look at them in the morning, in the afternoon and under the lamps that will actually be used.",
        ],
        link: { href: "/services/lighting-design", label: "Our lighting design service" },
      },
      {
        heading: "Balance it with something soft",
        paragraphs: [
          "A room with only hard surfaces sounds as cold as it looks. Full-length curtains, a wool rug or an upholstered bench absorb sound and give the eye a place to rest.",
        ],
        list: [
          "Linen and wool soften both the light and the acoustics.",
          "Timber adds warmth without adding pattern.",
          "Dark metal gives edges a clear line.",
        ],
      },
      {
        heading: "Ask about edges and upkeep",
        paragraphs: [
          "Corners, skirting and the transition to other floors deserve a drawing before work begins. Ask the applicator which sealer they use, how it behaves near water and how a scratch is repaired. Small variations in tone are part of the material, so ask to see a finished room as well as a sample.",
        ],
      },
    ],
  },
  {
    slug: "meet-theresa-the-new-team-member",
    title: "Meet Theresa, the new team member",
    cover: team1,
    coverAlt: "Portrait of Theresa Jaasma in a red sweater",
    description: "Theresa Jaasma joins the Von Falk studio as interior designer.",
    excerpt:
      "The studio has a new face. Theresa Jaasma joins Natalia and Kristie as an interior designer. That is a good occasion for an introduction, and for explaining how the three of us divide the work on a project from first sketch to last lamp.",
    images: [],
    paragraphs: [
      "Theresa Jaasma is part of the Von Falk interior design team. Our team brings together complementary perspectives on thoughtful interiors.",
      "The studio's work is guided by a shared attention to spatial balance, material choices and details that support everyday life.",
    ],
    sections: [
      {
        heading: "What Theresa will work on",
        paragraphs: [
          "Theresa works on projects from the first conversation onwards: translating a brief into plans, material boards and furniture proposals, and keeping them consistent as a design develops.",
        ],
      },
      {
        heading: "How we work together",
        paragraphs: [
          "Every project has one designer as its regular point of contact, while the others look over their shoulder. In practice that means:",
        ],
        list: [
          "Natalia sets the direction with you and guards it to the end.",
          "Theresa and Kristie develop the layout, the materials and the details.",
          "We review each design together before you see it.",
        ],
      },
      {
        heading: "Say hello",
        paragraphs: [
          "Are you thinking about a new interior, or about one room that does not work yet? Tell us about it through the contact page. There is a good chance that Theresa will be the one to answer.",
        ],
        link: { href: "/contact", label: "Contact us" },
      },
    ],
  },
];
