import { pageDocSchema, type Block, type BlockOf, type ButtonRef, type PageDoc, type RichDoc } from "./blocks";
import { docFromParagraphs, richToText } from "./richtext";
import type { RichNode } from "./richtext";
import published from "./text-pages-published.json";

type TextPage = { path: string; doc: PageDoc };

const doc = (...content: RichNode[]): RichDoc => ({ type: "doc", content });
const paragraph = (...parts: (string | RichNode)[]): RichNode => ({
  type: "paragraph",
  content: parts.map((part) => (typeof part === "string" ? { type: "text", text: part } : part)),
});
const list = (...items: (string | RichNode)[]): RichNode => ({
  type: "bulletList",
  content: items.map((item) => ({ type: "listItem", content: [paragraph(item)] })),
});
const link = (text: string, href: string): RichNode => ({ type: "text", text, marks: [{ type: "link", attrs: { href } }] });
const button = (label: string, href: string, style: ButtonRef["style"] = "link"): ButtonRef => ({ label, href, style });

const cdcDrinking = "https://www.cdc.gov/alcohol/fact-sheets/underage-drinking.htm";

const issues: TextPage = {
  path: "issues",
  doc: {
    title: "The Issues We Address",
    seo: {
      title: "Issues We Address | Youth & Family Well-Being | MY Project USA",
      description:
        "Learn how MY Project USA addresses barriers affecting youth and families through prevention, support services, education, advocacy and community-based solutions.",
    },
    blocks: [
      {
        id: "issues-intro",
        type: "hero",
        variant: "plain",
        compact: true,
        heading: "The Issues We Address",
        body: docFromParagraphs(
          "MY Project USA works with partner organizations and agencies to protect, nurture and empower young people. We take a holistic approach to the issues they face.",
        ),
        buttons: [],
      },
      {
        id: "b_0008f",
        type: "options",
        heading: "Youth and family issues",
        columns: 3,
        items: [
          {
            title: "Youth Safety and Prevention",
            doc: doc(
              paragraph(
                "According to Mental Health America’s website, depression has been considered to be the major psychiatric disease of the 20th century, affecting approximately eight to twenty-eight million people in North America. Adults with psychiatric illness are 20 times more likely to die from accidents or suicide than adults without a psychiatric disorder.",
              ),
              paragraph(
                "Major depression, including bipolar affective disorder, often appears for the first time during the teenage years, and early recognition of these conditions will have profound effects on later morbidity and mortality. Left untreated, depression can lead some youth to take their own lives. Suicide is the third leading cause of death for 15- to 24-year-olds and the sixth leading cause of death for 5- to 14-year-olds. Attempted suicides are even more common.",
              ),
              paragraph(
                "Despite this, depression in this age group is greatly underdiagnosed, leading to serious difficulties in school, work, and personal adjustment, which often continue into adulthood. Unrealistic academic, social, or family expectations can create a strong sense of rejection and can lead to deep disappointment. When things go wrong at school or at home, teens often overreact.",
              ),
            ),
            buttons: [button("Mental Health America", "https://mhanational.org/conditions/depression")],
          },
          {
            title: "Abuse and Neglect at Home",
            doc: doc(
              paragraph("This category includes all different forms of child abuse, domestic violence, sibling abuse, sexual and emotional abuse."),
              paragraph(
                "According to statistics, family violence and negligence are the top factors that get our children into more troubles and major issues once they reach their teenage and in their adult lives. That's why MY Project USA is fully committed to addressing this issue at various levels.",
              ),
            ),
            buttons: [button("Child abuse statistics", "https://www.childhelp.org/child-abuse-statistics/")],
          },
          {
            title: "Bullying",
            doc: doc(
              paragraph(
                "According to research released by the Institute of Social Policies & Understanding, ISPU, in 2011: “While bullying is on the rise in American schools, the reasons why Muslim children are being bullied vary: the American mainstream’s limited knowledge, pervasive misperceptions, and negative stereotypes about Muslims.",
              ),
              paragraph(
                "Little is known about Islam and Muslims, and little is being done to redress this situation. Recent data gathered on this student population indicates that continued inaction might engender a divided society related to school-based ostracism.",
              ),
              paragraph(
                "This brief recommends a series of actions that, if implemented at the individual, school, community, and legislative levels, will help improve the situation and lead to a greater acceptance of Muslim children and youth.",
              ),
            ),
            buttons: [
              button("Read the ISPU brief", "https://www.ispu.org/content/Global_Battleground_or_School_Playground_The_Bullying_of_Americas_Muslim_Children"),
            ],
          },
          {
            title: "Human Trafficking",
            doc: doc(
              paragraph(
                "MY Project USA is committed to addressing the issue of Human Trafficking by providing counseling and other support to victims, at-risk girls, and their parents.",
              ),
              paragraph(
                'We have launched a national initiative "Muslims Against Human Trafficking" led by Zerqa Abid, a mother who has dedicated her life to save all children. We have launched several awareness campaigns over the years within the Muslim American Community.',
              ),
              paragraph(
                "Please ",
                link("subscribe to our newsletter", "https://myprojectusa.salsalabs.org/subscribe/index.html"),
                " to stay posted about the upcoming workshops.",
              ),
            ),
            buttons: [button("Muslims Against Human Trafficking", "/muslims-against-human-trafficking")],
          },
          {
            title: "Alcohol, Drugs and Gangs",
            doc: doc(
              paragraph(
                "Alcohol and other drug use among our nation’s youth remains a major public health problem. Substance use and abuse can increase the risk for injuries, violence, HIV infection, and other diseases.",
              ),
              paragraph(
                "According to the Gallup Organization’s 2009 report “Muslim Americans: A National Portrait”, 16 percent of American Muslim youth between the ages of 18 and 29 engage in binge drinking, consuming four to five alcoholic beverages a day. Among older Muslims, the number is 14 percent.",
              ),
              paragraph(
                "There is no data available on drug use within Muslim kids at the moment, however, we have learned that in some communities drug traffickers are especially targeting Muslim middle schoolers and even younger kids.",
              ),
            ),
            buttons: [button("CDC on underage drinking", cdcDrinking)],
          },
          {
            title: "Child Sexual Abuse",
            doc: doc(
              paragraph("Child Molestation is a taboo topic in the Muslim community. Nobody likes to bring it up."),
              paragraph(
                "But not talking about it does not help at all. In February 2015, a renowned Chicago imam and Muslim scholar, Mohammad Abdullah Saleem, 75, the founder and the head of the Institute of Islamic Education in Chicago, was charged with felony criminal sexual abuse of a 23-year-old administrative assistant at the school.",
              ),
              paragraph("The civil suit accuses him of abusing that employee, as well as three female students at the school as far back as the 1980s."),
              paragraph(
                "The prevalence of child sexual abuse is difficult to determine because it is often not reported; experts agree that the incidence is far greater than what is reported to authorities. CSA is also not uniformly defined, so statistics may vary. The statistics below represent some of the research done on child sexual abuse.",
              ),
              paragraph(
                "The U.S. Department of Health and Human Services’ Children’s Bureau report Child Maltreatment 2010 found that 9.2% of victimized children were sexually assaulted.",
              ),
              paragraph("Studies by David Finkelhor, Director of the Crimes Against Children Research Center, show that:"),
              list(
                "1 in 5 girls and 1 in 20 boys is a victim of child sexual abuse",
                "Self-report studies show that 20% of adult females and 5–10% of adult males recall a childhood sexual assault or sexual abuse incident",
                "During a one-year period in the U.S., 16% of youth ages 14 to 17 had been sexually victimized",
                "Over the course of their lifetime, 28% of U.S. youth ages 14 to 17 had been sexually victimized",
                "Children are most vulnerable to CSA between the ages of 7 and 13",
              ),
            ),
            buttons: [button("Child sexual abuse statistics", "https://victimsofcrime.org/child-sexual-abuse-statistics/")],
          },
          {
            title: "Pornography and Internet Safety",
            doc: doc(
              paragraph(
                "In this era of smartphones and other gadgets, even our toddlers are using the internet in one way or the other. It is no brainer if the average age of a child exposed to pornography has been dropped to as low as 7 years old.",
              ),
              paragraph(
                "InternetSafety101.org, an excellent resource for parents and guardians states: Experts have warned that the rise in the viewing of pornography was implicated in a variety of problems, including a rise in the levels of STDs and teenage pregnancies.",
              ),
              paragraph(
                "Additionally, males aged between 12 and 17 who regularly viewed pornography had sex at an earlier stage in life and were more likely to initiate oral sex, apparently imitating what they had seen. Internet pornography was blamed for a 20 percent increase in sexual attacks by children over three years.",
              ),
              paragraph(
                "One out of three youth who viewed pornography viewed the pornography intentionally. Seven out of ten youth have accidentally come across pornography online.",
              ),
              paragraph(
                "Nearly 80 percent of unwanted exposure to pornography is taking place in the home (79 percent occurs in the home; 9 percent occurs at school; 7 percent other/unknown; 5 percent at a friend’s home).",
              ),
            ),
            buttons: [button("InternetSafety101.org", "https://internetsafety101.org/Pornographystatistics.htm")],
          },
          {
            title: "Violence and Extremism",
            doc: doc(
              paragraph(
                "In the recent wake of ISIS, its online propaganda and recruiting strategies have raised concerns within communities and agencies around the country.",
              ),
              paragraph(
                "MY Project USA takes a preventive approach by engaging youth in several different types of activities and programs that are designed to raise them as peaceful and balanced human beings and productive citizens of the United States of America.",
              ),
            ),
            buttons: [
              button(
                "Read The New York Times article",
                "https://www.nytimes.com/2015/02/20/us/muslim-leaders-in-us-seek-to-counteract-extremist-recruiters.html?_r=1",
              ),
            ],
          },
          {
            title: "Forced Marriage",
            doc: doc(
              paragraph(
                "A forced marriage is one that takes place without the full and free consent of one or both parties. It can happen to either gender, at any age. It may be a marriage that is threatened or one that has already taken place, either in the United States or abroad.",
              ),
              paragraph(
                "Tahirih’s survey confirms that forced marriage is a problem in the United States today, with as many as 3,000 known and suspected cases identified by survey respondents in just the last two years.",
              ),
              paragraph(
                "The fact that potentially thousands of young women and girls from immigrant communities may face forced marriages each year in the United States is alarming and demands attention. 67% of survey respondents felt that there are cases of forced marriage that are not being identified in the populations with which they work.",
              ),
              paragraph(
                "The survey also revealed very troubling and complex dynamics at play in many forced marriage situations. Individuals may be subjected to multiple, and sometimes severe, forms of force, fraud, or coercion to make them enter or stay in a forced marriage.",
              ),
            ),
            buttons: [button("Forced marriage resources", "https://preventforcedmarriage.org/")],
          },
          {
            title: "Female Genital Mutilation (FGM)",
            doc: doc(
              paragraph(
                "FGM is a centuries-old, harmful, traditional practice that affects an estimated 140 million women and girls around the world causing lifelong physical and psychological harm. This practice that involves the removal of various parts of female genitalia is carried out across Africa, some countries in Asia, and the Middle East, as well as in locations where FGM-practicing immigrants reside, including the United States.",
              ),
              paragraph(
                "In 1997, research conducted by the Center for Disease Control and Prevention found that at least 150,000 to 200,000 girls in the U.S. were at risk of being subjected to FGM. In a report released last year by the non-profit Sanctuary for Families, a group that works with domestic abuse victims, the Sanctuary concluded that FGM is on the rise in the United States. It found that the number of girls and women at risk for FGM in the U.S. increased by 35 percent between 1990 and 2000, according to an analysis from the 2000 U.S. Census.",
              ),
              paragraph(
                "It is mostly carried out on young girls sometime between infancy and age 15. Procedures can cause severe bleeding and problems urinating; and later cysts, infections and infertility, as well as complications in childbirth and increased risk of newborn deaths.",
              ),
              paragraph(
                'MY Project USA has launched an initiative "Muslims Against FGM" to end this evil practice. We are currently conducting a survey and are also encouraging community to sign an open letter to stop this practice. Please check our page for more information.',
              ),
            ),
            buttons: [button("Muslims Against FGM", "/fgm")],
          },
          {
            title: "Foster Care and Exploitation",
            doc: doc(
              paragraph(
                "The Justice Department has estimated that nearly 450,000 children run away from home each year and that one-third of teens living on the street will be lured toward prostitution within 48 hours of leaving home. This includes Muslim children too.",
              ),
              paragraph(
                "“Chances are if you're a victim of human trafficking in the United States, you were a foster child first. According to arrest records of juveniles arrested for prostitution-related crimes in Los Angeles County, 59 percent were in the foster care system,” says Kevin M. Ryan, President, and CEO, Covenant House.",
              ),
              paragraph(
                "Muslim Foster Parents could definitely help. MY Project USA organizes programs and campaigns to encourage more Muslim families to consider fostering children in need of temporary care.",
              ),
            ),
            buttons: [
              button("Read the Acton Institute article", "https://blog.acton.org/archives/70997-foster-care-system-becoming-pipeline-human-trafficking.html"),
            ],
          },
        ],
      },
    ],
  },
};

