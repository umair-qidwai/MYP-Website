/**
 * Programs: the one place each program is described. Migration 0017 (scripts/content/build-programs-migration.ts)
 * turns this into Programs entries, the /programs directory, the clinic appointment page, the home page cards and the
 * "Our Programs" menu. After that, staff edit programs in the admin (Programs), not here.
 *
 * Wording comes from the pages it replaces (Services, Youth & Family, Free Clinic, Community Table, Wellness Warriors,
 * Wellness Parents, Climate Justice Lab) and the Volunteer page's department listings.
 */
import type { Block, BlockOf, ButtonRef, RichDoc } from "./blocks";
import { categorySlug, type GET_HELP_NEEDS, PROGRAM_CATEGORIES, type EntryDoc } from "./collections";
import { WELLNESS_WARRIORS_EMAIL } from "./constants";
import type { NavItem } from "./settings";
import { PHOTOS } from "./site-layout";
import { CLINIC_REQUEST } from "./visitor-content";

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
const p = (...parts: Inline[]) => ({ type: "paragraph", content: inline(parts) });
const h = (text: string) => ({ type: "heading", attrs: { level: 3 }, content: [{ type: "text", text }] });
const list = (...items: Inline[][]) => ({ type: "bulletList", content: items.map((parts) => ({ type: "listItem", content: [p(...parts)] })) });
const doc = (...content: object[]): RichDoc => ({ type: "doc", content }) as RichDoc;
const btn = (label: string, href: string, style: ButtonRef["style"] = "primary"): ButtonRef => ({ label, href, style });

const PHONE = "614-905-0977";
const GENERAL_VOLUNTEER = "https://forms.gle/iY7saKPC5zf9B6767";
const CJL_FORM = "https://docs.google.com/forms/d/e/1FAIpQLSffojVBwH8u4WfjJWz1C6J5pyD1gPub5E1txHv1VdpWYxorSQ/viewform";
const CLINIC_REQUEST_PATH = "programs/hilltop-free-clinic/request";

export type ProgramSeed = { slug: string; doc: EntryDoc };
const program = (slug: string, title: string, data: Record<string, unknown>): ProgramSeed => ({ slug, doc: { title, data } });

