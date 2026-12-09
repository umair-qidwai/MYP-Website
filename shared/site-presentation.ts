/** Photos, concise page openings, and the Shop & Rentals section. All output uses editable CMS blocks. */
import type { BlockOf, ButtonRef, ImageRef, PageDoc } from "./blocks";
import type { NavItem } from "./settings";
import { richToText, type RichDoc } from "./richtext";

const text = (...paragraphs: string[]): RichDoc => ({
  type: "doc",
  content: paragraphs.map((value) => ({ type: "paragraph", content: [{ type: "text", text: value }] })),
});
const link = (label: string, href: string, style: ButtonRef["style"] = "primary"): ButtonRef => ({ label, href, style });
const photo = (name: string, alt: string, width = 1280, height = 960): ImageRef => ({ src: `/static/photos/${name}.webp`, alt, width, height });
const placeholder = (name: string, alt: string): ImageRef => ({ src: `/static/placeholders/${name}.svg`, alt, width: 1200, height: 900 });

export const PAGE_IMAGES = {
  community: photo("community", "Young people at MY Project USA’s community mural"),
  volunteers: photo("volunteers", "MY Project USA volunteers at the pantry’s anniversary celebration"),
  pantry: photo("pantry", "Volunteers preparing food at MY Family Pantry", 640, 853),
  clinic: placeholder("clinic", "Placeholder for a Hilltop Free Clinic photograph"),
  meals: placeholder("food", "Placeholder for a meal or café food photograph"),
  climate: placeholder("climate", "Placeholder for a Climate Justice Lab activity photograph"),
  careers: placeholder("careers", "Placeholder for an employment or English class photograph"),
  portrait: placeholder("portrait", "Team portrait placeholder"),
  store: placeholder("store", "Community Store photograph placeholder"),
  rentals: placeholder("rentals", "Event rental venue photograph placeholder"),
  reports: placeholder("reports", "Community impact image placeholder"),
};

export const SHOP_MENU: NavItem = {
  label: "Shop & Rentals",
  href: "/shop",
  children: [
    { label: "Community Store", href: "/store" },
    { label: "Event Rentals", href: "/event-rentals" },
  ],
};

function opening(id: string, heading: string, summary: string, image: ImageRef | undefined, buttons: ButtonRef[]): BlockOf<"hero"> {
  if (!image) return { id, type: "hero", variant: "plain", heading, body: text(summary), buttons };
  return { id, type: "hero", variant: "image", compact: true, heading, body: text(summary), image, buttons };
}
function choices(id: string, heading: string, items: BlockOf<"options">["items"]): BlockOf<"options"> {
  return { id, type: "options", heading, columns: 2, imageStyle: "cover", showFullText: true, items };
}
function card(title: string, summary: string, image: ImageRef, buttons: ButtonRef[]): BlockOf<"options">["items"][number] {
  return { title, doc: text(summary), image, buttons };
}