const fgmPlaylist = "https://www.youtube.com/playlist?list=PL_-1bIFwalpIsMb3Q6NMGxNXO0pkcFx5f";
const fgmTypes = "http://nationalfgmcentre.org.uk/fgm/";

const youtube = (id: string, videoId: string, title: string): BlockOf<"embed"> => ({
  id,
  type: "embed",
  provider: "youtube",
  url: `https://www.youtube-nocookie.com/embed/${videoId}`,
  title,
  aspect: "16:9",
});

const answer = (title: string, text: string) => ({ title, doc: docFromParagraphs(text) });

const fgm: TextPage = {
  path: "fgm",
  doc: {
    title: "Muslims Against FGM",
    seo: {
      title: "Muslims Against FGM | MY Project USA",
      description:
        "MY Project USA’s Muslims Against FGM initiative provides education, advocacy and survivor-centered resources to help Muslim communities prevent female genital mutilation.",
    },
    blocks: [
      {
        id: "fgm-intro",
        type: "hero",
        variant: "plain",
        compact: true,
        heading: "Muslims Against FGM",
        body: docFromParagraphs(
          "A MY Project USA initiative working with Muslim communities to prevent female genital mutilation through education, advocacy, survivor-centered resources and clear public-health information.",
        ),
        buttons: [],
      },
      {
        id: "fgm-on-this-page",
        type: "buttons",
        label: "On this page",
        align: "start",
        buttons: [
          button("Our approach", "#section-b_0006d"),
          button("What is FGM?", "#section-what-is-fgm"),
          button("Prevalence and harms", "#section-b_0006f"),
          button("Survivor stories", "#section-survivor-stories"),
          button("Seeking treatment", "#section-b_0006j"),
          button("FGM and Islam", "#section-fgm-and-islam"),
          button("Open letter", "#section-stop-fgm-letter"),
        ],
      },
      {
        id: "b_0006d",
        type: "split",
        layout: "heading-left",
        heading: "Our approach",
        tone: "sand",
        imageSide: "right",
        buttons: [],
        doc: doc(
          list(
            "Provide clear, respectful education about FGM and its harms.",
            "Support prevention conversations with parents, youth and community leaders.",
            "Promote survivor-centered resources and access to appropriate care.",
            "Encourage faith leaders and trusted institutions to address harmful practices responsibly.",
            "Collaborate with public-health, advocacy and community partners to strengthen prevention.",
          ),
          paragraph(
            "MY Project USA rejects stigma against survivors, families or communities. Our goal is prevention, protection and access to trustworthy support.",
          ),
        ),
      },
      {
        id: "what-is-fgm",
        type: "split",
        layout: "heading-left",
        heading: "What is FGM?",
        imageSide: "right",
        buttons: [],
        doc: doc(
          paragraph(
            "Female genital mutilation (FGM) is also known as female cutting or female circumcision. It has different names in different languages. ",
            link("What is it called in your language?", "http://newsite.bardag-lscb.co.uk/wp-content/uploads/2016/12/Traditional-and-local-terms-for-FGM.pdf"),
          ),
          paragraph(
            "Female genital mutilation can cause serious physical and emotional harm and is recognized internationally as a violation of the rights and well-being of girls and women. Prevention requires trusted education, culturally informed conversation, survivor dignity and the leadership of families, healthcare professionals, faith leaders and community institutions.",
          ),
        ),
      },
      {
        id: "types-of-fgm",
        type: "cards",
        heading: "Types of FGM",
        style: "text",
        columns: 2,
        items: [
          {
            title: "Type I: Clitoridectomy",
            text: "Removal of the clitoral hood (the upper fold of the clitoris), which may be accompanied by partial or total removal of the clitoris.",
          },
          {
            title: "Type II: Excision",
            text: "Partial or total removal of the clitoral hood and the clitoris, and removal of the labia minora in whole or in part.",
          },
          {
            title: "Type III: Infibulation",
            text: "Total or partial removal of the external genitalia, and suturing or narrowing of the vaginal opening.",
          },
          {
            title: "Type IV: Other",
            text: "Other forms include pricking, piercing or incising the clitoris, labia minora or labia majora.",
          },
        ],
      },
      youtube("b_0006e", "HN1mulqwv5g", "What is FGM? All you need to know about Female Genital Mutilation | End FGM"),
      {
        id: "b_0006f",
        type: "split",
        layout: "heading-left",
        heading: "Prevalence and harms",
        tone: "sand",
        imageSide: "right",
        buttons: [button("Read more about the types of FGM", fgmTypes)],
        doc: doc(
          list(
            "Over 200 million girls worldwide have undergone FGM, most before age 15.",
            "Almost all Muslim countries have criminalized FGM.",
            "80% of women who underwent FGM have anxiety or affective disorders. About 30% experience post-traumatic stress disorder (PTSD).",
            "FGM can cause painful periods and painful sex. At least 30% of women with FGM have trouble urinating and experience repeated urinary tract infections.",
            "People who have undergone FGM have a higher rate of HIV and other infections.",
            "FGM can cause obstruction and tearing during childbirth.",
            "Repeated infections from FGM can lead to infertility.",
            "FGM can cause sexual disorders and dyspareunia.",
            "Girls and women can die from FGM.",
          ),
        ),
      },
      {
        id: "survivor-stories",
        type: "split",
        layout: "heading-left",
        heading: "Survivor stories",
        imageSide: "right",
        buttons: [button("Watch the YouTube playlist", fgmPlaylist)],
        doc: docFromParagraphs(
          "FGM occurs across social groups, education levels, backgrounds and cultures. In many cases, a doctor performs it. Doctors in countries where FGM is prevalent often face the same cultural pressures. They may have less medical training, may be unaware of complications, or may perform it for money from the girl’s family.",
          "Read about A.H.’s experience with FGM in her home country in Africa.",
        ),
      },
      youtube("b_0006g", "MAQldouaOLE", "The girl who said no to FGM"),
      {
        id: "b_0006h",
        type: "accordion",
        layout: "heading-left",
        heading: "Interview with A.H.",
        items: [
          answer("How old are you?", "I am 38 years old"),
          answer("What is your educational background and that of your parents?", "I am a physician, my father is a teacher but my mother is a housewife"),
          answer("Do you remember when you underwent FGM? How old were you at the time?", "When I was 8 years old"),
          answer("Did you understand what was happening?", "Yes"),
          answer("Who performed the procedure?", "He was a male Doctor who came to my home a home visit."),
          answer("Did he know it was illegal?", "He knew it was illegal"),
          answer(
            "Did you feel it? What was the worst pain?",
            "Yes it was done by using a local anesthetic, yes i feel the cut [even with the anesthetic] , i feel a burning sensation especially with urination [for a long time after that]",
          ),
          answer(
            "What did your mother and father say about it?",
            "They told me it was obligatory in our family and country. Added they said nobody will marry me if I didn't do it.",
          ),
          answer("Did you ever talk to your parents about it again?", "No"),
          {
            title: "What complications have you had?",
            doc: doc(
              list(
                "Painful intercourse: Yes",
                "Repeated urinary infections: Yes",
                "Pelvic Inflammatory Disease: Yes",
                "Difficulty in childbirth: Not yet [no children yet]",
                "Psychological trauma: Yes",
              ),
            ),
          },
          answer("Did you know there is reconstructive surgery to reverse the cutting and scarring? Have you sought treatment?", "Yes"),
          answer(
            "How has it affected your marriage relationship?",
            "It was horrible because I spent 5 days of my honeymoon in hospital as I do reconstructive surgery",
          ),
          answer("What does your husband think?", "My husband was understanding and supportive to me"),
          answer("Would you have it done to your daughter?", "No"),
          answer("Do you think it's religion or culture?", "Culture"),
          answer(
            "What would you like to say to everyone?",
            '"I want to tell the parent that mutilation is very harmful to your daughter, you didn’t protect her by it [instead] you destroyed her marriage relationship"',
          ),
        ],
      },
      {
        id: "b_0006j",
        type: "split",
        layout: "heading-left",
        heading: "Seeking treatment",
        tone: "sand",
        imageSide: "right",
        buttons: [],
        doc: docFromParagraphs(
          "Have you undergone FGM, or do you know someone who has? We want to know how to help. Treatment is available.",
          "Watch the story of Sister Maha Hussein, a 42-year-old Somali refugee, as she undergoes treatment in San Diego.",
        ),
      },
      youtube("b_0006i", "FR9QzlRno4A", "Part 1: Women suffering complications years later in San Diego"),
      youtube("b_0006k", "krw_WsoF-hc", "Part 2: Treatment in San Diego"),
      {
        id: "fgm-and-islam",
        type: "split",
        layout: "heading-left",
        heading: "FGM and Islam",
        tone: "sand",
        imageSide: "right",
        buttons: [],
        doc: doc(
          list(
            "FGM is not a Sunnah. The Prophet SAS never had his daughters or wives undergo cutting or genital mutilation.",
            "FGM is not mentioned in the Quran.",
            "Allah created us, men and women, in the best of forms.",
            'In the Holy Quran, the Almighty Lord described his creation to be in the best form: َ ْ"We have indeed created man In the best of molds."',
            "“The One Who has ‘perfected everything’ He has created and began the creation of human beings from clay” (Qur’an 32:7)",
            "“Allah is the One who made the earth a habitat for you, and the sky as a structure, and He designed you, and has perfected your design.” (Qur’an 40:64)",
            "“(Satan said), ‘I will command them and they will change Allah’s creation.'” (Qur’an 4:119–120)",
            "It's haram to distort or change Allah’s creation. Prophet Muhammad (PBUH) said, “Allah curses those who change His creation.” Muslim scholars said it is an agreed-upon Hadith.",
            'Islam prohibits inflicting harm upon health. "There should be neither harming nor reciprocating harm." SAS',
            "FGM causes harm to the woman and man, physically and psychologically.",
          ),
          paragraph("Sometimes, there is a reference to hadith that is weak, one of which is known as Umm Attiya’s Hadith. These three hadith are weak."),
          paragraph(
            "“In fact, all reporters of this Hadith narrated it by weak isnad (chain of transmission), as outlined by Al-Hafiz Zin El-Din Al Iraqi in his comment on Imam Ghazali's ‘Revival of Religious Sciences’ (1/148). Further, Imam Abu Dawood commented on this Hadith saying \"it was reported by Obaid Allah Bin Amro about Abdul Malik on its meaning and isnad, yet it is not a strong reporter, and it was narrated loosely. It is a weak Hadith\" So it's a weak hadith. Weak hadiths are not enough for a fatwa.",
          ),
        ),
      },
      {
        id: "fgm-faith-resources",
        type: "split",
        layout: "heading-left",
        heading: "Fatwas and resources",
        imageSide: "right",
        buttons: [],
        doc: doc(
          list(
            link(
              "Professor Sheikh Ali Gomaa, Grand Mufti of Al Azhar, on why FGM is forbidden in Islam",
              "https://www.target-nehberg.de/de/projekt-die-fatwas?p=fatwaAzhar",
            ),
            link("Kenyan Islamic scholars on FGM and Islam (video)", "https://youtu.be/h9MWWXkbung"),
            link("Fatwas against FGM", "http://www.stopfgmmideast.org/fatwas-against-fgm/"),
            link("Misunderstood doctrines on FGM and Islam", "https://www.unicef.org/egypt/media/3576/file/FGM%20Summary.pdf"),
          ),
        ),
      },
      {
        id: "b_0006l",
        type: "statement",
        text: "February 6 is the International Day of Zero Tolerance for FGM.",
      },
      {
        id: "stop-fgm-letter",
        type: "cta",
        heading: "Open letter to religious and community leaders",
        text: "The letter summarizes the harm FGM causes and explains why it has no basis in Islam.",
        buttons: [button("Read and sign the letter", "/stopfgm", "primary")],
      },
    ],
  },
};

