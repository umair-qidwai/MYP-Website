/**
 * Visitor layout modelled on the leadership mockup: short headings, one-line introductions, real photos where
 * they exist and labelled "photo needed" placeholders where they don't. Every section is an editable CMS block.
 *
 * Pages are described as a list of new blocks plus `keep` references to blocks that already exist in the live
 * page (forms, the program directory, team placeholders…), so staff edits to those sections survive the migration.
 */
import type { Block, BlockOf, ButtonRef, ImageRef, PageDoc, RichDoc } from "./blocks";
import { richToText } from "./richtext";
import type { Settings } from "./settings";

// ── Rich text helpers ───────────────────────────────────────────────────────
type Inline = string | { b: string } | { a: string; href: string };
const inline = (parts: Inline[]) =>
  parts.map((p) =>
    typeof p === "string"
      ? { type: "text", text: p }
      : "b" in p
        ? { type: "text", text: p.b, marks: [{ type: "bold" }] }
        : { type: "text", text: p.a, marks: [{ type: "link", attrs: { href: p.href } }] },
  );
const para = (...parts: Inline[]) => ({ type: "paragraph", content: inline(parts) });
const bullets = (...items: Inline[][]) => ({
  type: "bulletList",
  content: items.map((parts) => ({ type: "listItem", content: [para(...parts)] })),
});
const doc = (...content: object[]): RichDoc => ({ type: "doc", content }) as RichDoc;
const text = (...paragraphs: string[]): RichDoc => doc(...paragraphs.map((p) => para(p)));
const btn = (label: string, href: string, style: ButtonRef["style"] = "primary"): ButtonRef => ({ label, href, style });

// ── Images ──────────────────────────────────────────────────────────────────
const wix = (id: string, alt: string, width: number, height: number): ImageRef => ({
  src: `https://static.wixstatic.com/media/${id}/v1/fit/w_2400,h_2400,q_90/file.${id.split(".").pop()}`,
  alt,
  width,
  height,
});
const photo = (name: string, alt: string, width = 1280, height = 960): ImageRef => ({ src: `/static/photos/${name}.webp`, alt, width, height });

export const PHOTOS = {
  mural: photo("community", "Young people gathered in front of a colourful mural that reads “Empower”"),
  volunteers: photo("volunteers", "MY Project USA volunteers in purple shirts at MY Family Pantry’s anniversary celebration"),
  pantry: photo("pantry", "Volunteers preparing food at MY Family Pantry", 640, 853),
  recycling: wix("be0c83_bf807bc27f764519a8c7eeb78d900cb1~mv2.jpg", "Climate Justice Lab youth ambassadors holding “Proud Recyclers” signs", 1600, 1200),
  youthGroup: wix("be0c83_ee7bf02c17e64fa796ba8feae777b7bf~mv2.jpg", "MY Project USA youth leaders at a community event", 1180, 1200),
  cafeBanner: {
    src: "/media/imported/2026/10/m_935c613dfb824778a3ab-be0c83-6b971abdc65648e29cb376ae01c2029a.jpg",
    alt: "MY Community Café: kabobs and gyros, feeding the future",
    width: 2400,
    height: 599,
  },
  svpBanner: {
    src: "/media/imported/2026/10/m_0e9afbbb085c461e8543-be0c83-659d1ec7446349fe91a284aee3e1a922.png",
    alt: "MY Project USA Social Ventures Partnerships banner",
    width: 1920,
    height: 1080,
  },
  // From the Communication shared drive, 2026 (cropped to 4:3, 1600×1200, metadata stripped)
  funRun: photo(
    "fun-run-2026",
    "Children collect medals at the finish line of the 2026 Empower the Future 5K, cheered on by families and volunteers",
    1600,
    1200,
  ),
  youthAwards: photo("youth-awards-2026", "A young honoree holds her award at the 2026 Youth Excellence Awards, alongside MY Project USA leaders", 1600, 1200),
  donationSorting: photo("donation-sorting", "Volunteers sorting donated household items into bins at the Climate Justice Lab", 1600, 1200),
  climateLab: photo("climate-lab-volunteers", "Families and volunteers sorting donated goods at the Climate Justice Lab warehouse", 1600, 1200),
  clinic: photo("clinic-screening", "A volunteer checks a visitor’s temperature and blood pressure at a Hilltop Free Clinic health screening", 1600, 1200),
  // From the old website (2017, the largest copy it kept)
  meals: photo("community-meals", "Volunteers packing hot meals from serving trays for neighbours in need", 960, 720),
  wellnessWarriors: photo("wellness-warriors", "A facilitator leads an icebreaker at a MY Wellness Warriors youth session", 1600, 1200),
  banquet: {
    src: "/media/imported/2026/10/m_68d67d2cf0ef42a6861e-be0c83-91681a2af87545dbb8a36fa3bff73821.jpg",
    alt: "Flyer: MY Project USA Annual Banquet, January 31, 2027",
    width: 1414,
    height: 2000,
  },
  // MY Project USA newsletter: https://myprojectusa.salsalabs.org/spreading-love-and-food
  cafeVolunteers: photo("community-cafe-volunteers", "MY Leaders Lab volunteers pack food at MY Community Café", 1500, 1169),
  // MY Project USA Facebook: https://www.facebook.com/photo/?fbid=1312103191126744
  storeVolunteers: photo("green-future-store-volunteers-2026", "Climate Justice Warriors and volunteers at the Green Future Store warehouse", 1600, 838),
  // MY Project USA Facebook: https://www.facebook.com/photo/?fbid=788631373473931
  eventSpace: photo("hilltop-event-setup", "Guests seated at the Youth for Change Summit at the Hilltop Youth Empowerment Center", 1600, 1200),
  // MY Project USA Facebook: https://www.facebook.com/photo/?fbid=1351342147202848
  clinicVolunteers: photo("hilltop-clinic-volunteers-2026", "Hilltop Free Clinic volunteers gathered for cancer screening outreach", 1536, 838),
  // MY Project USA Facebook: https://www.facebook.com/photo/?fbid=788631463473922
  youthSummit: photo("youth-for-change-summit", "A youth speaker addresses the audience at the Youth for Change Summit", 1600, 1200),
  // MY Project USA LinkedIn: https://www.linkedin.com/posts/my-project-usa_alhamdulillah-the-mind-wellness-summit-activity-7499572195514556416-8U3d
  wellnessParents: photo("wellness-parents-summit-2026", "Community members attend a presentation at the Mind & Wellness Summit: Connecting Generations", 800, 533),
  // MY Family Pantry Facebook: https://www.facebook.com/photo/?fbid=1498198479072221
  pantryProduce: photo("family-pantry-produce-2026", "Two volunteers hold fresh produce at MY Family Pantry", 1600, 1197),
  // MY Project USA Facebook: https://www.facebook.com/photo/?fbid=550524497284621
  youthGarden: photo("hilltop-youth-garden", "Young people tend a raised bed at the Hilltop Youth Garden", 1600, 900),
  // MY Project USA newsletter: https://myprojectusa.salsalabs.org/issas-letter-from-heaven_social
  youthIftar: photo("youth-iftar-at-hilltop", "Young people gather for the first MY Project USA Youth Iftar at the Hilltop Youth Empowerment Center", 1500, 844),
  pathwaysClass: photo("my-pathways-english-class", "Students and volunteers at the first English class held by MY Project USA and Alianza 614 at the Hilltop Youth Empowerment Center", 600, 337),
  // MY Project USA newsletter: https://myprojectusa.salsalabs.org/be-the-hope
  youthLeaders: photo("my-project-youth-leaders", "Young people hold a MY Project USA banner at the Hilltop Youth Empowerment Center", 1354, 732),
  // MY Family Pantry Facebook: https://www.facebook.com/photo/?fbid=1498198489072220
  pantryVolunteer: photo("pantry-volunteer-sorting", "A MY Family Pantry volunteer sorts groceries", 1600, 1198),
  // MY Project USA newsletter: https://myprojectusa.salsalabs.org/spreading-love-and-food
  cafeMealPacking: photo("community-cafe-meal-packing", "MY Leaders Lab volunteers with packed food at MY Community Café", 1500, 1169),
  donationBins: photo("donation-drop-off-bins", "Two outdoor MY Project USA donation bins", 1500, 844),
  // MY Project USA newsletter: https://myprojectusa.salsalabs.org/best-of-2023
  thriftStoreHistory: photo("thrift-store-history", "Archival photos of clothing, rugs and household items at Global Gifts & Thrift", 1500, 844),
  // MY Project USA newsletter: https://myprojectusa.salsalabs.org/a-delicious-adventure
  thriftHousewares: photo("thrift-store-housewares", "Seasonal decorations from MY Project USA’s former Global Gifts & Thrift shop", 1500, 844),
  // MY Project USA Facebook: https://www.facebook.com/photo/?fbid=792356706434731
  hilltopCommunityEvent: photo("hilltop-community-event", "Families gather for an event at the Hilltop Youth Empowerment Center", 1600, 1200),
  // MY Project USA Facebook: https://www.facebook.com/photo/?fbid=1365716749098721
  climateLabOpening: photo("climate-justice-lab-opening", "Youth and community members cut the ribbon at the Climate Justice Lab opening", 1600, 905),
};