export function buildCommercePages(): Record<string, PageDoc> {
  return {
    shop: {
      title: "Shop & Rentals",
      seo: { description: "Explore the MY Project USA Community Store and ask about event rentals." },
      blocks: [
        opening("shop-hero", "Shop & rentals", "Find something useful. Plan something special.", PAGE_IMAGES.store, [
          link("Community Store", "/store"),
          link("Event Rentals", "/event-rentals", "secondary"),
        ]),
        choices("shop-choices", "What are you looking for?", [
          card("Community Store", "Ask about pre-loved finds and visiting the Climate Justice Lab.", PAGE_IMAGES.store, [link("Explore the Store", "/store")]),
          card("Event Rentals", "Tell us your date, guest count and what you have in mind.", PAGE_IMAGES.rentals, [
            link("Explore Event Rentals", "/event-rentals"),
          ]),
        ]),
        {
          id: "shop-purpose",
          type: "richText",
          layout: "default",
          doc: text(
            "Our community enterprises connect everyday needs with MY Project USA’s work. The Community Store sits within the Climate Justice Lab’s reuse and donated-goods initiative.",
            "Looking for free food or household support? Visit Get Help for service information and how to take part.",
          ),
        },
        {
          id: "shop-help",
          type: "buttons",
          align: "center",
          buttons: [link("Get Help", "/services", "secondary"), link("Donate Goods", "/cjl-dropoff-locations", "link")],
        },
      ],
    },
    store: {
      title: "Community Store",
      seo: { description: "Ask about Community Store availability and visiting the Climate Justice Lab." },
      blocks: [
        opening("store-hero", "Community Store", "Useful finds. A second life for good things.", PAGE_IMAGES.store, [
          link("Ask About Availability", "mailto:admin4@MYProjectUSA.org"),
          link("Plan a Visit", "#section-store-visit", "secondary"),
        ]),
        {
          id: "store-categories",
          type: "cards",
          heading: "Explore reuse",
          intro: "Contact the team for current availability.",
          style: "photo",
          columns: 3,
          items: [
            { title: "Clothing & textiles", text: "Ask about available items.", image: placeholder("clothing", "Clothing photograph placeholder") },
            { title: "Home & household", text: "Ask about available items.", image: placeholder("homeware", "Household goods photograph placeholder") },
            { title: "Furniture", text: "Ask about available items.", image: placeholder("furniture", "Furniture photograph placeholder") },
          ],
        },
        {
          id: "store-visit",
          type: "richText",
          layout: "default",
          doc: {
            type: "doc",
            content: [
              { type: "heading", attrs: { level: 2 }, content: [{ type: "text", text: "Plan your visit" }] },
              ...text(
                "Visits are by appointment at the Climate Justice Lab, 4004 Fondorf Dr., Columbus, OH 43228.",
                "Email admin4@MYProjectUSA.org before travelling. The team will confirm whether shopping is currently open, what is available, prices and payment options.",
                "The categories above are a preview, not a live inventory. If you need help accessing essential items, ask the team about community distribution.",
              ).content,
            ],
          },
        },
        {
          id: "store-actions",
          type: "buttons",
          align: "center",
          buttons: [link("Arrange a Visit", "mailto:admin4@MYProjectUSA.org"), link("About the Climate Justice Lab", "/climatejustice", "secondary")],
        },
      ],
    },
    "event-rentals": {
      title: "Event Rentals",
      seo: { description: "Contact MY Project USA about event rental availability, pricing and arrangements." },
      blocks: [
        opening("rentals-hero", "Event rentals", "Tell us what you’re planning.", PAGE_IMAGES.rentals, [
          link("Make an Inquiry", "#section-rental-inquiry"),
          link("Call Our Team", "tel:6149050977", "secondary"),
        ]),
        {
          id: "rental-steps",
          type: "cards",
          heading: "Start with the essentials",
          style: "text",
          columns: 3,
          items: [
            { title: "Your event", text: "Share your preferred date and guest count." },
            { title: "Your needs", text: "Tell us about the space, items and accessibility you need." },
            { title: "Your next step", text: "Our team will confirm availability, pricing and arrangements." },
          ],
        },
        {
          id: "rental-inquiry",
          type: "form",
          title: "Ask about event rentals",
          intro: "Send an inquiry. The team will confirm availability and pricing.",
          fields: [
            { id: "name", label: "Full name", type: "text", required: true },
            { id: "email", label: "Email", type: "email", required: true },
            { id: "phone", label: "Phone number", type: "tel", required: false },
            { id: "event", label: "Preferred date, guest count and what you need", type: "textarea", required: true },
          ],
          submitLabel: "Send Rental Inquiry",
          successMessage: "Your rental inquiry has been received. Your event is not booked until the team confirms availability and arrangements.",
          privacyNote: "Please include contact and event details only.",
        },
        {
          id: "rental-details",
          type: "accordion",
          heading: "Before you book",
          items: [
            {
              title: "What can I rent?",
              doc: text("Contact the team about available spaces or items. Venue photographs, capacities and the rental list will be added once confirmed."),
            },
            {
              title: "How do I confirm a booking?",
              doc: text(
                "Sending an inquiry does not reserve a date. Our team must confirm availability, pricing, accessibility, deposit requirements and booking terms first.",
              ),
            },
          ],
        },
      ],
    },
  };
}