export const TEXT_PAGES = [issues, fgm];

// Layouts below use the published D1 snapshot taken before migration 0019.
// Reuse the original rich nodes when moving copy so their inline links and marks survive.
function rebuild(path: keyof typeof published, layout: (page: PageDoc) => Block[]): TextPage {
  const page = pageDocSchema.parse(published[path]);
  return { path, doc: { ...page, blocks: layout(page) } };
}

function existing<T extends Block["type"]>(page: PageDoc, id: string, type: T): BlockOf<T> {
  const block = page.blocks.find((block) => block.id === id);
  if (block?.type !== type) throw new Error(`${page.title}: Expected ${type} block ${id}`);
  return block as BlockOf<T>;
}

const content = (page: PageDoc, id: string) => existing(page, id, "richText").doc.content;
const prose = (node: RichNode) => richToText([node]);
const itemsOf = (node: RichNode) => ("content" in node ? (node.content ?? []) : []);
const optionsItem = (title: string, nodes: RichNode[] = [], buttons: ButtonRef[] = []): BlockOf<"options">["items"][number] => ({
  title,
  ...(nodes.length ? { doc: doc(...nodes) } : {}),
  buttons,
});

const intro = (id: string, heading: string, nodes: RichNode[] = [], buttons: ButtonRef[] = []): BlockOf<"hero"> => ({
  id,
  type: "hero",
  variant: "plain",
  compact: true,
  heading,
  body: doc(...nodes),
  buttons,
});