/**
 * Photos still to take. Each becomes an SVG in /static/placeholders/needed/ that names what to photograph, so staff
 * can see exactly what belongs there and replace it from the page editor.
 */
export const PHOTO_NEEDS = {
  "cafe-food": { what: "A fresh kabob platter with rice and salad at the café counter", shape: "landscape" },
  "cafe-chicken-kabob": { what: "Chicken kabob platter, close-up", shape: "square" },
  "cafe-seekh-kabob": { what: "Seekh kabob platter, close-up", shape: "square" },
  "cafe-gyro-wrap": { what: "Gyro wrap, close-up", shape: "square" },
  "cafe-chicken-wrap": { what: "Chicken wrap, close-up", shape: "square" },
  "cafe-catering": { what: "Catering trays or a buffet set up at an event", shape: "landscape" },
  clinic: { what: "A volunteer clinician with a patient at the Hilltop Free Clinic (with consent)", shape: "landscape" },
  meals: { what: "Hot meals being served at the Community Table", shape: "landscape" },
  pathways: { what: "An English class or résumé workshop in session", shape: "landscape" },
  "store-front": { what: "Inside the Community Store: racks of clothing and household goods", shape: "landscape" },
  "store-chairs": { what: "Set of wooden dining chairs", shape: "landscape" },
  "store-sofa": { what: "Three-seat sofa", shape: "landscape" },
  "store-kitchen": { what: "Box of kitchen essentials: pots, plates and utensils", shape: "landscape" },
  "store-desk-chair": { what: "Office desk chair", shape: "landscape" },
  "store-coats": { what: "Rack of winter coats", shape: "landscape" },
  "store-toys": { what: "Bundle of children’s toys", shape: "landscape" },
  "rentals-hall": { what: "Event hall set with round tables and chairs", shape: "landscape" },
  "rental-round-tables": { what: "Round banquet tables set for dinner", shape: "landscape" },
  "rental-long-tables": { what: "Rectangular tables arranged for a buffet", shape: "landscape" },
  "rental-chairs": { what: "Rows of event chairs", shape: "landscape" },
  "rental-serving": { what: "Serving trays, chafing dishes and utensils", shape: "landscape" },
  "rental-settings": { what: "Table settings: plates, napkins and décor", shape: "landscape" },
  "goods-donation": { what: "Volunteers sorting donated clothing into bins", shape: "landscape" },
  "youth-garden": { what: "Young people planting or harvesting at the Hilltop Youth Garden", shape: "landscape" },
  "wellness-parents": { what: "Parents and caregivers talking together at a Wellness Parents gathering", shape: "landscape" },
} as const satisfies Record<string, { what: string; shape: "landscape" | "square" }>;

export type PhotoNeed = keyof typeof PHOTO_NEEDS;
export function needed(name: PhotoNeed): ImageRef {
  const { what, shape } = PHOTO_NEEDS[name];
  return {
    src: `/static/placeholders/needed/${name}.svg`,
    alt: `Photo needed: ${what}`,
    width: shape === "square" ? 800 : 1200,
    height: shape === "square" ? 800 : 900,
  };
}