/** Pages without a photo of their own get a text header rather than repeating a stock photo used elsewhere. */
const HEADERS: Record<string, { title: string; summary: string; image?: ImageRef; buttons: ButtonRef[] }> = {
  services: {
    title: "Get Help",
    summary: "Food, healthcare and support for your family.",
    image: PAGE_IMAGES.volunteers,
    buttons: [link("Find a Service", "#section-get-help"), link("All Programs", "#section-program-directory", "secondary")],
  },
  about: {
    title: "About MY Project USA",
    summary: "Youth, families and a stronger community.",
    image: PAGE_IMAGES.community,
    buttons: [link("Our Mission", "/vision-mission-goals"), link("Our Impact", "/impact", "secondary")],
  },
  "get-involved": {
    title: "Get involved",
    summary: "Give your time, skills or support.",
    image: PAGE_IMAGES.volunteers,
    buttons: [link("Volunteer", "/volunteer"), link("Partner With Us", "#section-partner", "secondary")],
  },
  impact: {
    title: "Our impact",
    summary: "See what your support makes possible.",
    buttons: [link("Read Our Reports", "#section-impact-reports"), link("Donate", "/donate", "secondary")],
  },
  news: {
    title: "News & events",
    summary: "What’s happening in our community.",
    buttons: [link("Upcoming Events", "/events-2"), link("Subscribe", "/contact-8-1", "secondary")],
  },
  youth: {
    title: "Youth & Family Programs",
    summary: "Learn, lead and grow together.",
    image: PAGE_IMAGES.community,
    buttons: [link("Find a Program", "#section-youth-enrollment"), link("Ask About Joining", "mailto:Youth@MYProjectUSA.org", "secondary")],
  },
  climatejustice: {
    title: "Climate Justice Lab",
    summary: "Reuse, learn and take action.",
    image: PAGE_IMAGES.climate,
    buttons: [link("Get Involved", "#section-climate-next-steps"), link("Donate Goods", "/cjl-dropoff-locations", "secondary")],
  },
  "my-community-cafe": {
    title: "Café & catering",
    summary: "Good food that supports our community.",
    image: PAGE_IMAGES.meals,
    buttons: [link("Menu & Ordering", "#section-cafe-menu"), link("Catering", "#section-catering", "secondary")],
  },
  donate: {
    title: "Donate",
    summary: "Help youth and families thrive.",
    buttons: [link("Give Now", "#section-donation-form"), link("Giving Questions", "mailto:treasurer@myprojectusa.org", "secondary")],
  },
  contacts: {
    title: "Contact us",
    summary: "We’re here to help.",
    buttons: [link("Call Our Team", "tel:6149050977"), link("Email Us", "mailto:info@myprojectusa.org", "secondary")],
  },
  volunteer: {
    title: "Volunteer",
    summary: "Find your way to make a difference.",
    buttons: [link("Find a Role", "#section-volunteer-start"), link("Apply to Volunteer", "/get-involved#section-volunteer-application", "secondary")],
  },
  team: {
    title: "Our team",
    summary: "The people behind our work.",
    buttons: [link("Join Us", "/get-involved"), link("Contact Us", "/contacts", "secondary")],
  },
};