const side = (id: string, heading: string, nodes: RichNode[], extras: Partial<Pick<BlockOf<"split">, "tone" | "buttons">> = {}): BlockOf<"split"> => ({
  id,
  type: "split",
  layout: "heading-left",
  heading,
  doc: doc(...nodes),
  imageSide: "right",
  buttons: [],
  ...extras,
});

const options = (
  id: string,
  heading: string,
  items: BlockOf<"options">["items"],
  extras: Partial<Pick<BlockOf<"options">, "intro" | "columns" | "showFullText" | "imageStyle">> = {},
): BlockOf<"options"> => ({
  id,
  type: "options",
  heading,
  columns: 2,
  items,
  showFullText: true,
  ...extras,
});

const cards = (
  id: string,
  heading: string,
  items: BlockOf<"cards">["items"],
  columns: BlockOf<"cards">["columns"] = 3,
  description?: string,
): BlockOf<"cards"> => ({ id, type: "cards", heading, style: "text", columns, intro: description, items });

const sections = (id: string, ...targets: [label: string, id: string][]): BlockOf<"buttons"> => ({
  id,
  type: "buttons",
  label: "On this page",
  align: "start",
  buttons: targets.map(([label, id]) => button(label, `#section-${id}`)),
});

const headings = (node: RichNode) => itemsOf(node).map((item) => ({ title: prose(item) }));