// ── Navigation ──────────────────────────────────────────────────────────────
export const LAYOUT_NAVIGATION: Settings["navigation"] = {
  main: [
    {
      label: "About Us",
      href: "/about",
      children: [
        { label: "Leadership & Board", href: "/about#section-team-profiles" },
        { label: "Partners", href: "/about#section-about-collaborators-b_0001m" },
        { label: "Awards & Recognition", href: "/about#section-about-awards" },
        { label: "Jobs", href: "/about#section-about-jobs" },
        // The four above are sections of /about: indented under it on desktop, left out of the phone menu
        { label: "Impact & Reports", href: "/impact" },
      ],
    },
    {
      label: "Our Programs",
      href: "/services",
      children: [
        { label: "Youth & Family Programs", href: "/youth" },
        { label: "Hilltop Free Clinic", href: "/free-clinic" },
        { label: "Climate Justice Lab", href: "/climatejustice" },
      ],
    },
    {
      label: "Café & Catering",
      href: "/my-community-cafe",
      children: [],
    },
    {
      label: "Shop & Rentals",
      href: "/shop",
      children: [
        { label: "Community Store", href: "/store" },
        { label: "Event Rentals", href: "/event-rentals" },
      ],
    },
    {
      label: "Get Involved",
      href: "/get-involved",
      children: [
        { label: "Volunteer", href: "/volunteer" },
        { label: "Social Venture Partnerships", href: "/ventures" },
        { label: "News & Events", href: "/news" },
      ],
    },
    { label: "Contact Us", href: "/contacts", children: [] },
  ],
};

/** Links to sections that this layout replaces, mapped to their new sections: [page path, old anchor, new anchor]. */
export const ANCHOR_UPDATES: [string, string, string][] = [
  ["services", "#option-get-help-0", "#section-food"],
  ["services", "#option-get-help-1", "#section-healthcare"],
  ["services", "#option-get-help-2", "#section-meals"],
  ["services", "#option-get-help-3", "#section-employment"],
  ["services", "#option-get-help-4", "#section-family"],
  ["services", "#option-get-help-5", "#section-program-directory"],
  ["services", "#section-get-help", "#section-help-start"],
  ["services", "#section-service-details", "#section-help-start"],
  ["my-community-cafe", "#section-cafe-menu", "#section-order"],
  ["my-community-cafe", "#section-cafe-next-steps", "#section-cafe-info"],
  ["store", "#section-store-visit", "#section-store-steps"],
  ["get-involved", "#section-partner", "#section-partnership-inquiry"],
  ["get-involved", "#section-groups", "#section-ways-to-help"],
];

// ── Page model ──────────────────────────────────────────────────────────────
/** Reuse a block already on the live page (by id), optionally changing a few fields. Skipped if it no longer exists. */
export type Keep = { keep: string; set?: Record<string, unknown>; remove?: string[]; stripItemImages?: boolean };
/** Special: turn the board-of-advisors picture sections into one tidy expandable list. */
export type Advisors = { advisors: string; heading: string };
export type LayoutItem = Block | Keep | Advisors;
export type LayoutPage = { title?: string; intro: string; blocks: LayoutItem[] };

/** Page headers carry no small label above the headline: the headline says it plainly. */
const hero = (id: string, heading: string, summary: string, image: ImageRef, buttons: ButtonRef[], compact = true): BlockOf<"hero"> => ({
  id,
  type: "hero",
  variant: "image",
  compact,
  heading,
  body: text(summary),
  image,
  buttons,
});

const split = (
  id: string,
  eyebrow: string,
  heading: string,
  body: RichDoc,
  image: ImageRef | undefined,
  buttons: ButtonRef[],
  imageSide: "left" | "right" = "left",
  tone?: BlockOf<"split">["tone"],
): BlockOf<"split"> => ({ id, type: "split", eyebrow, heading, doc: body, ...(image ? { image } : {}), imageSide, buttons, ...(tone ? { tone } : {}) });

type CatalogItem = BlockOf<"catalog">["items"][number];
const item = (category: string, title: string, rest: Omit<CatalogItem, "category" | "title">): CatalogItem => ({ category, title, ...rest });