const SERVICE_SUMMARIES = [
  [
    "Walk in. Bring your ID on your first visit to register. No online application is needed.",
    "Tue, Thu & Sat 10 AM–2 PM · Wed 3–7 PM. 3275 Sullivant Ave., Columbus.",
  ],
  ["Free primary care for eligible uninsured adults.", "Request an appointment. The team will confirm your date and visit location."],
  ["Free hot meals, first come, first served. No signup needed.", "Tue–Sat, noon–3 PM at 3275 Sullivant Ave. Call to confirm the current schedule."],
  ["Help with jobs, résumés, interviews and English.", "Email the Pathways team about current classes and enrollment."],
  ["Leadership, wellness and family programs.", "Choose a program and check its registration requirements."],
  ["Ask about available clothing, furniture and household items.", "Contact the Climate Justice Lab to arrange a visit."],
];
/** Link cards that stay text-only: a photo on every card would only repeat the same stock photos. */
const TEXT_CARD_BLOCKS = ["news-explore", "impact-explore", "climate-next-steps", "youth-next-steps", "youth-enrollment", "youth-family"];
const isFiller = (image?: ImageRef) =>
  !!image && (image.src.startsWith("/static/placeholders/") || [PAGE_IMAGES.volunteers.src, PAGE_IMAGES.community.src].includes(image.src));

const SERVICE_PHOTOS = [PAGE_IMAGES.pantry, PAGE_IMAGES.clinic, PAGE_IMAGES.meals, PAGE_IMAGES.careers, PAGE_IMAGES.community, PAGE_IMAGES.climate];

function directoryImage(title = ""): ImageRef {
  if (/clinic/i.test(title)) return PAGE_IMAGES.clinic;
  if (/pantry|market/i.test(title)) return PAGE_IMAGES.pantry;
  if (/café|cafe|kitchen|table/i.test(title)) return PAGE_IMAGES.meals;
  if (/climate|garden/i.test(title)) return PAGE_IMAGES.climate;
  if (/pathways/i.test(title)) return PAGE_IMAGES.careers;
  if (/parent|family|youth|leaders|warriors/i.test(title)) return PAGE_IMAGES.community;
  return PAGE_IMAGES.volunteers;
}