/** In menu and directory order. The home page shows the first six. */
export const PROGRAMS: ProgramSeed[] = [
  program("my-family-pantry", "MY Family Pantry & Mid-Ohio Market", {
    category: "Food",
    summary: "Free groceries and fresh food for families facing food insecurity. Walk in during market hours.",
    image: PHOTOS.pantryProduce,
    audience: "Neighbors and families facing food insecurity",
    cost: "Free",
    access: "Walk in",
    schedule: "Tue, Thu & Sat 10 AM–2 PM · Wed 3–7 PM",
    location: "Hilltop Youth Empowerment Center, 3275 Sullivant Ave., Columbus, OH 43204",
    body: doc(
      p(
        "MY Family Pantry and the Mid-Ohio Market, run with the Mid-Ohio Food Collective, offer free groceries and fresh food to neighbors and families facing food insecurity.",
      ),
      h("What to bring"),
      p("Bring your ID on your first visit to register. No online application is needed."),
      h("Holidays"),
      p("Hours can change around holidays. Call the pantry before you travel."),
    ),
    helpLabel: "Call the pantry",
    helpUrl: "tel:6148867849",
    helpText: "Walk in during market hours. Bring your ID on your first visit to register. No online application is needed.",
    volunteerUrl: "https://mofb.volunteerhub.com/vv2/lp/MOMUSA",
    volunteerText: "Help sort and package donations from the Mid-Ohio Food Bank and feed about 800 families every week. Choose a shift on VolunteerHub.",
    donateText: "Your gift keeps the shelves stocked for families who rely on the pantry every week.",
    phone: "614-886-7849",
    keywords: "groceries, food bank, food pantry, free food, fresh produce, market, Mid-Ohio Food Collective",
  }),
  program("community-table", "The Community Table & MY Soup Kitchen", {
    category: "Food",
    summary: "Free hot meals for anyone who needs one. No signup, first come, first served.",
    image: PHOTOS.meals,
    audience: "Anyone who needs a meal: individuals, families and seniors",
    cost: "Free",
    access: "Walk in",
    schedule: "Tue–Sat, noon–3 PM (call to confirm)",
    location: "3275 Sullivant Ave., Columbus, OH 43204",
    body: doc(
      p(
        "At MY Project USA, we believe no one in our community should go hungry. The Community Table provides free hot meals and essential groceries to families and neighbors in need, one meal, one box, one family at a time.",
      ),
      h("Hot meals"),
      p(
        "MY Community Café and our partners serve freshly prepared, healthy, vegetarian-friendly meals every week, free for anyone in need, no questions asked. We serve 100–200 meals a day, first come, first served.",
      ),
      h("Grocery boxes"),
      p(
        "MY Family Pantry volunteers hand out extra grocery boxes to those in the highest need, prioritizing families with children and seniors with disabilities. Each weekly box holds staples like rice, flour, lentils, beans, oil and sugar, enough to feed a family of five for a week. Distribution grows as donations increase.",
      ),
      h("Restaurants, grocers and suppliers"),
      p(
        "Join us in providing meals, groceries and staple goods for our neighbors. Your contribution, big or small, makes a real difference. ",
        {
          a: "Fill in the partner pledge form",
          href: "https://docs.google.com/forms/d/e/1FAIpQLScKTi2usJmVy13CbggegN3eVy_vZvA_ZgZTW_ugVCKu57nPWg/viewform?usp=publish-editor",
        },
        ".",
      ),
      p(
        "Looking for takeout or catering? ",
        { a: "MY Community Café", href: "/my-community-cafe" },
        " is a separate, paid service whose sales support this work.",
      ),
    ),
    helpLabel: "Call to confirm meal times",
    helpUrl: "tel:6149050977",
    helpText: "Come during meal service. Meals are first come, first served, and no signup is needed. Call before you travel to confirm the current schedule.",
    volunteerUrl: "https://docs.google.com/forms/d/e/1FAIpQLSc4RslxKLrcO9tR7z6UBTunQumRX3MxVxIq79WqBtCcrq-Otw/viewform?usp=header",
    volunteerText: "Help contact local businesses, pick up donations, pack boxes, prepare meals and serve food.",
    donateUrl: "https://www.zeffy.com/en-US/donation-form/feeding-dignity-sharing-love-the-community-table-fundraiser",
    donateText: "$50 provides a grocery box for a family of five. $500–$1,000 sustains a full day of hot meal service.",
    phone: PHONE,
    keywords: "soup kitchen, hot meals, lunch, free meals, free food, grocery box, hungry",
  }),
  program("hilltop-free-clinic", "Hilltop Free Clinic", {
    category: "Healthcare",
    summary: "Free preventive and primary care for adults without health insurance, with interpreters available.",
    image: PHOTOS.clinicVolunteers,
    audience: "Adults over 18 without health insurance",
    cost: "Free",
    access: "Request an appointment",
    schedule: "Select Saturdays, 9 AM–1 PM",
    location: "Hilltop, Columbus. Your appointment confirmation includes the address.",
    body: doc(
      p(
        "The Hilltop Free Clinic is an initiative of MY Project USA. We deliver high-quality, accessible and culturally sensitive healthcare to underserved individuals and families in the Hilltop community. Our mission is to advance health equity by fostering continuity of care, empowering patients with personalized support and promoting wellness through ongoing medical education.",
      ),
      p("The clinic is run by medical students and undergraduate volunteers, with patient care supervised by licensed volunteer physicians."),
      h("Our services"),
      list(
        [{ b: "Preventive screenings" }],
        [{ b: "Primary care visits: " }, "routine exams, follow-ups, sick visits and ongoing care for you and your family"],
        [{ b: "Chronic conditions: " }, "support managing hypertension, diabetes, high cholesterol and other long-term conditions"],
        [{ b: "Women’s health: " }, "menstrual issues, pelvic health, family planning and wellness exams"],
        [{ b: "Health navigation: " }, "help scheduling visits, coordinating referrals and connecting you to resources"],
        [{ b: "Lab services: " }, "point-of-care tests during your visit, including hemoglobin A1c, cholesterol, urinalysis and pregnancy (hCG)"],
      ),
      p("Primary care visits are for patients over 18 who do not have health insurance."),
      h("Care in your language"),
      p(
        "Interpreters are available during your visit in many languages, through Martti on-demand audio interpretation. Tell the clinic team which language you need when you request a visit.",
      ),
      h("When you arrive"),
      p(
        "Confirm your visit location with the clinic team before you travel. Come in through the main doors and turn right to the registration desk; our team will help you from there.",
      ),
    ),
    faq: doc(
      h("How long will my appointment take?"),
      p("It depends on when you arrive and how many patients are being seen. Most visits last from 30 minutes to over an hour."),
      h("Will I have access to an interpreter?"),
      p("Yes. Interpreter services through Martti provide on-demand audio interpretation in many languages at all times."),
      h("Is there parking, and can I get there by bus?"),
      p("Yes, there is parking on site, and the clinic is on a COTA bus route. If you need help with transportation, let us know. We may be able to help."),
      h("Do you offer dental or vision appointments?"),
      p("We do not offer dental services. Vision appointments are occasional and limited, so check our website or social media for current information."),
      h("When will I receive my lab results?"),
      p(
        "Some point-of-care results are ready during your visit. Other tests are sent to a lab and may take a few days. Our team will contact you as soon as your results are available.",
      ),
    ),
    helpLabel: "Request an appointment",
    helpUrl: `/${CLINIC_REQUEST_PATH}`,
    helpText:
      "Send a request and the clinic team will confirm your eligibility, a date and the visit location. Sending a request does not book an appointment.",
    volunteerUrl: "/freeclinicteam",
    volunteerText:
      "Medical students, undergraduates, healthcare professionals and interpreters can join the clinic team or the Cancer Screening & Prevention Initiative.",
    donateText: "Your gift helps uninsured neighbors get free screenings, lab tests and ongoing care.",
    email: "FreeClinic@MYProjectUSA.org",
    phone: PHONE,
    keywords: "doctor, health care, medical, checkup, uninsured, no insurance, screening, lab tests, women's health, interpreter",
  }),
  program("my-leaders-lab", "MY Leaders Lab", {
    category: "Youth",
    summary: "Our youth leadership home: hands-on service, advocacy, mentorship and projects that strengthen the community.",
    image: PHOTOS.youthSummit,
    audience: "Young people. Each initiative sets its own age and eligibility.",
    access: "Contact the team",
    body: doc(
      p(
        "MY Leaders Lab develops compassionate, community-minded young leaders through hands-on service, leadership development, advocacy and real-world projects. The Lab gives young people the chance to identify community needs, build practical leadership skills and take an active role in creating meaningful change.",
      ),
      h("Initiatives"),
      p(
        "Current youth-led initiatives include ",
        { a: "MY Wellness Warriors", href: "/programs/my-wellness-warriors" },
        ", the ",
        { a: "Climate Justice Warriors", href: "/programs/climate-justice-warriors" },
        " and the ",
        { a: "Hilltop Youth Garden", href: "/programs/hilltop-youth-garden" },
        ". MY Wellness Warriors is designed for Muslim youth; the other initiatives are open according to each program’s eligibility.",
      ),
      h("Follow along"),
      p("Instagram: @myleaderslab · Facebook: MY Leaders Lab"),
    ),
    helpLabel: "Ask about joining",
    helpUrl: "mailto:Youth@MYProjectUSA.org",
    helpText: "Email the youth team to ask about the next intake, meeting times, age requirements and parent or guardian consent.",
    volunteerUrl: GENERAL_VOLUNTEER,
    volunteerText: "Mentor young leaders or help with youth projects. Apply once and share your skills and availability.",
    donateText: "Your gift funds leadership training, service projects and mentoring for young people.",
    email: "Youth@MYProjectUSA.org",
    keywords: "youth, teens, students, leadership, mentorship, service, advocacy",
  }),
  program("climate-justice-lab", "Climate Justice Lab", {
    category: "Environment",
    summary: "Our reuse and recycling center: donated goods, household items for families and hands-on environmental education.",
    image: PHOTOS.climateLabOpening,
    audience: "Families needing household items, donors, volunteers and student groups",
    access: "Contact the team",
    schedule: "By appointment",
    location: "4004 Fondorf Dr., Columbus, OH 43228",
    body: doc(
      p(
        "The Climate Justice Lab is a youth-led sustainability initiative of MY Project USA, turning our warehouse into a hands-on center for reuse, recycling, environmental education and community action.",
      ),
      p(
        "It honors the legacy of Deah, Yusor and Razan, serving local families while creating youth leadership, reuse and environmental-action opportunities. This work was previously known as MY Deah’s and Global Gifts & Thrift.",
      ),
      h("What happens at the Lab"),
      list(
        [{ b: "Reuse & refurbish: " }, "giving donated furniture, household goods, clothing, toys and shoes a second life"],
        [{ b: "Recycle responsibly: " }, "organized recycling stations and partnerships for textiles, plastics, electronics and more"],
        [{ b: "Learn & lead: " }, "hands-on experience in sustainability, leadership and problem-solving for young people"],
        [{ b: "Engage the community: " }, "workshops, collection events and campaigns that help more families take part in climate action"],
      ),
      h("Clothing and household goods"),
      p(
        "Ask about clothing, household goods, furniture and reusable items. Contact the team before you visit: appointments are required, and what is available depends on donations.",
      ),
      h("Donate goods"),
      p(
        "Drop off clothes, shoes, books, toys and other small items at a donation bin, or arrange a pickup for furniture and large donations. ",
        { a: "See drop-off locations", href: "/cjl-dropoff-locations" },
        ".",
      ),
      h("Partners"),
      p("Recyclers, businesses, artists, schools and community groups can partner with the Lab or bring a student group. Contact us to talk it through."),
    ),
    helpLabel: "Arrange a visit",
    helpUrl: "mailto:admin4@MYProjectUSA.org",
    helpText: "Contact the team before visiting. Appointments are required; availability and distribution requirements vary.",
    volunteerUrl: "https://forms.gle/niTGaMjWLgPbnSGz6",
    volunteerText: "Sort, reuse, refurbish and recycle donated items alongside the Climate Justice Warriors. Volunteers of all ages are welcome.",
    donateLabel: "Donate goods",
    donateUrl: "/cjl-dropoff-locations",
    donateText: "Give reusable clothing, household goods and furniture at a drop-off location, or arrange a pickup for large items.",
    email: "admin4@MYProjectUSA.org",
    phone: PHONE,
    keywords: "thrift, donations, donate clothes, furniture, household items, recycling, reuse, MY Deah's, Global Gifts",
  }),
  program("my-pathways", "MY Pathways", {
    category: "Jobs & English",
    summary: "Help with résumés, job applications, interviews, career guidance and conversational English.",
    image: PHOTOS.pathwaysClass,
    audience: "Youth and adults",
    cost: "Free",
    access: "Contact the team",
    schedule: "Ask the team about current classes",
    body: doc(
      p(
        "MY Pathways helps youth and adults take their next step toward work and study, with support for résumés, job applications, interview preparation and career guidance, plus conversational English classes.",
      ),
      p("Class dates, locations and any intake requirements are confirmed by the team."),
    ),
    helpLabel: "Email the Pathways team",
    helpUrl: "mailto:Pathways@MYProjectUSA.org",
    helpText: "Email the team with the support you need. They will explain current classes, eligibility and enrollment.",
    volunteerUrl: GENERAL_VOLUNTEER,
    volunteerText: "Share your skills and availability on the volunteer application, and mention MY Pathways.",
    donateText: "Your gift helps neighbors build the skills and confidence to find work.",
    email: "Pathways@MYProjectUSA.org",
    keywords: "jobs, employment, work, resume, ESL, English classes, career, interview",
  }),
  program("my-wellness-warriors", "MY Wellness Warriors", {
    category: "Youth",
    summary: "Leadership and community wellness for Muslim high school students.",
    image: PHOTOS.wellnessWarriors,
    audience: "Muslim high school students",
    access: "Apply or register",
    body: doc(
      p(
        "MY Wellness Warriors is a Muslim youth leadership and community wellness initiative of MY Leaders Lab. The program equips high school students with practical leadership skills, trusted wellness education, mentorship and opportunities to strengthen their families and communities.",
      ),
      p(
        "Through workshops, professional training, service projects, public speaking and community engagement, Wellness Warriors learn to lead conversations about well-being, healthy relationships, resilience, substance-use prevention and other issues affecting young people. Participants work alongside professionals, community leaders and faith-based organizations on projects that turn learning into action.",
      ),
      p(
        "It is a chance for Muslim youth to find their voice, build meaningful friendships, give back and become confident advocates for the well-being of others.",
      ),
      h("Building Bridges Community Survey"),
      p(
        "Muslim youth, parents, community members and mosque leaders: share your experiences and ideas to help guide future programs. ",
        { a: "Take the survey", href: "https://docs.google.com/forms/d/e/1FAIpQLScpghdYgK0YKCteHMGfQ1h-gtOJB9S9wRKvx9WpNWlDB2c4eA/viewform?usp=header" },
        ".",
      ),
      h("Follow along"),
      p({ a: "@my.wellness.warriors on Instagram", href: "https://www.instagram.com/my.wellness.warriors/" }),
    ),
    helpLabel: "Ask to join",
    helpUrl: `mailto:${WELLNESS_WARRIORS_EMAIL}`,
    helpText: "Email the program team to ask about the next intake, meeting times and parent or guardian consent.",
    volunteerUrl: "https://forms.gle/TwZXof1cfiEMspeB8",
    volunteerText:
      "Muslim college students and young adults can apply as Youth Interns: help facilitate workshops, support sessions and lead community projects, with mentoring and training.",
    donateText: "Your gift supports wellness workshops, mentoring and youth-led projects.",
    email: WELLNESS_WARRIORS_EMAIL,
    keywords: "mental health, wellness, Muslim youth, teens, high school, leadership, substance use prevention",
  }),
  program("climate-justice-warriors", "Climate Justice Warriors", {
    category: "Youth",
    summary: "A youth-led climate action team: reuse, recycling, refurbishing and real community projects.",
    image: PHOTOS.storeVolunteers,
    audience: "Mostly high school students, ages 14–18",
    access: "Apply or register",
    location: "Climate Justice Lab, 4004 Fondorf Dr., Columbus, OH 43228",
    body: doc(
      p(
        "The Climate Justice Warriors are mostly high school students learning about environmental justice by taking responsibility for a real community sustainability project: the ",
        { a: "Climate Justice Lab", href: "/programs/climate-justice-lab" },
        ".",
      ),
      p(
        "The current leadership team grew from our 2025 cohort from New Albany High School. They worked through the winter, learned the warehouse operation, sorted and evaluated thousands of donated items, researched reuse and recycling solutions, and kept going even after flooding disrupted the facility.",
      ),
      h("What you will do"),
      list(
        ["Sort, reuse, refurbish and recycle donated items for community use"],
        ["Build recycling stations and partnerships for textiles, plastics and electronics"],
        ["Run workshops, collection events and social media campaigns"],
        ["Gain experience in leadership, teamwork, community service and thrift retail operations"],
      ),
    ),
    helpLabel: "Join the team",
    helpUrl: CJL_FORM,
    helpText: "Fill in the join form. The team will confirm current dates, eligibility and parent or guardian consent.",
    volunteerUrl: "https://forms.gle/niTGaMjWLgPbnSGz6",
    volunteerText: "Adults and groups can volunteer alongside the students at the Lab.",
    donateText: "Your gift funds recycling stations, workshops and supplies for young climate leaders.",
    keywords: "climate, environment, recycling, sustainability, students, teens, high school, volunteer hours",
  }),
  program("wellness-parents", "Wellness Parents", {
    category: "Families",
    summary: "A support and learning community for Muslim parents and caregivers.",
    image: PHOTOS.wellnessParents,
    audience: "Muslim parents and caregivers",
    access: "Apply or register",
    body: doc(
      p("Wellness Parents brings Muslim parents and caregivers together to learn, connect and strengthen the support system around our youth and families."),
      p(
        "Parents play an important role in the emotional wellness, safety and well-being of their children and young adults. Wellness Parents creates chances to connect with other parents, learn from trusted professionals and community organizations, share concerns and help shape solutions for Muslim families.",
      ),
      h("What Wellness Parents do"),
      list(
        [{ b: "Learn " }, "about youth wellness, prevention, substance use and emerging concerns"],
        [{ b: "Recognize " }, "warning signs and know when support may be needed"],
        [{ b: "Communicate " }, "more openly with children and young adults"],
        [{ b: "Reduce stigma " }, "around difficult conversations and seeking help"],
        [{ b: "Participate " }, "in shaping programs and solutions for Muslim families"],
        [{ b: "Connect " }, "with trusted professionals, resources, parents, mosques and community organizations"],
      ),
      h("Wellness resources"),
      p(
        "Looking for support? Our ",
        { a: "Wellness Resources", href: "/wellnessresources" },
        " page lists mental health, counseling, substance-use, recovery and Muslim community resources, locally and online.",
      ),
      p({ b: "Need help now? " }, "Call or text 988 for the Suicide & Crisis Lifeline. In an emergency, call 911."),
    ),
    helpLabel: "Join Wellness Parents",
    helpUrl: "https://docs.google.com/forms/d/e/1FAIpQLScU_4928A5WJYpCuvlmefUboa0upBmqu7_2a47I2Gd4CjLdqg/viewform",
    helpText: "Fill in the join form to take part in parent discussions, community activities or simply stay informed.",
    volunteerUrl: "https://docs.google.com/forms/d/e/1FAIpQLScU_4928A5WJYpCuvlmefUboa0upBmqu7_2a47I2Gd4CjLdqg/viewform",
    volunteerText: "Parents can help organize community activities, share their experiences and connect families with resources. Mention it on the join form.",
    donateText: "Your gift supports parent workshops, conversations and family resources.",
    keywords: "parents, parenting, caregivers, mothers, fathers, family, mental health, counseling, substance use",
  }),
  program("hilltop-youth-garden", "Hilltop Youth Garden", {
    category: "Youth",
    summary: "Grow food and learn about sustainable gardening alongside young leaders in the Hilltop.",
    image: PHOTOS.youthGarden,
    audience: "Young people in the Hilltop community",
    access: "Contact the team",
    body: doc(
      p(
        "The Hilltop Youth Garden empowers local youth and nurtures our community. Young leaders grow fresh produce, learn about sustainable gardening and help create a safe, positive space for learning and growth.",
      ),
      p("Grow food, grow futures. Current sessions and how to take part are available from the youth team."),
    ),
    helpLabel: "Ask about the garden",
    helpUrl: "mailto:Youth@MYProjectUSA.org?subject=Hilltop%20Youth%20Garden",
    helpText: "Email the youth team to ask about current sessions and how to take part.",
    volunteerUrl: "mailto:Youth@MYProjectUSA.org?subject=I%20want%20to%20help%20at%20the%20garden",
    volunteerText: "Whether you have a green thumb or just a passion for helping others, work alongside young leaders to grow fresh produce.",
    donateText: "Your gift buys seeds, tools and supplies for the garden.",
    email: "Youth@MYProjectUSA.org",
    keywords: "garden, gardening, growing food, vegetables, sustainability, outdoors",
  }),
];