// ── Pages ───────────────────────────────────────────────────────────────────
const HOME: LayoutPage = {
  intro: "Free food, healthcare, youth leadership and family support in Columbus, Ohio.",
  blocks: [
    {
      ...hero(
        "home-hero",
        "Protect. Educate. Empower Our Youth.",
        "Free food, healthcare, youth leadership and family support, rooted in the Hilltop community.",
        PHOTOS.funRun,
        [btn("Get Help", "/services"), btn("Donate", "/donate", "secondary")],
        false,
      ),
      highlight: "Empower",
    },
    {
      id: "home-programs",
      type: "options",
      eyebrow: "What we do",
      heading: "Programs that meet families where they are",
      columns: 3,
      imageStyle: "cover",
      showFullText: true,
      items: [
        {
          eyebrow: "Food",
          title: "MY Family Pantry & Mid-Ohio Market",
          doc: text("Free groceries and fresh food. Walk in during market hours."),
          image: PHOTOS.pantry,
          buttons: [btn("Food help", "/services#section-food")],
        },
        {
          eyebrow: "Healthcare",
          title: "Hilltop Free Clinic",
          doc: text("Free primary care for eligible uninsured adults."),
          image: PHOTOS.clinic,
          buttons: [btn("Clinic details", "/free-clinic")],
        },
        {
          eyebrow: "Meals",
          title: "The Community Table",
          doc: text("Free hot meals, first come, first served."),
          image: PHOTOS.meals,
          buttons: [btn("Meal times", "/community-table")],
        },
        {
          eyebrow: "Youth",
          title: "MY Leaders Lab & youth programs",
          doc: text("Leadership, service and wellness for young people."),
          image: PHOTOS.wellnessWarriors,
          buttons: [btn("Youth programs", "/youth")],
        },
        {
          eyebrow: "Environment",
          title: "Climate Justice Lab",
          doc: text("Youth-led reuse, recycling and environmental education."),
          image: PHOTOS.recycling,
          buttons: [btn("Explore the Lab", "/climatejustice")],
        },
        {
          eyebrow: "Jobs & English",
          title: "MY Pathways",
          doc: text("Résumés, interview preparation and English classes."),
          image: PHOTOS.pathwaysClass,
          buttons: [btn("Get started", "/services#section-employment")],
        },
      ],
    },
    { id: "home-all-programs", type: "buttons", align: "center", buttons: [btn("See all programs", "/services#section-program-directory", "secondary")] },
    // The full 11-year figures in coloured tiles, the same section as on the Impact page (the original home section)
    { keep: "b_00004", set: { id: "home-impact", tone: "paper" } },
    {
      id: "home-featured",
      type: "options",
      eyebrow: "What’s happening",
      heading: "Campaigns & events",
      columns: 2,
      imageStyle: "contain",
      showFullText: true,
      items: [
        {
          eyebrow: "Featured campaign",
          title: "Social Ventures Partnership",
          doc: text("Partner with us to build tangible, scalable and replicable outcomes for youth and families."),
          image: PHOTOS.svpBanner,
          buttons: [
            btn("Learn more", "/ventures"),
            btn("Join the partnership", "https://www.zeffy.com/ticketing/92f5eadc-9081-45b1-8525-115344a04cbe", "link"),
          ],
        },
        {
          eyebrow: "Upcoming event · January 31, 2027",
          title: "MY Project USA Annual Banquet",
          doc: text("Celebrate our community, supporters and a year of impact."),
          image: PHOTOS.banquet,
          buttons: [btn("Event details", "/events-2"), btn("All news & events", "/news", "link")],
        },
      ],
    },
    split(
      "home-cafe",
      "Takeout & catering",
      "MY Community Café",
      doc(
        para("Kabobs, gyros, wraps and platters for takeout, plus catering for offices, parties and community events."),
        para("Every order supports MY Project USA’s work on the west side of Columbus."),
      ),
      PHOTOS.cafeMealPacking,
      [btn("See the menu", "/my-community-cafe#section-order"), btn("Catering", "/my-community-cafe#section-catering-intro", "secondary")],
      "right",
      "sand",
    ),
    split(
      "home-climate",
      "Youth-led sustainability",
      "Climate Justice Lab",
      doc(
        para("Our Climate Justice Warriors turn donated goods into opportunity through reuse, recycling and environmental education."),
        para({ b: "Donations by appointment" }, " · 4004 Fondorf Dr., Columbus, OH 43228"),
      ),
      PHOTOS.climateLab,
      [btn("Donate items", "/cjl-dropoff-locations"), btn("Get involved", "/climatejustice", "secondary")],
      "left",
    ),
    {
      id: "home-shop",
      type: "cards",
      eyebrow: "Shop & rent",
      heading: "Support the community while you shop",
      style: "photo",
      columns: 3,
      items: [
        {
          title: "Community Store",
          text: "Furniture, household goods and clothing given a second life.",
          image: PHOTOS.thriftHousewares,
          link: "/store",
          linkLabel: "Browse the store",
        },
        {
          title: "Event Rentals",
          text: "Tables, chairs and serving equipment for your event.",
          image: PHOTOS.hilltopCommunityEvent,
          link: "/event-rentals",
          linkLabel: "Request availability",
        },
        {
          title: "Donate goods",
          text: "Give reusable items through the Climate Justice Lab.",
          image: PHOTOS.donationBins,
          link: "/cjl-dropoff-locations",
          linkLabel: "Donation instructions",
        },
      ],
    },
    {
      id: "home-connect",
      type: "cta",
      heading: "Stay connected",
      text: "Program updates, events and ways to help.",
      buttons: [btn("Subscribe", "/contact-8-1"), btn("News & Events", "/news", "secondary")],
      tone: "brand",
    },
  ],
};

const SERVICES: LayoutPage = {
  intro: "Food, healthcare, jobs and family support. Free for eligible neighbors.",
  blocks: [
    hero("help-hero", "Find free help for your family", "Food, healthcare, jobs and family support. Free for eligible neighbors.", PHOTOS.pantry, [
      btn("Call (614) 905-0977", "tel:6149050977"),
      btn("All programs", "#section-program-directory", "secondary"),
    ]),
    {
      id: "help-start",
      type: "cards",
      eyebrow: "Start here",
      heading: "What do you need help with?",
      style: "text",
      columns: 4,
      items: [
        { title: "Food", text: "Free groceries and hot meals.", link: "#section-food", linkLabel: "See details" },
        { title: "Healthcare", text: "Free clinic for uninsured adults.", link: "#section-healthcare", linkLabel: "See details" },
        { title: "Jobs & English", text: "Résumés, interviews and classes.", link: "#section-employment", linkLabel: "See details" },
        { title: "Youth & family", text: "Programs for young people and parents.", link: "#section-family", linkLabel: "See details" },
      ],
    },
    split(
      "food",
      "Food",
      "MY Family Pantry & Mid-Ohio Market",
      doc(
        para("Free groceries and fresh food for families facing food insecurity, with the Mid-Ohio Food Collective."),
        bullets(
          [{ b: "Hours: " }, "Tue, Thu & Sat 10 AM–2 PM · Wed 3–7 PM"],
          [{ b: "Where: " }, "Hilltop Youth Empowerment Center, 3275 Sullivant Ave."],
          [{ b: "How: " }, "Walk in. Bring your ID on your first visit to register."],
        ),
      ),
      PHOTOS.volunteers,
      [btn("Call the pantry", "tel:6148867849")],
      "left",
    ),
    split(
      "meals",
      "Food",
      "The Community Table & MY Soup Kitchen",
      doc(
        para("Free hot meals for anyone who needs one. No signup. First come, first served."),
        bullets([{ b: "Hours: " }, "Tue–Sat, noon–3 PM (call to confirm)"], [{ b: "Where: " }, "3275 Sullivant Ave., Columbus"]),
      ),
      PHOTOS.meals,
      [btn("Meal details", "/community-table"), btn("Call to confirm", "tel:6149050977", "secondary")],
      "right",
    ),
    split(
      "healthcare",
      "Healthcare",
      "Hilltop Free Clinic",
      doc(
        para("Free preventive and primary care for eligible uninsured adults, supervised by licensed volunteer physicians."),
        bullets(
          [{ b: "When: " }, "Select Saturdays. Request a visit and the team confirms your date."],
          [{ b: "Languages: " }, "English, Arabic, Spanish, French, Somali and Haitian Creole."],
        ),
      ),
      PHOTOS.clinic,
      [btn("Request an appointment", "#section-clinic-request"), btn("Clinic details", "/free-clinic", "secondary")],
      "left",
    ),
    { keep: "clinic-request" },
    split(
      "employment",
      "Jobs & English",
      "MY Pathways",
      doc(
        para("Help with résumés, job applications, interviews, career guidance and conversational English."),
        para("Email the Pathways team about current classes and enrollment."),
      ),
      PHOTOS.pathwaysClass,
      [btn("Email Pathways", "mailto:Pathways@MYProjectUSA.org")],
      "right",
    ),
    split(
      "family",
      "Youth & family",
      "Youth & family support",
      doc(
        para("Leadership, wellness and parenting programs for young people and families."),
        bullets(["MY Leaders Lab & MY Wellness Warriors"], ["Climate Justice Warriors"], ["Wellness Parents"]),
      ),
      PHOTOS.wellnessWarriors,
      [btn("Youth programs", "/youth"), btn("Email the youth team", "mailto:Youth@MYProjectUSA.org", "secondary")],
      "left",
    ),
    { keep: "program-directory", set: { eyebrow: "All programs", heading: "Program directory", columns: 3 }, remove: ["intro"], stripItemImages: true },
    { keep: "help-contact" },
  ],
};

