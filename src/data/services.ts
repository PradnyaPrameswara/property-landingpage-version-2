import type { ImageMetadata } from "astro";
import type { QuestionId } from "./questions";
import type { StorySection } from "./story";
import { url } from "@/lib/url";
import s1 from "../assets/65e5becd0bc94a2385b5f6ef_services-image-1.webp";
import s2 from "../assets/65e5becd3c69897885b67bc2_services-image-2-v2.webp";
import s3 from "../assets/65b0f4adb16f3335ac8706f6_services-image-3.webp";
import s4 from "../assets/65e5becda2c4d171b7ba627d_services-image-4.webp";
import s5 from "../assets/65b0f4ade3e8909ec34bac58_services-image-5.webp";
import s6 from "../assets/65b0f4ad206196c4fe490811_services-image-6.webp";
import s7 from "../assets/65e5becd102e2387a32aebff_services-image-7.webp";

export type ServiceName =
  | "Design concept and layout"
  | "3D visualisation"
  | "Furniture and appliances styling"
  | "Art consultancy"
  | "Lighting design"
  | "Project management"
  | "Procurement and installation";

export interface Service {
  slug: string;
  name: ServiceName;
  /** Introduction, on the overview and at the top of the service page. */
  description: string;
  /** Search and social summary, at most 160 characters. */
  summary: string;
  story: StorySection[];
  /** The question on the FAQ page that fits this service best. */
  question: QuestionId;
  image: ImageMetadata;
  imageAlt: string;
}