// ── Pages ───────────────────────────────────────────────────────────────────
const text = (...paragraphs: string[]) => doc(...paragraphs.map((x) => p(x)));

/** /programs: every program, with search and category filters. */
export const PROGRAMS_PAGE: { path: string; title: string; intro: string; blocks: Block[] } = {
  path: "programs",
  title: "Our Programs",
  intro: "Free food, healthcare, jobs, youth and family programs in Columbus, Ohio.",
  blocks: [
    {
      id: "programs-hero",
      type: "hero",
      variant: "image",
      compact: true,
      heading: "Find the right program",
      highlight: "right program",
      body: text("Free food, healthcare, jobs, youth and family programs in Columbus. Search below, or call and we will help you."),
      image: PHOTOS.youthLeaders,
      buttons: [btn("Call (614) 905-0977", "tel:6149050977"), btn("Contact us", "/contacts", "secondary")],
    },
    { id: "program-directory", type: "collection", collection: "programs", limit: 100, display: "grid", search: true },
    {
      id: "programs-help",
      type: "cta",
      heading: "Not sure which program fits?",
      text: "Tell us what you need and our team will help you find the next step.",
      buttons: [btn("Contact our team", "/contacts"), btn(`Call ${PHONE}`, "tel:6149050977", "secondary")],
      tone: "sand",
    },
  ],
};