/** Added to the About page by migration 0008, so "Awards & Recognition" in the menu lands on a section like the others. */
export const ABOUT_AWARDS = split(
  "about-awards",
  "Awards & Recognition",
  "Youth Excellence Awards",
  doc(
    para(
      "MY Project USA’s Youth Excellence Awards celebrate outstanding young people and the allies, advocates, organizations and community leaders who support, empower and create opportunities for youth.",
    ),
    para(
      "Originally established in honor of Deah Barakat and Chrys Gee, the awards recognize the values they represented: service, compassion, activism, social justice and a commitment to building stronger communities.",
    ),
  ),
  PHOTOS.youthAwards,
  [btn("About the awards", "/awards"), btn("2026 honoree book", "/awards/2026honorees", "secondary")],
  "right",
  "paper",
);

/** Links to the About page's sections, just under its header (the same four as the About Us menu). */
export const ABOUT_JUMPS: BlockOf<"buttons"> = {
  id: "about-jumps",
  type: "buttons",
  label: "On this page",
  align: "start",
  buttons: LAYOUT_NAVIGATION.main[0].children
    .filter((c) => c.href.startsWith("/about#"))
    .map((c) => ({ label: c.label, href: c.href.slice("/about".length), style: "link" })),
};

const ABOUT: LayoutPage = {
  intro: "Protecting youth and uplifting families through education, services and advocacy.",
  blocks: [
    hero(
      "about-hero",
      "Rooted in Columbus. Serving youth and families.",
      "Protecting youth and uplifting families through education, services and advocacy.",
      PHOTOS.mural,
      [btn("Our impact", "/impact"), btn("Get involved", "/get-involved", "secondary")],
    ),
    ABOUT_JUMPS,
    split(
      "about-story",
      "Our story",
      "A community-based model for youth protection",
      doc(
        para(
          "Based in Columbus, Ohio, MY Project USA combines prevention, youth leadership, family support, food access, healthcare and civic engagement in one community-based model.",
        ),
        para(
          "As Ohio’s largest Muslim social services organization, we serve people of every faith and background. Except for programs designed for Muslim communities, our services are open according to each program’s eligibility.",
        ),
        para(
          { b: "Mission: " },
          "Be a catalyst for protecting and empowering youth by uplifting families through education, social services, civic engagement and advocacy.",
        ),
        para({ b: "Vision: " }, "Compassionate youth building a safer, stronger, just and more inclusive America."),
      ),
      PHOTOS.youthIftar,
      [btn("Mission, vision & goals", "/vision-mission-goals", "secondary")],
      "right",
    ),
    {
      id: "about-focus",
      type: "cards",
      eyebrow: "Focus areas",
      heading: "What we work toward",
      style: "text",
      columns: 3,
      items: [
        { title: "Youth protection", text: "Combating trafficking, violence, drugs and gangs, substance abuse, suicide, bullying and exploitation." },
        { title: "Youth empowerment", text: "Developing entrepreneurs, committed public servants, strong community leaders and protectors of other youth." },
        { title: "Parent empowerment", text: "Cultural competency, positive parenting, and foster and adoptive parent training." },
      ],
    },
    { keep: "team-profiles", set: { eyebrow: "Leadership", heading: "Leadership team & board" } },
    { advisors: "about-advisors", heading: "Board of Advisors" },
    { keep: "about-collaborators-b_0001m" },
    { keep: "about-collaborators-b_0001n", set: { layout: "columns" } },
    ABOUT_AWARDS,
    {
      id: "about-jobs",
      type: "cta",
      heading: "Join a mission-driven team",
      text: "We welcome applicants from diverse backgrounds who value lived experience, collaboration and community.",
      buttons: [btn("View job postings", "https://www.indeed.com/cmp/My-Project-USA/jobs"), btn("Job opportunities", "/job-opportunities", "secondary")],
      tone: "sand",
    },
  ],
};