function firstLineAndBody(node: RichNode): [string, RichNode[]] {
  const parts = itemsOf(node);
  const splitAt = parts.findIndex((part) => part.type === "hardBreak");
  if (splitAt < 0) throw new Error(`Expected a heading followed by text: ${prose(node)}`);
  return [richToText(parts.slice(0, splitAt)), [paragraph(...parts.slice(splitAt + 1))]];
}

function titledCards(list: RichNode) {
  return itemsOf(list).map((item) => {
    const [title, text] = prose(item).split(/ – (.+)/s);
    if (!text) throw new Error(`Expected a title and description: ${title}`);
    return { title, text, link: destinations(item)[0] };
  });
}

function destinations(node: RichNode): string[] {
  const here = node.type === "text" ? (node.marks ?? []).flatMap((mark) => (mark.type === "link" ? [mark.attrs.href] : [])) : [];
  return [...new Set([...here, ...itemsOf(node).flatMap(destinations)])];
}

function resource(item: RichNode) {
  const [first, ...nested] = itemsOf(item);
  const [name, ...details] = itemsOf(first);
  const title = prose(name);
  const body = details.filter((node) => prose(node) !== "PHONE NUMBER:???");
  return optionsItem(
    title,
    [...(body.length ? [paragraph(...body)] : []), ...nested],
    destinations(item).map((href) => button(`Visit ${title}`, href)),
  );
}

function newsletterArchive(entries: RichNode[]): Block[] {
  const years = new Map<string, RichNode[]>();
  for (const entry of entries.flatMap(itemsOf)) {
    const year = prose(entry).match(/^\d{1,2}\/\d{1,2}\/(\d{4})/)?.[1] ?? "More issues";
    const urls = destinations(entry);
    // Most imported entries mark the date, title and spaces separately with the same URL.
    const item: RichNode = urls.length === 1 ? { type: "listItem", content: [paragraph(link(prose(entry), urls[0]))] } : entry;
    const group = years.get(year) ?? [];
    group.push(item);
    years.set(year, group);
  }
  const groups = [...years].sort(([a], [b]) => Number(b) - Number(a));
  return [
    sections("newsletter-on-this-page", ...groups.map(([year]): [string, string] => [year, `newsletter-${year.toLowerCase().replaceAll(" ", "-")}`])),
    ...groups.map(([year, entries]): BlockOf<"richText"> => {
      const middle = Math.ceil(entries.length / 2);
      const columns: RichNode[] = [entries.slice(0, middle), entries.slice(middle)]
        .filter((column) => column.length)
        .map((content) => ({ type: "bulletList", content }));
      return {
        id: `newsletter-${year.toLowerCase().replaceAll(" ", "-")}`,
        type: "richText",
        layout: "columns",
        doc: doc({ type: "heading", attrs: { level: 2 }, content: [{ type: "text", text: year }] }, ...columns),
      };
    }),
  ];
}

