/**
 * Repeatable content types. Each collection gets a list/edit screen in the admin and,
 * when `publicPath` is set, its own public listing and detail pages.
 * Field definitions drive both server validation and the admin form.
 */

export type FieldDef =
  | {
      name: string;
      label: string;
      type: "text" | "textarea";
      required?: boolean;
      help?: string;
      max?: number;
    }
  | {
      name: string;
      label: string;
      type: "richtext";
      required?: boolean;
      help?: string;
    }
  | {
      name: string;
      label: string;
      type: "date";
      required?: boolean;
      help?: string;
    }
  | {
      name: string;
      label: string;
      type: "image" | "file";
      required?: boolean;
      help?: string;
    }
  | {
      name: string;
      label: string;
      type: "link";
      required?: boolean;
      help?: string;
    }
  | {
      name: string;
      label: string;
      type: "select";
      options: string[];
      required?: boolean;
      help?: string;
    };

export type CollectionDef = {
  key: string;
  label: string; // plural, shown in admin sidebar
  singular: string;
  description: string;
  publicPath?: string; // e.g. "events" → /events/:slug
  sortBy: "date-desc" | "date-asc" | "manual";
  dateField?: string; // which field feeds sort_date
  fields: FieldDef[];
};

/** Program categories: the directory's filters, the menu under "Our Programs" and each card's label. */
export const PROGRAM_CATEGORIES = ["Food", "Healthcare", "Youth", "Families", "Jobs & English", "Environment"] as const;
/**
 * The needs on the Get Help page, in page order. A program's "Get Help section" puts it under one of them; programs
 * without one (the youth programs, for example) are not on Get Help. Separate from the category, which describes the
 * program rather than the need: Climate Justice Lab is "Environment", but people come to it for household goods.
 */