const CAFE: LayoutPage = {
  intro: "Kabobs, gyros, wraps and platters made fresh, plus catering for every gathering.",
  blocks: [
    hero("cafe-hero", "MY Community Café", "Kabobs, gyros, wraps and platters made fresh, plus catering for every gathering.", PHOTOS.cafeVolunteers, [
      btn("See the menu", "#section-order"),
      btn("Request catering", "#section-catering-intro", "secondary"),
    ]),
    {
      id: "cafe-info",
      type: "cards",
      style: "text",
      columns: 3,
      items: [
        { title: "Order by phone", text: "(614) 905-0977. Call for today’s hours and specials.", link: "tel:6149050977", linkLabel: "Call the café" },
        {
          title: "Pickup",
          text: "Inside the Hilltop Youth Empowerment Center, 3275 Sullivant Ave., Columbus, OH 43204.",
          link: "https://www.google.com/maps/search/?api=1&query=3275%20Sullivant%20Ave.%2C%20Columbus%2C%20OH%2043204",
          linkLabel: "Open in Maps",
        },
        {
          title: "Need a free meal?",
          text: "The Community Table serves free hot meals. Café orders are paid purchases.",
          link: "/community-table",
          linkLabel: "Free meals",
        },
      ],
    },
    {
      id: "order",
      type: "catalog",
      eyebrow: "Daily takeout",
      heading: "Today’s menu",
      note: "Sample menu. Items and prices are being confirmed. Call for today’s options.",
      layout: "menu",
      filter: true,
      items: [
        item("Platters", "Chicken Kabob Platter", {
          text: "Grilled chicken kabob with rice and salad.",
          price: "Price TBC",
          image: needed("cafe-chicken-kabob"),
        }),
        item("Platters", "Seekh Kabob Platter", { text: "Spiced ground kabob with rice and chutney.", price: "Price TBC", image: needed("cafe-seekh-kabob") }),
        item("Wraps", "Gyro Wrap", { text: "Sliced gyro in a warm wrap with sauce and vegetables.", price: "Price TBC", image: needed("cafe-gyro-wrap") }),
        item("Wraps", "Chicken Wrap", { text: "Grilled chicken, vegetables and sauce in a wrap.", price: "Price TBC", image: needed("cafe-chicken-wrap") }),
      ],
      buttons: [btn("Call to order", "tel:6149050977")],
    },
    split(
      "catering-intro",
      "Catering",
      "Catering for every gathering",
      doc(
        para("From office lunches to iftars, we cater events of many sizes. Send an inquiry and our team will follow up."),
        bullets(["Corporate lunches"], ["Private parties"], ["Community events"], ["Faith-center & iftar catering"]),
      ),
      needed("cafe-catering"),
      [btn("Request catering", "#section-catering")],
      "right",
      "sand",
    ),
    {
      id: "catering-packages",
      type: "catalog",
      heading: "Catering packages",
      note: "Serving sizes and prices are being confirmed. Send an inquiry for a quote.",
      layout: "grid",
      items: [
        { title: "Small gathering", text: "Platters for family or team gatherings.", price: "Quote", meta: "Serving size TBC" },
        { title: "Office lunch", text: "Individually packed meals or shared trays.", price: "Quote", meta: "Serving size TBC" },
        { title: "Large event", text: "Trays and full-service options for community and faith-center events.", price: "Quote", meta: "Serving size TBC" },
      ],
      buttons: [],
    },
    {
      keep: "catering",
      set: { title: "Catering inquiry", intro: "Tell us your date, guest count and what you need. For daily takeout, call (614) 905-0977." },
    },
    split(
      "cafe-mission",
      "Part of MY Project USA",
      "Order. Donate. Feed a future.",
      text(
        "MY Community Café is a pay-forward social enterprise inside the Hilltop Youth Empowerment Center. Proceeds help MY Project USA feed children, elders and neighbors on the west side of Columbus.",
      ),
      PHOTOS.cafeBanner,
      [btn("Support our food programs", "/donate", "secondary")],
      "left",
    ),
  ],
};

const SHOP: LayoutPage = {
  title: "Shop & Rentals",
  intro: "Every reused item and rental keeps resources in our community.",
  blocks: [
    hero("shop-hero", "Buy, rent or donate goods", "Every reused item and rental keeps resources in our community.", PHOTOS.donationSorting, [
      btn("Community Store", "/store"),
      btn("Event Rentals", "/event-rentals", "secondary"),
    ]),
    {
      id: "shop-choices",
      type: "options",
      eyebrow: "Choose a path",
      heading: "What are you looking for?",
      columns: 3,
      showFullText: true,
      items: [
        {
          eyebrow: "Buy",
          title: "Community Store",
          doc: text("Donated furniture, household goods and clothing, by inquiry and arranged collection."),
          buttons: [btn("Browse the store", "/store")],
        },
        {
          eyebrow: "Rent",
          title: "Event Rentals",
          doc: text("Tables, chairs and serving equipment for your event, by availability."),
          buttons: [btn("Request availability", "/event-rentals")],
        },
        {
          eyebrow: "Donate",
          title: "Give goods",
          doc: text("Donate reusable items through the Climate Justice Lab, by appointment or at a drop-off point."),
          buttons: [btn("Donation instructions", "/cjl-dropoff-locations")],
        },
      ],
    },
  ],
};