export const services: Service[] = [
  {
    slug: "design-concept-and-layout",
    name: "Design concept and layout",
    summary:
      "A floor plan and a clear concept, based on how you live, as the reference for every later decision.",
    question: "one-room",
    description:
      "Every project starts with how you live. We measure the space, study the daylight and the way you move through it, and translate that into a floor plan and a clear concept. It becomes the reference for every later decision, from walls to door handles.",
    image: s1,
    imageAlt: "Hands with a steel ruler over floor plans beside a white scale model",
    story: [
      {
        heading: "Reading the space",
        paragraphs: [
          "Before we suggest anything, we look at what is there: the measurements, the daylight, the views, and the walls that can or cannot move. We also ask how a normal day looks. Where do you drop your bag, and who gets up first?",
        ],
      },
      {
        heading: "From plan to concept",
        paragraphs: [
          "We usually draw a few layouts and compare them with you. Once the plan is right, we add the concept: a small palette of materials and colours, and one idea that connects the rooms.",
        ],
        list: [
          "A floor plan with furniture to scale.",
          "A palette of materials and colours.",
          "A short description of the idea behind the design.",
        ],
      },
      {
        heading: "Good to know",
        paragraphs: [
          "This service works on its own if you want to realise the interior yourself. It is also the best start for everything that follows.",
        ],
      },
    ],
  },
  {
    slug: "3d-visualisation",
    name: "3D visualisation",
    summary:
      "See your interior with its real dimensions, materials and light before anything is ordered or built.",
    question: "visualisation",
    description:
      "A drawing asks for imagination. A visualisation shows the room. We model your interior with its real dimensions, materials and light, so you can compare options and change your mind while that still costs nothing more than time.",
    image: s2,
    imageAlt: "Wireframe model of an upholstered armchair",
    story: [
      {
        heading: "What we model",
        paragraphs: [
          "We build your rooms digitally from the floor plan, with the true dimensions and the window positions as they are. Then we add the materials from the concept, the furniture and the light.",
        ],
      },
      {
        heading: "What it helps you decide",
        paragraphs: [
          "Images make a conversation easier. You can point at what you like, and at what feels wrong.",
        ],
        list: [
          "Whether a dark wall is calm or heavy in your room.",
          "How much space remains around a table or a sofa.",
          "Which of two materials works better in evening light.",
        ],
      },
      {
        heading: "Good to know",
        paragraphs: [
          "An image shows the intention, and a sample shows the material. We always look at both before a choice is final.",
        ],
      },
    ],
  },
  {
    slug: "furniture-and-appliances-styling",
    name: "Furniture and appliances styling",
    summary:
      "Furniture and appliances that suit the plan, the palette and your daily routine, including pieces you already own.",
    question: "own-furniture",
    description:
      "We select furniture and appliances that suit the plan, the palette and your daily routine. Existing pieces can stay when they matter to you. We check proportions, comfort and finish together, so the kitchen, seating and storage read as one interior.",
    image: s3,
    imageAlt: "Green upholstered chair at a white table in front of a flush door",
    story: [
      {
        heading: "Starting with what you have",
        paragraphs: [
          "We begin with the pieces you want to keep. A chair with a history can set the tone for a room. We measure it, place it in the plan and choose the rest around it.",
        ],
      },
      {
        heading: "Choosing the rest",
        paragraphs: [
          "We look at proportion, comfort and finish together, because a beautiful sofa in the wrong depth will not be used.",
        ],
        list: [
          "Seating and tables that fit the people who use them.",
          "Appliances that disappear into the kitchen, or deserve to be seen.",
          "Fabrics and finishes that suit the wear they will get.",
        ],
      },
      {
        heading: "Good to know",
        paragraphs: [
          "You receive one list with every piece and its place in the plan. You can order from it yourself, or leave the ordering to us.",
        ],
      },
    ],
  },
  {
    slug: "art-consultancy",
    name: "Art consultancy",
    summary:
      "Help with finding art that means something to you, and with its scale, framing, position and light.",
    question: "art",
    description:
      "Art gives a room its own voice. We help you find work that means something to you, and advise on scale, framing, position and light. Sometimes that is one large canvas. Sometimes it is a small drawing in the right place.",
    image: s4,
    imageAlt: "Green abstract print on a wooden sideboard behind a linen sofa",
    story: [
      {
        heading: "Finding your eye",
        paragraphs: [
          "We start with images, not with a shopping list. Which works stay with you, and which do you forget? After a few rounds, a direction becomes visible that is yours and not ours.",
        ],
      },
      {
        heading: "Giving it a place",
        paragraphs: [
          "The same work can look lost on one wall and at home on another. We test positions in the plan before a single hole is drilled.",
        ],
        list: [
          "Scale in relation to the wall and the furniture.",
          "Framing that supports the work.",
          "Light that shows it without harming it.",
        ],
      },
      {
        heading: "Good to know",
        paragraphs: [
          "Art does not have to be bought at once. A room can keep an empty wall until the right work comes along.",
        ],
      },
    ],
  },
  {
    slug: "lighting-design",
    name: "Lighting design",
    summary:
      "Daylight, general light, task light and accents, planned as layers that suit every hour of the day.",
    question: "visualisation",
    description:
      "Light decides how materials and colours are seen. We plan daylight, general light, task light and accents as layers that work on their own and together, with fittings and switches where you need them, so a room suits a bright morning and a quiet evening.",
    image: s5,
    imageAlt: "Cluster of brass pendant lamps against a green wall",
    story: [
      {
        heading: "Light in layers",
        paragraphs: [
          "One bright lamp in the middle of the ceiling flattens a room. We plan several softer sources, each with its own task, and make sure they also look good together.",
        ],
      },
      {
        heading: "Where it belongs",
        paragraphs: [
          "Lighting is easiest to change on paper. That is why we plan it together with the layout, before cables and ceilings are closed.",
        ],
        list: [
          "Task light where you cook, read and work.",
          "Accents on materials with a visible texture.",
          "Switches where your hand expects them.",
        ],
      },
      {
        heading: "Good to know",
        paragraphs: [
          "In a home that is already finished, a lot is possible with floor lamps, table lamps and dimmers alone.",
        ],
      },
    ],
  },
  {
    slug: "project-management",
    name: "Project management",
    summary: "One point of contact who aligns planning, contractors and suppliers with the design.",
    question: "contractors",
    description:
      "A good design needs a careful build. We prepare the planning, align the contractors and suppliers with the drawings, and visit the site to check the details. You have one point of contact and know what happens next, and why.",
    image: s6,
    imageAlt: "Green vintage telephone receiver hanging from its cord",
    story: [
      {
        heading: "One line of communication",
        paragraphs: [
          "Building involves many people who each see one part. We keep the whole in view, answer the questions that come up on site, and tell you what we need from you and when.",
        ],
      },
      {
        heading: "What we look after",
        paragraphs: [
          "The drawings are the agreement. During the build we compare the work with them, and solve differences while they are still small.",
        ],
        list: [
          "A planning that shows what depends on what.",
          "Contact with contractors and suppliers.",
          "Visits to the site to check the details.",
        ],
      },
      {
        heading: "Good to know",
        paragraphs: [
          "You keep making the important decisions. We make sure that they reach you in time, with the information you need.",
        ],
      },
    ],
  },
  {
    slug: "procurement-and-installation",
    name: "Procurement and installation",
    summary: "Ordering, deliveries and placement, down to the last lamp and picture.",
    question: "ordering",
    description:
      "We order what the design specifies, keep track of deliveries and prepare the installation. Furniture is placed, lamps are adjusted and art is hung according to the plan. We finish with a walk through the rooms and note anything that still needs attention.",
    image: s7,
    imageAlt: "Paint roller with sage green paint resting on a tray",
    story: [
      {
        heading: "From list to delivery",
        paragraphs: [
          "We turn the design into orders, check them against the drawings and keep track of what arrives when. If a product is no longer available, we suggest an alternative that respects the design.",
        ],
      },
      {
        heading: "The last days",
        paragraphs: [
          "Installation is where a design becomes a home. We are there to see that every piece gets its place.",
        ],
        list: [
          "Furniture placed according to the plan.",
          "Lamps adjusted after dark, when it counts.",
          "Art hung at the right height.",
        ],
      },
      {
        heading: "Good to know",
        paragraphs: [
          "We finish with a walk through the rooms together. What still needs attention goes on a list, and the list gets done.",
        ],
      },
    ],
  },
];

export function serviceHref({ slug }: Service): string {
  return url(`/services/${slug}`);
}