/** The clinic appointment request: a page of its own, since forms live on pages. Reuses the live form if there is one. */
export const CLINIC_REQUEST_PAGE: { path: string; title: string; intro: string; blocks: Block[] } = {
  path: CLINIC_REQUEST_PATH,
  title: "Request a Clinic Appointment",
  intro: "Request a free Hilltop Free Clinic visit. The clinic team confirms eligibility, a date and the location.",
  blocks: [
    {
      id: "clinic-request-hero",
      type: "hero",
      variant: "plain",
      compact: true,
      heading: "Free care at the Hilltop Free Clinic",
      highlight: "Free care",
      body: text(
        "Free primary care for adults over 18 without health insurance. Send your details and the clinic team will confirm your eligibility, a date and the visit location.",
      ),
      buttons: [btn("About the clinic", "/programs/hilltop-free-clinic", "secondary")],
    },
    CLINIC_REQUEST,
    {
      id: "clinic-request-contact",
      type: "cta",
      heading: "Questions before you request?",
      text: "Email or call the clinic team. Interpreters are available.",
      buttons: [btn("Email the clinic", "mailto:FreeClinic@MYProjectUSA.org"), btn(`Call ${PHONE}`, "tel:6149050977", "secondary")],
      tone: "sand",
    },
  ],
};