const STORE: LayoutPage = {
  title: "Community Store",
  intro: "Furniture, household goods and clothing given a second life.",
  blocks: [
    hero(
      "store-hero",
      "Pre-loved goods, community impact",
      "Furniture, household goods and clothing given a second life by the Climate Justice Lab.",
      PHOTOS.thriftStoreHistory,
      [btn("Browse items", "#section-listings"), btn("Donate items", "/cjl-dropoff-locations", "secondary")],
    ),
    {
      id: "listings",
      type: "catalog",
      eyebrow: "Shop donated items",
      heading: "Available items",
      note: "Sample listings. Ask us about current stock and prices.",
      layout: "grid",
      filter: true,
      items: [
        item("Furniture", "Wooden dining chairs", {
          meta: "Set · Condition: Good",
          badge: "Sample",
          image: needed("store-chairs"),
          link: "#section-store-inquiry",
          linkLabel: "Ask about this item",
        }),
        item("Furniture", "Three-seat sofa", {
          meta: "Condition: Fair",
          badge: "Sample",
          image: needed("store-sofa"),
          link: "#section-store-inquiry",
          linkLabel: "Ask about this item",
        }),
        item("Household goods", "Kitchen starter box", {
          meta: "Pots, plates & utensils",
          badge: "Sample",
          image: needed("store-kitchen"),
          link: "#section-store-inquiry",
          linkLabel: "Ask about this item",
        }),
        item("Household goods", "Office desk chair", {
          meta: "Condition: Fair",
          badge: "Sample",
          image: needed("store-desk-chair"),
          link: "#section-store-inquiry",
          linkLabel: "Ask about this item",
        }),
        item("Clothing", "Winter coats", {
          meta: "Assorted sizes",
          badge: "Sample",
          image: needed("store-coats"),
          link: "#section-store-inquiry",
          linkLabel: "Ask about this item",
        }),
        item("Kids", "Children’s toy bundle", {
          meta: "Condition: Good",
          badge: "Sample",
          image: needed("store-toys"),
          link: "#section-store-inquiry",
          linkLabel: "Ask about this item",
        }),
      ],
      buttons: [],
    },
    {
      id: "store-steps",
      type: "cards",
      eyebrow: "Pickup & collection",
      heading: "How it works",
      intro: "Collection is at the Climate Justice Lab, 4004 Fondorf Dr., Columbus, OH 43228. Walk-in shopping isn’t available yet.",
      style: "text",
      columns: 3,
      items: [
        { title: "1. Ask about an item", text: "Send the form below or email admin4@MYProjectUSA.org." },
        { title: "2. We confirm", text: "The team confirms availability, price and payment." },
        { title: "3. Collect", text: "Pick up your item at an arranged time." },
      ],
    },
    {
      id: "store-inquiry",
      type: "form",
      title: "Ask about an item",
      intro: "Tell us what you’re looking for. The team will confirm availability and price.",
      fields: [
        { id: "name", label: "Full name", type: "text", required: true },
        { id: "email", label: "Email", type: "email", required: true },
        { id: "phone", label: "Phone number", type: "tel", required: false },
        {
          id: "interest",
          label: "I’m interested in",
          type: "select",
          required: true,
          options: ["Buying an item", "Bulk or container purchase", "Something else"],
        },
        { id: "item", label: "Item(s) and anything we should know", type: "textarea", required: true },
      ],
      submitLabel: "Send inquiry",
      successMessage: "Thank you. Your inquiry has been received. The team will confirm availability before you visit.",
    },
  ],
};

const RENTALS: LayoutPage = {
  title: "Event Rentals",
  intro: "Request availability for tables, chairs and serving equipment.",
  blocks: [
    hero("rentals-hero", "Rent for your next event", "Request availability for tables, chairs and serving equipment.", PHOTOS.eventSpace, [
      btn("Request availability", "#section-rental-inquiry"),
      btn("See items", "#section-rental-items", "secondary"),
    ]),
    {
      id: "rental-items",
      type: "catalog",
      eyebrow: "Rental categories",
      heading: "What you can rent",
      note: "Example items. Quantities and prices are being confirmed.",
      layout: "grid",
      filter: true,
      items: [
        item("Tables", "Round banquet tables", {
          text: "For seated dinners and receptions.",
          price: "Quote",
          meta: "Quantity TBC",
          image: needed("rental-round-tables"),
          link: "#section-rental-inquiry",
          linkLabel: "Request a quote",
        }),
        item("Tables", "Rectangular tables", {
          text: "For buffets, community meals and workshops.",
          price: "Quote",
          meta: "Quantity TBC",
          image: needed("rental-long-tables"),
          link: "#section-rental-inquiry",
          linkLabel: "Request a quote",
        }),
        item("Seating", "Event chairs", {
          text: "For ceremonies, meetings and dinners.",
          price: "Quote",
          meta: "Quantity TBC",
          image: needed("rental-chairs"),
          link: "#section-rental-inquiry",
          linkLabel: "Request a quote",
        }),
        item("Serving", "Serving equipment", {
          text: "Trays, chafing dishes and serving utensils.",
          price: "Quote",
          meta: "Quantity TBC",
          image: needed("rental-serving"),
          link: "#section-rental-inquiry",
          linkLabel: "Request a quote",
        }),
        item("Extras", "Table settings", {
          text: "Plates, napkins and table décor.",
          price: "Quote",
          meta: "Quantity TBC",
          image: needed("rental-settings"),
          link: "#section-rental-inquiry",
          linkLabel: "Request a quote",
        }),
      ],
      buttons: [],
    },
    {
      id: "rental-inquiry",
      type: "form",
      title: "Request availability",
      intro: "Tell us about your event. A request doesn’t confirm a booking. The team will reply with availability and pricing.",
      fields: [
        { id: "name", label: "Full name", type: "text", required: true },
        { id: "email", label: "Email", type: "email", required: true },
        { id: "phone", label: "Phone number", type: "tel", required: false },
        { id: "date", label: "Event date", type: "text", required: true, placeholder: "e.g. Saturday, March 14" },
        { id: "items", label: "Items and quantities", type: "textarea", required: true, placeholder: "e.g. 8 round tables, 60 chairs" },
        { id: "event", label: "Pickup or delivery, setup needs, anything else", type: "textarea", required: false },
      ],
      submitLabel: "Request availability",
      successMessage: "Your rental request has been received. Your event is not booked until the team confirms availability and arrangements.",
      privacyNote: "Please include contact and event details only.",
    },
    {
      id: "rental-details",
      type: "accordion",
      heading: "Before you rent",
      items: [
        {
          title: "How do I confirm a booking?",
          doc: text("Sending a request doesn’t reserve a date. The team confirms availability, price and any deposit first."),
        },
        { title: "Pickup, delivery and setup", doc: text("Pickup location, delivery area and setup options will be confirmed with your quote.") },
        { title: "Returns and damage", doc: text("Return times, cleaning expectations and damage terms will be shared before you book.") },
      ],
    },
  ],
};

