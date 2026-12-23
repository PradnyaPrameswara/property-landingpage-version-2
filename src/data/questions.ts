import type { InternalLink } from "./story";

/** Ids are the public anchors on the FAQ page, such as /faq#costs. Keep them stable. */
export type QuestionId =
  | "start"
  | "brief"
  | "one-room"
  | "one-service"
  | "location"
  | "visualisation"
  | "changes"
  | "own-furniture"
  | "art"
  | "contractors"
  | "ordering"
  | "costs"
  | "duration";

export interface Question {
  id: QuestionId;
  question: string;
  answer: string;
  link?: InternalLink;
}

export const questionGroups: { heading: string; questions: Question[] }[] = [
  {
    heading: "Starting a project",
    questions: [
      {
        id: "start",
        question: "How does a project start?",
        answer:
          "With a conversation. You tell us about the space, how you use it and what you want to change. We ask questions, and then suggest which of our services fit.",
        link: { href: "/contact", label: "Contact us" },
      },
      {
        id: "brief",
        question: "Do I need a brief or a floor plan?",
        answer:
          "No. A few photos and a description are enough for a first conversation. A floor plan helps, even if it is a quick sketch with the main measurements.",
        link: { href: "/visit", label: "What to bring to a first visit" },
      },
      {
        id: "one-room",
        question: "Can you help with only one room?",
        answer:
          "Yes. One room that works well can change how the rest of a home feels. We do look at the adjoining spaces, so that the new room does not become an island.",
        link: { href: "/services/design-concept-and-layout", label: "Design concept and layout" },
      },
      {
        id: "one-service",
        question: "Can I choose a single service?",
        answer:
          "Yes. Some of our projects cover everything from the floor plan to installation. Others need two or three services. You choose what you want to do yourself.",
        link: { href: "/services", label: "All services" },
      },
      {
        id: "location",
        question: "Where do you work?",
        answer:
          "Our studio is in Amsterdam. The projects on this website are in Amsterdam and Groningen. If your home is somewhere else, ask us, and we will tell you honestly whether it is practical.",
        link: { href: "/projects", label: "Our projects" },
      },
    ],
  },
  {
    heading: "Design",
    questions: [
      {
        id: "visualisation",
        question: "Will I see the design before anything is built?",
        answer:
          "Yes. We show floor plans and material samples, and with 3D visualisation you see the rooms with their real dimensions and light. You decide before we continue.",
        link: { href: "/services/3d-visualisation", label: "3D visualisation" },
      },
      {
        id: "changes",
        question: "Can I still change my mind?",
        answer:
          "During the design, yes. That is what the drawings and images are for. Once products are ordered or work has started, a change can affect the costs and the planning. We tell you so before you decide.",
      },
      {
        id: "own-furniture",
        question: "Can I keep my own furniture?",
        answer:
          "Yes, and we encourage it. Tell us which pieces matter to you. We include them in the plan from the start and choose the rest around them.",
        link: {
          href: "/services/furniture-and-appliances-styling",
          label: "Furniture and appliances styling",
        },
      },
      {
        id: "art",
        question: "Do you also help with art?",
        answer:
          "Yes. We help you find work that suits you, and advise on scale, framing, position and light. Work you already own can also get a better place.",
        link: { href: "/services/art-consultancy", label: "Art consultancy" },
      },
    ],
  },
  {
    heading: "Building and costs",
    questions: [
      {
        id: "contractors",
        question: "Do you work with my contractor?",
        answer:
          "We can work with a contractor you already know. With project management, we align the contractors and suppliers with the drawings and are your point of contact.",
        link: { href: "/services/project-management", label: "Project management" },
      },
      {
        id: "ordering",
        question: "Do you order the furniture and materials?",
        answer:
          "We can. We order what the design specifies, follow the deliveries and prepare the installation. If you prefer to order yourself, we give you a list with every piece and its place in the plan.",
        link: {
          href: "/services/procurement-and-installation",
          label: "Procurement and installation",
        },
      },
      {
        id: "costs",
        question: "What does a project cost?",
        answer:
          "That depends on the size of the space, the services you choose and the materials. Mention your budget in your first message. We can then tell you early what is realistic.",
        link: { href: "/contact", label: "Describe your project" },
      },
      {
        id: "duration",
        question: "How long does a project take?",
        answer:
          "A plan for one room takes far less time than a complete renovation, and delivery times differ for each product. We make a planning with you once the scope is clear.",
      },
    ],
  },
];