/** Home page: the first six programs as cards, in place of the hand-written tiles. */
export const HOME_PROGRAMS: BlockOf<"collection"> = {
  id: "home-programs",
  type: "collection",
  collection: "programs",
  eyebrow: "What we do",
  heading: "Programs that meet families where they are",
  limit: 6,
  display: "grid",
};

/** "Our Programs" in the menu: the directory, then each program's own page, in directory order (migration 0020). */
export const PROGRAMS_NAV: NavItem = {
  label: "Our Programs",
  href: "/programs",
  children: PROGRAMS.map((p) => ({ label: p.doc.title, href: `/programs/${p.slug}` })),
};

/** The menu migration 0017 wrote: the directory, then each category as a filtered list. Replaced by PROGRAMS_NAV in 0020. */
export const PROGRAMS_CATEGORY_NAV: NavItem = {
  label: "Our Programs",
  href: "/programs",
  children: PROGRAM_CATEGORIES.map((c) => ({ label: c, href: `/programs?category=${categorySlug(c)}` })),
};

// ── Get Help and Volunteer (migration 0021) ─────────────────────────────────
/** Which need each service answers on the Get Help page. Programs not listed (the youth programs) are not on it. */
export const GET_HELP_SECTIONS: Record<string, (typeof GET_HELP_NEEDS)[number]> = {
  "my-family-pantry": "Food",
  "community-table": "Food",
  "hilltop-free-clinic": "Healthcare",
  "my-pathways": "Jobs & English",
  "climate-justice-lab": "Household goods",
  "wellness-parents": "Family support",
};