export const REMAINING_TEXT_PAGES = [
  rebuild("muslims-against-human-trafficking", (page) => {
    const copy = content(page, "b_0009d");
    const approach = prose(copy[3])
      .split(/\n/)
      .slice(1)
      .map((line) => line.replace(/^\s*•\s*/, ""));
    return [
      intro("b_0009d", page.title, [copy[1]]),
      sections(
        "trafficking-on-this-page",
        ["Get help", "trafficking-help"],
        ["Our approach", "trafficking-approach"],
        ["Types of trafficking", "sex-trafficking"],
        ["Prevention", "trafficking-prevention"],
        ["Resources", "trafficking-resources"],
      ),
      side("trafficking-help", "Get help", [copy[5]], { tone: "sand" }),
      side("trafficking-approach", "Our approach", [copy[2], list(...approach), copy[4]]),
      side("sex-trafficking", "Sex trafficking", copy.slice(7, 10), { tone: "sand" }),
      side("labor-trafficking", "Labor trafficking", copy.slice(11, 13)),
      side("labor-trafficking-cases", "Labor trafficking cases", copy.slice(13, 16)),
      side("what-trafficking-isnt", "What trafficking isn’t", [copy[17]], { tone: "sand" }),
      options("trafficking-prevention", "Prevention and protection", [
        optionsItem("Risk factors that can be addressed", [copy[19]]),
        optionsItem("How we protect children", [copy[21]]),
      ]),
      side("support-trafficking-prevention", "How you can help", copy.slice(23, 25), { tone: "sand" }),
      options("trafficking-resources", "Resources", [
        optionsItem("HEART Women and Girls", [copy[26]]),
        optionsItem("Big Brothers Big Sisters", [copy[27]]),
        optionsItem("Polaris Project", [copy[28]]),
        optionsItem("The Salvation Army", [copy[29]]),
      ]),
    ];
  }),

  rebuild("siblings", (page) => {
    const copy = content(page, "b_000fu");
    const article = existing(page, "b_000fr", "embed");
    return [
      intro("b_000fu", page.title, content(page, "b_000fs")),
      sections("b_000fq", ["Media coverage", "b_000fr"], ["Release", "sibling-release"], ["Interview videos", "sibling-interviews"]),
      side("sibling-release", "Appeal for legal assistance", copy.slice(1, 3), { tone: "sand" }),
      side("sibling-background", "Background", copy.slice(4, 6)),
      side("sibling-accountability", "Questions about accountability", copy.slice(7, 9), { tone: "sand" }),
      side("sibling-impact", "Impact on the family", copy.slice(10, 13)),
      side("sibling-family", "About the family", [copy[14]], { tone: "sand" }),
      side("sibling-organization", "About MY Project USA", [copy[15]]),
      side("sibling-board", "Board approval", [copy[16], list(...copy.slice(17, 22).map(prose))], { tone: "sand" }),
      side("b_000fr", "Media coverage", [], { buttons: [button(article.title, article.url, "primary")] }),
      side("sibling-interviews", "Interview videos", [copy[22]]),
      ...page.blocks.filter((block) => block.type === "image" || block.type === "video"),
      side("b_000ft", "Related resources", [], {
        buttons: [
          button("CDC on underage drinking", existing(page, "b_000ft", "buttons").buttons[0].href),
          button("Sibling Separation", existing(page, "b_000fq", "buttons").buttons[0].href),
        ],
      }),
    ];
  }),

  rebuild("zakat-eligibility", (page) => {
    const copy = content(page, "b_000i0");
    return [
      intro("b_000i0", page.title, [copy[0]]),
      side("zakat-in-the-quran", "Zakat in the Quran", copy.slice(1, 3), { tone: "sand" }),
      cards("zakat-criteria", "The six criteria we meet", titledCards(copy[4]), 2),
      cards("zakat-impact", "Seven ways to make an impact", titledCards(copy[6])),
    ];
  }),

  rebuild("wellnessresources", (page) => {
    const copy = content(page, "b_000h2");
    const groups = [
      ["Mental health and counseling in Columbus", "columbus-counseling", 5],
      ["Muslim mental health and wellness support", "muslim-wellness", 7],
      ["Substance use and addiction treatment", "addiction-treatment", 9],
      ["Recovery and peer support", "peer-support", 11],
    ] as const;
    return [
      intro("b_000h2", page.title, [copy[0]]),
      side("wellness-immediate-help", "Need immediate help?", [copy[13]], { tone: "sand" }),
      sections("wellness-on-this-page", ...groups.map(([title, id]): [string, string] => [title, id])),
      ...groups.map(([heading, id, index]) => options(id, heading, itemsOf(copy[index]).map(resource), { columns: 3 })),
      side("wellness-provider-information", "Contacting providers", [copy[14]], { tone: "sand" }),
      existing(page, "b_000h0", "gallery"),
    ];
  }),

  rebuild("cjl-dropoff-locations", (page) => {
    const copy = content(page, "b_0001g");
    const [, instructions] = firstLineAndBody(copy[2]);
    const [, pickup] = firstLineAndBody(copy[3]);
    const [, address] = firstLineAndBody(copy[4]);
    const photo = existing(page, "b_0001h", "image");
    return [
      intro("b_0001g", "Climate Justice Lab donation drop-off", copy.slice(0, 2)),
      options("drop-off-information", "Donation information", [
        optionsItem("Main Climate Justice Lab location", address),
        optionsItem("Large donations and pickups", [...pickup, copy[11]]),
      ]),
      cards("drop-off-locations", "Columbus-area drop-off locations", titledCards(copy[8]), 3, richToText([...instructions, copy[6]])),
      side("drop-off-questions", "Questions and new locations", [copy[9]], { tone: "sand" }),
      side("drop-off-about", "About the Climate Justice Lab", [copy[10]]),
      {
        id: "b_0001i",
        type: "split",
        heading: "Find us on Facebook",
        doc: doc(),
        image: photo.image,
        imageLink: photo.link,
        imageSide: "left",
        buttons: photo.link ? [button("Climate Justice Lab on Facebook", photo.link)] : [],
      },
    ];
  }),

  rebuild("vision-mission-goals", (page) => {
    const copy = content(page, "b_000gf");
    const goals: RichNode = {
      type: "orderedList",
      content: copy.slice(16, 26).reduce<RichNode[]>((items, node) => {
        if (node.type === "bulletList") {
          const last = items[items.length - 1];
          if (last.type === "listItem") last.content?.push(node);
          return items;
        }
        items.push({ type: "listItem", content: [paragraph(prose(node).replace(/^\d+\.\s*/, ""))] });
        return items;
      }, []),
    };
    return [
      intro("b_000gf", page.title, [copy[0]]),
      side("our-work", "Our work in Columbus", copy.slice(1, 3)),
      cards(
        "vision-and-mission",
        "Vision and mission",
        [
          { title: "Vision", text: prose(copy[4]) },
          { title: "Mission", text: prose(copy[6]) },
        ],
        2,
      ),
      options(
        "focus-areas",
        "Focus areas",
        [optionsItem("Youth protection", copy.slice(9, 11)), optionsItem("Youth empowerment", [copy[12]]), optionsItem("Parent empowerment", [copy[14]])],
        { columns: 3 },
      ),
      side("strategic-goals", "Strategic goals", [goals], { tone: "sand" }),
      side("what-we-believe", "What we believe", [copy[27]]),
    ];
  }),

  rebuild("parents", (page) => {
    const copy = content(page, "b_000dx");
    const resources = headings(copy[8]);
    return [
      intro("b_000dx", page.title, [copy[1]]),
      side("parents-membership", "Join the network", [copy[2]], { tone: "sand" }),
      cards("parental-education", "Parent education", headings(copy[5]), 4, prose(copy[4])),
      cards(
        "parent-resources",
        "Parent resources",
        resources.map((item, index) => (index === resources.length - 1 ? { ...item, link: "/issues", linkLabel: "See the issues" } : item)),
        2,
        prose(copy[7]),
      ),
    ];
  }),

  rebuild("about-youth-bod", (page) => {
    const copy = content(page, "b_0000a");
    const apply = existing(page, "b_0000b", "buttons");
    return [
      intro("b_0000a", "Youth Board of Directors", copy.slice(0, 2), apply.buttons),
      options("youth-board-roles", "Serving on the Youth Board", [optionsItem("Why join", [copy[4]]), optionsItem("Roles and responsibilities", [copy[6]])]),
      side("youth-board-criteria", "Who can apply", [copy[9], copy[10]], { tone: "sand", buttons: apply.buttons }),
    ];
  }),

  rebuild("collaborators", (page) => {
    const feature = existing(page, "b_0001m", "split");
    return [
      intro("collaborators-intro", page.title, [feature.doc.content[1]]),
      { ...feature, heading: "Working together", doc: doc(...feature.doc.content.slice(2)) },
      cards("b_0001n", "Community partners", headings(content(page, "b_0001n")[1]), 4),
    ];
  }),

  rebuild("freeclinicteam", (page) => {
    const copy = content(page, "b_00078");
    const roleDocs = existing(page, "b_00079", "buttons").buttons;
    const application = content(page, "b_0007a");
    const apply = existing(page, "b_0007b", "buttons").buttons;
    return [
      intro("b_00078", "Join the Hilltop Free Clinic team", [copy[1]]),
      side("clinic-mission", "Our mission and team", copy.slice(2, 5), { tone: "sand" }),
      options(
        "clinic-volunteering",
        "Volunteering at the clinic",
        [optionsItem("Who can apply", [copy[6]]), optionsItem("Why volunteer", [copy[8]]), optionsItem("What you’ll do", [copy[10]])],
        { columns: 3 },
      ),
      side("b_00079", "How to join", [copy[12]], { tone: "sand", buttons: roleDocs }),
      side("b_0007a", "Apply or contact the clinic", application, { buttons: apply }),
    ];
  }),

  rebuild("hilltopsustainability", (page) => {
    const copy = content(page, "b_0007h");
    const actions = (id: string) => existing(page, id, "buttons").buttons;
    const roles = content(page, "b_0007j");
    const calendar = copy.slice(2).map((node) => {
      const match = prose(node).match(/^(Saturday, .+? 2022) (.+)$/);
      if (!match) throw new Error(`Missing calendar date: ${prose(node)}`);
      return { title: match[2], text: match[1] };
    });
    return [
      intro("b_0007h", page.title, [copy[0]]),
      existing(page, "b_0007g", "image"),
      cards("hilltop-program-calendar", "2022 program calendar", calendar),
      existing(page, "b_0007i", "gallery"),
      options("b_0007j", "2022 ambassador roles", [
        optionsItem("Sustainability ambassador", [roles[1], roles[3]], actions("b_0007k")),
        optionsItem(
          "Volunteer ambassador",
          content(page, "b_0007l").map((node) => paragraph(...itemsOf(node))),
          actions("b_0007m"),
        ),
      ]),
      side("b_0007n", "Promote the program", content(page, "b_0007n").slice(1), { tone: "sand", buttons: actions("b_0007o") }),
    ];
  }),

  rebuild("local-chapters-1", (page) => {
    const copy = content(page, "b_0009b");
    return [
      intro("b_00099", "Local chapters", [content(page, "b_00099")[2]]),
      existing(page, "b_0009a", "image"),
      options("b_0009b", "Starting a chapter", [optionsItem("Benefits", copy.slice(2, 4)), optionsItem("Terms and conditions", copy.slice(6, 8))]),
      options("chapter-levels", "Chapter levels", [
        optionsItem("Startup chapter", [copy[10]]),
        optionsItem("Bronze chapter", [copy[12]]),
        optionsItem("Silver chapter", [copy[14]]),
        optionsItem("Gold chapter", [copy[16]]),
      ]),
      side("b_0009c", "More information", [], { tone: "sand", buttons: existing(page, "b_0009c", "buttons").buttons }),
    ];
  }),

  rebuild("awards", (page) => {
    const copy = content(page, "b_0000s");
    const photo = existing(page, "b_0000r", "image");
    const nominate = existing(page, "b_0000v", "buttons").buttons;
    const criteria = content(page, "b_0000u");
    return [
      { ...intro("b_0000r", page.title, [copy[0]], existing(page, "b_0000t", "buttons").buttons), variant: "image", image: photo.image },
      side("b_0000s", "About the awards", copy.slice(1), { tone: "sand" }),
      side("b_0000u", "Nomination process", [criteria[1]], { buttons: nominate }),
      options(
        "award-criteria",
        "Award criteria",
        [
          optionsItem("Deah’s Changemaker of the Year Award", criteria.slice(5, 7)),
          optionsItem("Deah’s Excellence in Community Service & Leadership Award", criteria.slice(8, 11)),
          optionsItem("Deah’s Community Service Award", criteria.slice(12, 15)),
          optionsItem("Chrys Gee Award", criteria.slice(16, 18)),
        ],
        { intro: prose(criteria[3]) },
      ),
      ...page.blocks.slice(page.blocks.findIndex((block) => block.id === "b_0000w")),
    ];
  }),

  rebuild("news-coverage", (page) => {
    const stories: BlockOf<"options">["items"] = [];
    for (let index = 0; index < page.blocks.length; index++) {
      const image = page.blocks[index];
      const article = page.blocks[index + 1];
      if (image.type !== "image" || article?.type !== "richText") throw new Error("Expected a photo and a news excerpt");
      const [headline, date, outlet, ...copy] = article.doc.content;
      const links = page.blocks[index + 2];
      const buttons = links?.type === "buttons" ? links.buttons : image.link ? [button("Full story", image.link)] : [];
      stories.push({
        ...optionsItem(
          prose(headline),
          [paragraph(`${prose(date)} · ${prose(outlet)}`), ...copy.filter((node) => !/^(◄|►|1 \/ 4)$/.test(prose(node)))],
          buttons,
        ),
        image: image.image,
        imageLink: image.link,
      });
      index += links?.type === "buttons" ? 2 : 1;
    }
    return [
      intro("news-coverage-intro", page.title),
      options("news-coverage-stories", "Media coverage", stories, { imageStyle: "cover", showFullText: false }),
    ];
  }),

  rebuild("press-release", (page) => {
    const copy = content(page, "b_000ea");
    return [
      intro("b_000ea", "Columbus Youth Give Back in Memory of the Chapel Hill Victims", [
        paragraph("Media advisory · ", ...itemsOf(copy[2])),
        ...copy.slice(4, 6),
      ]),
      side("press-campaign", "Community service campaign", copy.slice(6, 9)),
      side("press-local-efforts", "Local efforts and kickoff", copy.slice(9, 13), { tone: "sand" }),
      options(
        "press-upcoming-events",
        "Campaign events",
        copy.slice(14, 19).map((node) => {
          const [heading, body] = firstLineAndBody(node);
          return optionsItem(heading, body);
        }),
      ),
      side("press-contact", "Press contact", [copy[20], paragraph("Zerqa Abid, President, MY Project USA"), copy[23], copy[24]], { tone: "sand" }),
      side("press-about", "About MY Project USA", [copy[19]]),
      side("press-archive", "Press release archive", copy.slice(26)),
    ];
  }),

  rebuild("newsletter", (page) => {
    const copy = content(page, "b_000cl");
    return [intro("b_000cl", "Newsletters and community updates", copy.slice(1, 3)), ...newsletterArchive(copy.slice(3))];
  }),

  rebuild("covid-19-response-center", (page) => {
    const copy = content(page, "b_0003g");
    return [
      intro(
        "b_0003g",
        "Our response to COVID-19",
        content(page, "b_0003e").map((node) => paragraph(...itemsOf(node))),
      ),
      side("covid-response", "Emergency response", copy.slice(0, 3), { tone: "sand" }),
      options("covid-assistance", "Help for individuals and families", [
        optionsItem("Support available", copy.slice(4, 6)),
        optionsItem("Contact", copy.slice(6, 8)),
      ]),
      existing(page, "b_0003d", "image"),
      existing(page, "b_0003f", "embed"),
      side("b_0003h", "Support the response", [], {
        tone: "sand",
        buttons: existing(page, "b_0003h", "buttons").buttons.map((action) =>
          action.href === "/ppe" ? { ...action, label: "Join the #BetterTogether Resources Coalition" } : action,
        ),
      }),
    ];
  }),

  rebuild("ppe", (page) => {
    const copy = content(page, "b_000e6");
    return [
      intro("b_000e6", page.title, [copy[0]]),
      side("ppe-coalition", "About the coalition", copy.slice(1, 3), { tone: "sand" }),
      cards("ppe-supplies", "Supplies", headings(copy[3])),
      options("ppe-forms", "Request or donate PPE", [
        optionsItem("Request PPE", [copy[5]], existing(page, "b_000e7", "buttons").buttons),
        optionsItem("Donate PPE", content(page, "b_000e8").slice(1), existing(page, "b_000e9", "buttons").buttons),
      ]),
    ];
  }),
];

