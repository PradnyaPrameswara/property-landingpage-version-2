import type { ImageMetadata } from "astro";
import s1 from "../assets/65e5becd0bc94a2385b5f6ef_services-image-1.webp";
import s2 from "../assets/65e5becd3c69897885b67bc2_services-image-2-v2.webp";
import s3 from "../assets/65b0f4adb16f3335ac8706f6_services-image-3.webp";
import s4 from "../assets/65e5becda2c4d171b7ba627d_services-image-4.webp";
import s5 from "../assets/65b0f4ade3e8909ec34bac58_services-image-5.webp";
import s6 from "../assets/65b0f4ad206196c4fe490811_services-image-6.webp";
import s7 from "../assets/65e5becd102e2387a32aebff_services-image-7.webp";

export interface Service {
  name: string;
  description: string;
  image: ImageMetadata;
  imageAlt: string;
}

export const services: Service[] = [
  {
    name: "Design concept and layout",
    description: "Every project starts with how you live. We measure the space, study the daylight and the way you move through it, and translate that into a floor plan and a clear concept. It becomes the reference for every later decision, from walls to door handles.",
    image: s1,
    imageAlt: "Hands with a steel ruler over floor plans beside a white scale model",
  },
  {
    name: "3D visualisation",
    description: "A drawing asks for imagination. A visualisation shows the room. We model your interior with its real dimensions, materials and light, so you can compare options and change your mind while that still costs nothing more than time.",
    image: s2,
    imageAlt: "Wireframe model of an upholstered armchair",
  },
  {
    name: "Furniture and appliances styling",
    description: "We select furniture and appliances that suit the plan, the palette and your daily routine. Existing pieces can stay when they matter to you. We check proportions, comfort and finish together, so the kitchen, seating and storage read as one interior.",
    image: s3,
    imageAlt: "Green upholstered chair at a white table in front of a flush door",
  },
  {
    name: "Art consultancy",
    description: "Art gives a room its own voice. We help you find work that means something to you, and advise on scale, framing, position and light. Sometimes that is one large canvas. Sometimes it is a small drawing in the right place.",
    image: s4,
    imageAlt: "Green abstract print on a wooden sideboard behind a linen sofa",
  },
  {
    name: "Lighting design",
    description: "Light decides how materials and colours are seen. We plan daylight, general light, task light and accents as layers that work on their own and together, with fittings and switches where you need them, so a room suits a bright morning and a quiet evening.",
    image: s5,
    imageAlt: "Cluster of brass pendant lamps against a green wall",
  },
  {
    name: "Project management",
    description: "A good design needs a careful build. We prepare the planning, align the contractors and suppliers with the drawings, and visit the site to check the details. You have one point of contact and know what happens next, and why.",
    image: s6,
    imageAlt: "Green vintage telephone receiver hanging from its cord",
  },
  {
    name: "Procurement and installation",
    description: "We order what the design specifies, keep track of deliveries and prepare the installation. Furniture is placed, lamps are adjusted and art is hung according to the plan. We finish with a walk through the rooms and note anything that still needs attention.",
    image: s7,
    imageAlt: "Paint roller with sage green paint resting on a tray",
  },
];