/** /get-help: the services, grouped by need, with hours and how to start. Fills itself from the Programs entries. */
export const GET_HELP_PAGE: { path: string; title: string; intro: string; blocks: Block[] } = {
  path: "get-help",
  title: "Get Help",
  intro: "Free food, healthcare, job help, household goods and family support in Columbus, Ohio.",
  blocks: [
    {
      id: "get-help-hero",
      type: "hero",
      variant: "image",
      compact: true,
      heading: "Find free help for your family",
      highlight: "free help",
      body: text("Food, healthcare, jobs and English classes, household goods and family support. Pick what you need below, or call and we will help you."),
      image: PHOTOS.pantry,
      buttons: [btn("Call (614) 905-0977", "tel:6149050977"), btn("All programs", "/programs", "secondary")],
    },
    {
      id: "get-help-needs",
      type: "collection",
      collection: "programs",
      heading: "What do you need help with?",
      intro: "Every service here is free unless it says otherwise. Hours can change, so call before you travel.",
      limit: 100,
      display: "grid",
      show: "help",
    },
    {
      id: "get-help-contact",
      type: "cta",
      heading: "You don’t have to figure it out alone.",
      text: "Tell us what you need and our team will help you find the next step. Interpreters are available.",
      buttons: [btn("Contact our team", "/contacts"), btn(`Call ${PHONE}`, "tel:6149050977", "secondary")],
      tone: "sand",
    },
  ],
};