export const GET_HELP_NEEDS = ["Food", "Healthcare", "Jobs & English", "Household goods", "Family support"] as const;
/** How someone starts with a program, shown on its card and in its quick facts. */
export const PROGRAM_ACCESS = ["Walk in", "Request an appointment", "Apply or register", "Contact the team"] as const;
/** "Jobs & English" → "jobs-english": the value used in /programs?category=… links. */
export const categorySlug = (category: string) =>
  category
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export const COLLECTIONS: CollectionDef[] = [
  {
    key: "programs",
    label: "Programs",
    singular: "Program",
    description: "Every program, in one place. Each one feeds the program directory, its own page and the home page cards.",
    publicPath: "programs",
    sortBy: "manual",
    fields: [
      { name: "category", label: "Category", type: "select", options: [...PROGRAM_CATEGORIES], required: true, help: "Used for the directory filters." },
      {
        name: "helpSection",
        label: "Get Help section",
        type: "select",
        options: [...GET_HELP_NEEDS],
        help: "Lists this program on the Get Help page under this need. Leave empty for programs people join rather than services they use.",
      },
      {
        name: "summary",
        label: "Short description",
        type: "textarea",
        max: 300,
        required: true,
        help: "One or two sentences for the program card, search results and the top of its page.",
      },
      { name: "image", label: "Photo", type: "image" },
      { name: "audience", label: "Who it’s for", type: "text", max: 200, help: "For example: Adults over 18 without health insurance" },
      { name: "cost", label: "Cost", type: "text", max: 120, help: "For example: Free. Leave empty to hide." },
      { name: "access", label: "How to start", type: "select", options: [...PROGRAM_ACCESS] },
      { name: "schedule", label: "When", type: "text", max: 200, help: "Days and hours, or how dates are set." },
      { name: "location", label: "Where", type: "text", max: 300, help: "A street address gets a “Get directions” link." },
      { name: "body", label: "About the program", type: "richtext" },
      {
        name: "faq",
        label: "Common questions",
        type: "richtext",
        help: "Write each question as a heading, with its answer below it. Each question opens and closes on the page.",
      },
      { name: "helpLabel", label: "Get help or join: button text", type: "text", max: 60, help: "For example: Request an appointment, Join the program" },
      { name: "helpUrl", label: "Get help or join: button link", type: "link", help: "A page, form, email (mailto:) or phone (tel:) link." },
      { name: "helpText", label: "Get help or join: how it works", type: "textarea", max: 600 },
      { name: "volunteerUrl", label: "Volunteer: sign-up link", type: "link", help: "Leave empty if this program has no volunteer roles." },
      { name: "volunteerText", label: "Volunteer: what volunteers do", type: "textarea", max: 600 },
      { name: "donateLabel", label: "Donate: button text", type: "text", max: 60, help: "Leave empty for “Donate”." },
      { name: "donateUrl", label: "Donate: link", type: "link", help: "Leave empty to use the main Donate page." },
      { name: "donateText", label: "Donate: what a gift does", type: "textarea", max: 600 },
      { name: "email", label: "Contact email", type: "text", max: 200 },
      { name: "phone", label: "Contact phone", type: "text", max: 40 },
      {
        name: "keywords",
        label: "Search words",
        type: "text",
        max: 300,
        help: "Other words people might search for, separated by commas. For example: groceries, food bank",
      },
    ],
  },
  {
    key: "events",
    label: "Events",
    singular: "Event",
    description: "Community events, drives, dinners, trainings and gatherings.",
    publicPath: "events",
    sortBy: "date-desc",
    dateField: "date",
    fields: [
      {
        name: "date",
        label: "Event date",
        type: "date",
        help: "Leave empty if the date is unknown.",
      },
      { name: "time", label: "Time", type: "text", max: 120 },
      { name: "location", label: "Location", type: "text", max: 300 },
      {
        name: "price",
        label: "Price / admission",
        type: "text",
        max: 120,
        help: "For example: Free",
      },
      { name: "image", label: "Image", type: "image" },
      { name: "summary", label: "Short summary", type: "textarea", max: 600 },
      { name: "body", label: "Details", type: "richtext" },
      {
        name: "registerUrl",
        label: "Registration / ticket link",
        type: "link",
      },
      {
        name: "registerLabel",
        label: "Registration button text",
        type: "text",
        max: 60,
      },
    ],
  },
  {
    key: "articles",
    label: "Articles",
    singular: "Article",
    description: "Blog posts and articles written by MY Project USA.",
    publicPath: "blog",
    sortBy: "date-desc",
    dateField: "date",
    fields: [
      { name: "date", label: "Publish date", type: "date" },
      { name: "author", label: "Author", type: "text", max: 200 },
      { name: "image", label: "Cover image", type: "image" },
      { name: "summary", label: "Summary", type: "textarea", max: 600 },
      { name: "body", label: "Article", type: "richtext", required: true },
      { name: "tags", label: "Tags (comma separated)", type: "text", max: 500 },
    ],
  },
  {
    key: "news",
    label: "News Coverage",
    singular: "News story",
    description: "Stories about MY Project USA in newspapers, TV and online media.",
    sortBy: "manual",
    dateField: "date",
    fields: [
      { name: "outlet", label: "News outlet", type: "text", max: 200 },
      { name: "date", label: "Date", type: "date" },
      { name: "url", label: "Link to the story", type: "link" },
      { name: "image", label: "Image", type: "image" },
      { name: "summary", label: "Summary", type: "textarea", max: 2000 },
    ],
  },
  {
    key: "reports",
    label: "Reports",
    singular: "Report",
    description: "Annual reports, impact reports, financial statements and tax filings.",
    sortBy: "manual",
    fields: [
      {
        name: "category",
        label: "Type",
        type: "select",
        options: ["Annual Report", "Impact Report", "Financial Statement", "Tax Return", "Newsletter", "Other"],
      },
      { name: "year", label: "Year", type: "text", max: 20 },
      { name: "file", label: "Document (PDF)", type: "file" },
      { name: "url", label: "…or link to the document", type: "link" },
      { name: "cover", label: "Cover image", type: "image" },
      { name: "summary", label: "Description", type: "textarea", max: 1000 },
    ],
  },
];

export const COLLECTION_KEYS = COLLECTIONS.map((c) => c.key);
export const getCollection = (key: string) => COLLECTIONS.find((c) => c.key === key);

export type EntryDoc = {
  title: string;
  data: Record<string, unknown>;
  seo?: { description?: string };
};