const GET_INVOLVED: LayoutPage = {
  intro: "Give your time, skills or support.",
  blocks: [
    hero("involved-hero", "MY Project USA is your project", "Give your time, skills or support.", PHOTOS.volunteers, [
      btn("Volunteer", "#section-volunteer-application"),
      btn("Partner with us", "#section-partnership-inquiry", "secondary"),
    ]),
    {
      id: "ways-to-help",
      type: "cards",
      eyebrow: "Ways to help",
      heading: "Find the right fit",
      style: "text",
      columns: 3,
      items: [
        { title: "Volunteer", text: "Help at the food market, youth programs, the free clinic and events.", link: "/volunteer", linkLabel: "Volunteer roles" },
        {
          title: "Students",
          text: "Serve at the market, the Climate Justice Lab or the student-driven free clinic.",
          link: "/volunteer",
          linkLabel: "Student opportunities",
        },
        { title: "Groups & companies", text: "Bring your team for a service day.", link: "#section-partnership-inquiry", linkLabel: "Plan a service day" },
        { title: "Professionals", text: "Share healthcare, mentoring or training skills.", link: "/freeclinicteam", linkLabel: "Join the clinic team" },
        {
          title: "Partners",
          text: "Schools, faith communities and organizations can partner on youth programs.",
          link: "#section-partnership-inquiry",
          linkLabel: "Become a partner",
        },
        { title: "Sponsors", text: "Sponsor an event like the Youth Excellence Awards, or a program.", link: "/awards", linkLabel: "Sponsor the awards" },
      ],
    },
    split(
      "involved-svp",
      "Social Venture Partnerships",
      "Partner for lasting outcomes",
      text("Invest in measurable results in food access, healthcare, economic mobility, youth leadership and environmental action."),
      PHOTOS.svpBanner,
      [btn("Learn more", "/ventures"), btn("Join the partnership", "https://www.zeffy.com/ticketing/92f5eadc-9081-45b1-8525-115344a04cbe", "secondary")],
      "left",
      "sand",
    ),
    { keep: "volunteer-application", set: { title: "Sign up to volunteer" } },
    { keep: "partnership-inquiry", set: { title: "Become a partner or sponsor" } },
    { keep: "involved-goods" },
  ],
};

export const LAYOUT_PAGES: Record<string, LayoutPage> = {
  "": HOME,
  services: SERVICES,
  about: ABOUT,
  "my-community-cafe": CAFE,
  shop: SHOP,
  store: STORE,
  "event-rentals": RENTALS,
  "get-involved": GET_INVOLVED,
};

/** Real photos for page headers that still show a generic placeholder. */
export const HERO_IMAGES: Record<string, ImageRef> = {
  climatejustice: PHOTOS.recycling,
  youth: PHOTOS.youthGroup,
};

export const isKeep = (b: LayoutItem): b is Keep => "keep" in b;
export const isAdvisors = (b: LayoutItem): b is Advisors => "advisors" in b;

/**
 * Sections this layout deliberately replaces (as they stood before migration 0007). Any other section found on a
 * live page was added by staff, so the migration keeps it at the end of the page instead of dropping it.
 */
export const REPLACED_BLOCKS: Record<string, string[]> = {
  "": [
    "b_00001",
    "b_00002",
    "b_00003",
    "b_00004",
    "b_00005",
    "b_00006",
    "b_00007",
    "b_00008",
    "b_00009",
    "home-directory",
    "home-enterprises",
    "home-news",
    "home-service-preview",
    "visitor-paths",
  ],
  services: ["clinic-request", "get-help", "help-contact", "help-hero", "help-jumps", "program-directory", "service-details"],
  about: [
    ...["15", "16", "17", "18", "19", "1a", "1b", "1c", "1d", "1e", "1f"].map((n) => `about-boa-b_000${n}`),
    "about-collaborators-b_0001m",
    "about-collaborators-b_0001n",
    "about-explore",
    "about-hero",
    "about-job-opportunities-b_00091",
    "about-job-opportunities-b_00092",
    "about-vision-mission-goals-b_000gf",
    "team-profiles",
  ],
  "my-community-cafe": ["b_0009e", "b_0009f", "cafe-menu", "cafe-next-steps", "catering", "visual-hero-my-community-cafe"],
  shop: ["shop-choices", "shop-help", "shop-hero", "shop-purpose"],
  store: ["store-actions", "store-categories", "store-hero", "store-visit"],
  "event-rentals": ["rental-details", "rental-inquiry", "rental-steps", "rentals-hero"],
  "get-involved": ["groups", "involved-goods", "involved-hero", "involved-news", "partner", "partnership-inquiry", "volunteer-application"],
};

/**
 * The same transformation migration 0007 applies in SQL, for code that seeds content (tests, fresh imports):
 * new sections, kept sections from `existing`, then any staff-added sections at the end.
 */
export function applyLayout(path: string, existing: PageDoc): PageDoc {
  const page = LAYOUT_PAGES[path];
  const find = (id: string) => existing.blocks.find((b) => b.id === id);
  const blocks: Block[] = [];
  for (const item of page.blocks) {
    if (isAdvisors(item)) {
      const splits = existing.blocks.filter((b): b is BlockOf<"split"> => b.type === "split" && b.id.startsWith("about-boa-"));
      if (splits.length)
        blocks.push({
          id: item.advisors,
          type: "accordion",
          heading: item.heading,
          items: splits.map((s) => ({
            title: richToText({ type: "doc", content: s.doc.content.slice(0, 2) }) || "Advisor",
            doc: { type: "doc", content: s.doc.content.slice(2) },
          })),
        });
    } else if (isKeep(item)) {
      const found = find(item.keep);
      if (!found) continue;
      const copy = { ...structuredClone(found), ...(item.set ?? {}) } as Record<string, unknown>;
      for (const key of item.remove ?? []) delete copy[key];
      if (item.stripItemImages && Array.isArray(copy.items)) copy.items = copy.items.map(({ image: _i, imageLink: _l, ...rest }) => rest);
      blocks.push(copy as Block);
    } else blocks.push(structuredClone(item));
  }
  const known = new Set([...(REPLACED_BLOCKS[path] ?? []), ...blocks.map((b) => b.id)]);
  for (const b of existing.blocks) if (!known.has(b.id) && !b.id.startsWith("about-boa-") && b.type !== "hero") blocks.push(b);
  return { ...existing, title: page.title ?? existing.title, hideTitle: false, intro: page.intro, blocks };
}