/** /volunteer: one general application, then every program with a volunteer sign-up, filled from the Programs entries. */
export const VOLUNTEER_PAGE: { path: string; title: string; intro: string; blocks: Block[] } = {
  path: "volunteer",
  title: "Volunteer",
  intro: "Volunteer with MY Project USA in Columbus: food access, the free clinic, youth programs, gardens and climate action.",
  blocks: [
    {
      id: "volunteer-hero",
      type: "hero",
      variant: "image",
      compact: true,
      heading: "Give an hour, or a season",
      highlight: "an hour",
      body: text(
        "Volunteers of every age and background keep our programs running. Choose a program below, or apply once and we will match you with a role.",
      ),
      image: PHOTOS.pantryVolunteer,
      buttons: [btn("Find a role", "#section-volunteer-programs"), btn("Apply to volunteer", GENERAL_VOLUNTEER, "secondary")],
    },
    {
      id: "volunteer-programs",
      type: "collection",
      collection: "programs",
      heading: "Volunteer with a program",
      intro: "Each program signs up its own volunteers. Openings change with the seasons, so check current dates with the team.",
      limit: 100,
      display: "grid",
      show: "volunteer",
    },
    {
      id: "volunteer-more",
      type: "options",
      heading: "More ways to help",
      columns: 2,
      showFullText: true,
      items: [
        {
          eyebrow: "Not sure which role fits?",
          title: "General volunteering",
          doc: text("Apply once and share your interests, skills and availability. We will match you with a program that needs you."),
          buttons: [btn("Complete the volunteer application", GENERAL_VOLUNTEER)],
        },
        {
          eyebrow: "Summer initiative",
          title: "Cancer Screening & Prevention Initiative",
          doc: text(
            "Supported by the McKesson Foundation, this initiative brings together medical and undergraduate students, healthcare professionals, medical interpreters and community volunteers to expand cancer prevention, education, outreach and screening for underserved communities in Columbus.",
          ),
          buttons: [btn("Apply now", "https://docs.google.com/forms/d/e/1FAIpQLSfvhBIiLbwP9J2n3LyRVQVg0QoOyt-GYhn2yjESoaxxG5c-3g/viewform?usp=header")],
        },
      ],
    },
    {
      id: "volunteer-groups",
      type: "cta",
      heading: "Volunteering as a group, school or company?",
      text: "Groups can sort donations, serve meals, work in the garden or support an event. Tell us what you have in mind.",
      buttons: [btn("Get involved", "/get-involved"), btn("Contact our team", "/contacts", "secondary")],
      tone: "sand",
    },
  ],
};

