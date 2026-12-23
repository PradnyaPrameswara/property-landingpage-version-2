import type { ImageMetadata } from "astro";
import type { ServiceName } from "./services";
import type { StorySection } from "./story";
import cover1 from "../assets/65e5bb637c43cfb3afa4f453_project-cover-1.webp";
import cover2 from "../assets/65e5bb3c355dbdde0cf724f4_project-cover-2.webp";
import cover3 from "../assets/65b14192552090b548b00150_project-cover-3.webp";
import img1 from "../assets/65e5bb327aafbb862b1f815c_project-image-1.webp";
import img2 from "../assets/65b0f9ff77527bf8b98faeed_project-image-2.webp";
import img3 from "../assets/65b0f9ffc025e3d164dacf0f_project-image-3.webp";
import img4 from "../assets/65e5bb53c5912c71a70c6c00_project-image-4.webp";
import img5 from "../assets/65e5bb53e25e798e0e0d5f97_project-image-5.webp";
import img6 from "../assets/65e5bb53991b891927a4155f_project-image-6.webp";
import img7 from "../assets/65e5bb53d1e4ea4c73307190_project-image-7.webp";
import img8 from "../assets/65e5bb533d57a4c9156d7297_project-image-8.webp";
import img9 from "../assets/65e5bb7724df93f488011c41_project-image-9.webp";
import img10 from "../assets/65e5bb773c69897885b4f648_project-image-10.webp";
import img11 from "../assets/65e5bb770c2c1b58bc11c533_project-image-11.webp";

export interface Project {
  slug: string;
  title: string;
  city: string;
  year: string;
  services: ServiceName[];
  cover: ImageMetadata;
  coverAlt: string;
  images: { src: ImageMetadata; alt: string }[];
  /** Search and social summary, at most 160 characters. */
  description: string;
  story: StorySection[];
}

export const projects: Project[] = [
  {
    slug: "nieuwendijk",
    services: ["3D visualisation", "Furniture and appliances styling"],
    title: "Nieuwendijk",
    city: "Amsterdam",
    year: "2022",
    cover: cover1,
    coverAlt: "Round backlit mirror on a rough stone wall above a white basin",
    images: [
      { src: img9, alt: "Low bed with terracotta linen beside a glowing disc lamp" },
      { src: img10, alt: "Black kitchen with a lit worktop and white flowers in ribbed vases" },
      { src: img11, alt: "Terracotta pedestal basin between pale ribbed walls" },
    ],
    description:
      "An Amsterdam interior in dark tones, with terracotta accents, rough stone and light that follows the materials.",
    story: [
      {
        heading: "The idea",
        paragraphs: [
          "Nieuwendijk is an interior for the evening. Walls, joinery and floors stay dark, so the eye goes to a few warm accents: terracotta linen, a disc-shaped lamp, ribbed vases on the kitchen worktop. The palette is small and returns in every room.",
        ],
      },
      {
        heading: "Materials and light",
        paragraphs: [
          "In the bathroom, a round mirror is set against a rough stone surface. The light behind it grazes the relief and makes the wall the centre of the room. Beside it, everything is smooth and quiet.",
          "The kitchen follows the same principle. A strip of light below the cabinets draws a line along the worktop, while the fronts disappear into the background.",
        ],
        list: [
          "Matt black joinery with concealed lighting.",
          "Stone with a visible, irregular surface.",
          "Terracotta as the only strong colour.",
        ],
      },
    ],
  },
  {
    slug: "amethiststraat",
    services: [
      "3D visualisation",
      "Art consultancy",
      "Design concept and layout",
      "Furniture and appliances styling",
      "Lighting design",
      "Procurement and installation",
    ],
    title: "Amethiststraat",
    city: "Groningen",
    year: "2022",
    cover: cover2,
    coverAlt: "Bed with terracotta linen below a dark rock relief",
    images: [
      { src: img4, alt: "Dark living room opening onto a kitchen bar with terracotta stools" },
      { src: img5, alt: "Bedroom seen between tall dark panels, with a lit rock wall behind" },
      { src: img6, alt: "White flowers in red and ochre ribbed vases on dark marble" },
      { src: img7, alt: "Orange shower with a lit niche behind black-framed glass" },
      { src: img8, alt: "Dark marble kitchen island with terracotta bar stools" },
    ],
    description:
      "A Groningen interior where living, cooking and sleeping connect through dark materials and terracotta accents.",
    story: [
      {
        heading: "The idea",
        paragraphs: [
          "For Amethiststraat we designed one continuous interior, from floor plan to the last vase. Living room, kitchen and bedroom look into each other between tall dark panels. You always see a glimpse of the next space, and each keeps its own mood.",
        ],
      },
      {
        heading: "Materials and light",
        paragraphs: [
          "A rock relief above the bed gives the bedroom its character. Light from above brings out every ridge, and soft textiles keep the room comfortable. The kitchen island is finished in dark marble with fine white veins.",
          "The shower is the exception. Behind black-framed glass, floor and walls are a deep orange, with a single lit niche for daily things.",
        ],
        list: [
          "Sight lines between open and private rooms.",
          "Dark marble, rock relief and woven textiles.",
          "Terracotta stools, linen and ceramics as a recurring accent.",
        ],
      },
    ],
  },
  {
    slug: "eerste-jan-steenstraat",
    services: ["3D visualisation", "Design concept and layout", "Lighting design"],
    title: "Eerste Jan Steenstraat",
    city: "Amsterdam",
    year: "2022",
    cover: cover3,
    coverAlt: "Round dining table and rattan chair in front of white louvred shutters",
    images: [
      { src: img1, alt: "Grey and terracotta bed linen in a dark bedroom" },
      { src: img2, alt: "Dark bedroom with a lit wooden shelf niche beside the television" },
      { src: img3, alt: "Wall-hung toilet between pale pink walls with vertical ribs" },
    ],
    description:
      "An Amsterdam interior that contrasts a bright dining room with a dark, sheltered bedroom.",
    story: [
      {
        heading: "The idea",
        paragraphs: [
          "Eerste Jan Steenstraat is about contrast. The dining room is open and bright, with white louvred shutters that filter the sun over a round table. The bedroom is its opposite: dark, enclosed and made for rest.",
        ],
      },
      {
        heading: "Materials and light",
        paragraphs: [
          "Natural textures set the tone in the dining room: a fluted timber table base, a woven chair and a lamp in warm amber. The shutters adjust the light through the day without taking away the view.",
          "In the bedroom, a narrow niche in lit wood breaks the dark wall. Pale pink panels with vertical ribs give the smallest room a rhythm of its own.",
        ],
        list: [
          "Shutters that shape daylight and privacy.",
          "A round table that keeps the room easy to walk through.",
          "Dark walls and warm, low light for the bedroom.",
        ],
      },
    ],
  },
];