export function refinePresentation(path: string, source: PageDoc): PageDoc {
  const page = structuredClone(source);
  const header = HEADERS[path];
  if (header) {
    const previous = page.blocks[0];
    const updated = opening(previous?.type === "hero" ? previous.id : `visual-hero-${path}`, header.title, header.summary, header.image, header.buttons);
    if (previous?.type === "hero") page.blocks[0] = updated;
    else page.blocks.unshift(updated);
    page.hideTitle = false;
    page.intro = header.summary;
  }
  if (!path && page.blocks[0]?.type === "hero") {
    page.blocks[0].body = text("Protecting youth. Supporting families. Strengthening our community.");
    delete page.blocks[0].eyebrow;
  }
  // Important access information remains on service cards; extended descriptions sit further down.
  const details: BlockOf<"accordion">["items"] = [];
  for (const block of page.blocks) {
    if (block.type === "options") {
      if (
        [
          "visitor-paths",
          "get-help",
          "home-service-preview",
          "home-enterprises",
          "groups",
          "partner",
          "about-explore",
          "program-directory",
          "cafe-menu",
          "cafe-next-steps",
          "youth-next-steps",
          "youth-enrollment",
          "youth-family",
          "climate-next-steps",
          "impact-explore",
          "news-explore",
        ].includes(block.id)
      ) {
        block.imageStyle = "cover";
        block.showFullText = true;
        delete block.intro;
        block.items.forEach((item, index) => {
          if (TEXT_CARD_BLOCKS.includes(block.id)) {
            if (isFiller(item.image)) delete item.image;
          } else item.image ??= directoryImage(item.title);
          if (block.id === "visitor-paths") {
            item.doc = text(
              ["Find food, healthcare and family support.", "Find a role and sign up to help.", "Support the programs you care about."][index] ?? "",
            );
            item.image = [PAGE_IMAGES.pantry, PAGE_IMAGES.volunteers, PAGE_IMAGES.community][index];
            delete item.eyebrow;
          } else if (["get-help", "home-service-preview"].includes(block.id)) {
            if (block.id === "get-help" && item.doc) details.push({ title: item.title || "Service details", doc: structuredClone(item.doc) });
            item.doc = text(...(SERVICE_SUMMARIES[index] ?? []));
            item.image = SERVICE_PHOTOS[index];
            item.eyebrow = ["Walk in", "By appointment", "Walk in", "Contact to enroll", "Program registration", "By appointment"][index];
            if (index === 3) item.buttons[0] = link("Ask About Enrollment", "mailto:Pathways@MYProjectUSA.org");
          } else if (block.id === "program-directory") {
            const firstSentence =
              richToText(item.doc)
                .match(/^.+?[.!?](?:\s|$)/)?.[0]
                ?.trim() || richToText(item.doc);
            item.doc = text(firstSentence);
          } else if (block.id === "cafe-menu") {
            item.doc = text(index === 0 ? "Menu coming soon. Call for today’s options." : "Call the café to arrange an order.");
            item.eyebrow = undefined;
            item.image = PAGE_IMAGES.meals;
          } else if (block.id === "cafe-next-steps") {
            item.doc = text(index === 0 ? "Call about takeout or send a catering inquiry below." : "Visit the Community Table for free meal information.");
          } else if (["groups", "partner", "about-explore", "impact-explore", "news-explore", "home-enterprises"].includes(block.id)) {
            const summary = richToText(item.doc).split(/(?<=[.!?])\s/)[0];
            item.doc = text(summary);
            if (block.id === "about-explore" && index === 0) item.image = PAGE_IMAGES.portrait;
            if (block.id === "home-enterprises" && index === 0) item.image = PAGE_IMAGES.meals;
          }
        });
        if (block.id === "program-directory" && !block.items.some((item) => item.title === "Community Store")) {
          block.items.push(
            {
              ...card("Community Store", "Ask about pre-loved items and visiting the store.", PAGE_IMAGES.store, [link("Explore the Store", "/store")]),
              eyebrow: "Social enterprises",
            },
            {
              ...card("Event Rentals", "Ask about space or items for your next gathering.", PAGE_IMAGES.rentals, [link("Ask About Rentals", "/event-rentals")]),
              eyebrow: "Social enterprises",
            },
          );
        }
      }
    } else if (block.type === "cards" && block.id === "team-profiles") {
      block.style = "photo";
      block.intro = undefined;
      block.items.forEach((item) => {
        item.image = PAGE_IMAGES.portrait;
        item.text = "Name and profile coming soon.";
      });
    } else if (block.type === "form") {
      if (block.id === "clinic-request") {
        block.intro = "Leave your contact details. The clinic team will confirm your next step.";
        block.privacyNote = "Contact and scheduling details only. Please leave out medical information.";
      }
      if (block.id === "volunteer-application") block.intro = "Tell us your interests and availability.";
      if (block.id === "catering") block.intro = "Share your date, guest count and what you need.";
      if (["volunteer-application", "partnership-inquiry", "catering"].includes(block.id)) block.privacyNote = undefined;
    }
  }
  if (path === "services" && details.length && !page.blocks.some((b) => b.id === "service-details")) {
    page.blocks.splice(
      page.blocks.findIndex((b) => b.id === "help-contact"),
      0,
      { id: "service-details", type: "accordion", heading: "More about our services", items: details },
    );
  }
  if (!path) {
    const enterprise = page.blocks.find((b): b is BlockOf<"options"> => b.type === "options" && b.id === "home-enterprises");
    if (enterprise && !enterprise.items.some((item) => item.title === "Shop & Rentals")) {
      enterprise.columns = 3;
      enterprise.items.push(card("Shop & Rentals", "Explore the store or plan your next event.", PAGE_IMAGES.store, [link("Shop & Rentals", "/shop")]));
    }
  }
  return page;
}