/** "Get Help" buttons and links that 0017 pointed at the directory, and where 0021 points them. */
export const GET_HELP_LINK_UPDATE: [string, string] = ['"label":"Get Help","href":"/programs"', '"label":"Get Help","href":"/get-help"'];
/** The same change as migration 0021, for content built in code (the end-to-end test fixture). */
export const withGetHelpLinks = <T>(value: T): T => JSON.parse(JSON.stringify(value).replaceAll(...GET_HELP_LINK_UPDATE)) as T;

/** Pages replaced by programs: archived (restorable from the admin), with their addresses redirected. */
export const MOVED_PAGES: Record<string, string> = {
  services: "/programs",
  youth: "/programs?category=youth",
  "free-clinic": "/programs/hilltop-free-clinic",
  "community-table": "/programs/community-table",
  wellnesswarriors: "/programs/my-wellness-warriors",
  "wellness-parents": "/programs/wellness-parents",
  climatejustice: "/programs/climate-justice-lab",
};

/** Links rewritten everywhere (pages, entries, settings). Most specific first. */
export const LINK_UPDATES: [string, string][] = [
  ["/services#section-clinic-request", `/${CLINIC_REQUEST_PATH}`],
  ["/services#section-food", "/programs/my-family-pantry"],
  ["/services#section-meals", "/programs/community-table"],
  ["/services#section-healthcare", "/programs/hilltop-free-clinic"],
  ["/services#section-employment", "/programs/my-pathways"],
  ["/services#section-family", "/programs?category=youth"],
  ["/services#section-program-directory", "/programs"],
  ...Object.entries(MOVED_PAGES).map(([from, to]): [string, string] => [`/${from}`, to]),
];

// ── The same changes as migration 0017, for content built in code (the end-to-end test fixture) ──
/** Rewrites links to the old program addresses anywhere inside `value`. */
export function withProgramLinks<T>(value: T): T {
  let s = JSON.stringify(value);
  for (const [from, to] of LINK_UPDATES) s = s.replaceAll(JSON.stringify(from), JSON.stringify(to));
  return JSON.parse(s) as T;
}
/** The menu with "Our Programs" listing each program. */
export const withProgramsMenu = (nav: { main: NavItem[] }) => ({ main: nav.main.map((item) => (item.href === "/services" ? PROGRAMS_NAV : item)) });
/** A home page whose program tiles become cards drawn from the Programs entries. */
export const withProgramCards = <T extends { blocks: Block[] }>(page: T): T => ({
  ...page,
  blocks: page.blocks.map((b) => (b.id === "home-programs" && b.type === "options" ? HOME_PROGRAMS : b)),
});