// The live Ventures page stores the funding details in the original presentation images.
// The 0022 migration keeps those images and the existing recurring-donation destination.
export const VENTURE_SLIDES = [
  ["b_000g4", "Social Venture Partnerships cover"],
  ["b_000g5", "Partnership initiative"],
  ["b_000g6", "MY Project USA impact"],
  ["b_000g7", "Partnership principles"],
  ["b_000g8", "Partnership levels"],
  ["b_000g9", "Visionary example"],
  ["b_000ga", "Champion example"],
  ["b_000gb", "Patron example"],
  ["b_000gc", "Guardian example"],
  ["b_000gd", "Next steps"],
] as const;

const ventureLevels = [
  {
    name: "Guardian",
    amount: "$5,000",
    purpose: "Hot meals for Hilltop Tigers and MY Leaders Lab participants",
    details: list(
      "Covers two months of hot meals through MY Community Café.",
      "Helps provide 1,000 hot meals at half the cost to more than 200 young people, about $10,000 worth of food per year.",
      "Supports 150 young people in soccer and school and 50 young people in developing leadership and life skills. Helps keep more than 200 children away from drugs, gangs, and human trafficking.",
      "Estimated impact over three years: $30,000. Twelve partners contribute $60,000 per year toward hot meals for all participants, for an estimated three-year impact of $360,000.",
    ),
  },
  {
    name: "Patron",
    amount: "$10,000",
    purpose: "Payroll for MY Family Pantry",
    details: list(
      "Covers two months of labor for MY Family Pantry.",
      "Helps provide about $340,000 worth of food per year to 4,800 families, or 24,000 people.",
      "Helps two employees keep their jobs and support their families. The example uses employee incomes of $40,000 and $20,000.",
      "Estimated impact over three years: $1 million in food. Six partners contribute $60,000 toward pantry payroll, for an estimated three-year impact of $6 million in food.",
    ),
  },
  {
    name: "Champion",
    amount: "$15,000",
    purpose: "Workforce development and support for young people",
    details: list(
      "Covers workforce development and wraparound services for five young people per year who are homeless, refugees, or immigrants at the Columbus Youth Success Center.",
      "The example uses an average income of $45,000 per person per year, or $225,000 per year for five people, with long-term benefits for families and the economy.",
      "Estimated impact over three years: $675,000. The presentation describes ten partners helping 20 people by contributing $150,000 per year, with an estimated three-year impact of $6.75 million.",
    ),
  },
  {
    name: "Visionary",
    amount: "$20,000",
    purpose: "Operations and development at MY Project USA",
    details: list(
      "Covers one month of administration and development, including accounting, auditing, office management, grant writing, facilities, and transportation expenses that grants do not cover.",
      "The presentation reports about $7 million in annual impact, $585,000 in monthly impact, and 10,000 clients served per month.",
      "Estimated impact over three years: $1.7 million. Ten partners contribute $200,000 per year toward infrastructure and administration, for an estimated three-year impact of $17 million.",
    ),
  },
];

export const VENTURE_BLOCKS: Block[] = [
  intro(
    "b_000g3",
    "Social Venture Partnerships",
    [
      paragraph(
        "Our Social Venture Partnerships bring together philanthropists, businesses, investors and community leaders who want to build sustainable solutions with measurable community impact.",
      ),
    ],
    [button("Explore partnership levels", "#section-venture-levels", "primary")],
  ),
  side(
    "venture-purpose",
    "Invest in your community",
    [
      paragraph(
        "Partners can support initiatives that strengthen youth, families and neighborhoods through food access, healthcare, economic mobility, youth leadership, environmental action and other high-impact community priorities. These partnerships help MY Project USA build stable, scalable programs while creating opportunities for long-term community investment.",
      ),
      paragraph(
        "The initiative supports MY Project USA’s mission and other small nonprofits in need. Partners can choose an area with funding needs that current grants do not cover.",
      ),
    ],
    { tone: "sand" },
  ),
  cards(
    "venture-levels",
    "Partnership levels",
    ventureLevels.map(({ name, amount, purpose }) => ({ title: name, text: `${amount} per year for three years. ${purpose}.` })),
    4,
    "The partnership materials describe all four levels as Zakat eligible and tax exempt.",
  ),
  {
    id: "venture-examples",
    type: "accordion",
    layout: "heading-left",
    heading: "What each level supports",
    items: ventureLevels.map(({ name, purpose, details }) => ({ title: `${name}: ${purpose}`, doc: doc(details) })),
  },
  options("venture-partner-benefits", "For every partner", [
    optionsItem("Partner benefits", [
      list(
        "Measurable social impact",
        "Free tickets to MY Project USA paid events",
        "Monthly meetings and insights",
        "Free advertising opportunities for businesses",
      ),
    ]),
    optionsItem("Partnership principles", [list("Transparency", "Accountability", "Collaboration", "Professionalism", "Sustainability", "Strategy")]),
  ]),
  {
    id: "b_000ge",
    type: "cta",
    heading: "Start a partnership",
    text: "Choose the level of support that fits your goals for the community.",
    buttons: [],
  },
  { id: "venture-presentation", type: "gallery", heading: "Original partnership presentation", layout: "grid", images: [] },
];

export const DONATION_PAYMENT_BLOCKS: Block[] = [
  options("b_0003w", "Other ways to pay", [optionsItem("By check"), optionsItem("Zelle"), optionsItem("Venmo")], { columns: 3 }),
  side("donation-payment-questions", "Donation questions", []),
];
