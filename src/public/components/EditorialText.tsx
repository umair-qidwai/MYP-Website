import { richToText, type RichDoc, type RichNode } from "@shared/richtext";
import { RichText } from "./RichText";

export function needsDesktopLayout(doc: RichDoc) {
  const text = richToText(doc);
  const sections = doc.content.filter((node) => richToText([node])).length;
  const listItems = doc.content.reduce((count, node) => {
    return count + (node.type === "bulletList" || node.type === "orderedList" ? (node.content?.length ?? 0) : 0);
  }, 0);
  return sections >= 4 || listItems >= 5 || text.length >= 360 || (sections >= 3 && text.length >= 240);
}

/** Give imported text its original headings and reading order at either width. */
export function EditorialText({ doc }: { doc: RichDoc }) {
  const sections: { headings: RichNode[]; body: RichNode[] }[] = [{ headings: [], body: [] }];
  for (const node of doc.content) {
    const current = sections[sections.length - 1];
    const text = richToText([node]);
    if (node.type === "heading" && text && text.length <= 100) {
      if (current.body.length) sections.push({ headings: [node], body: [] });
      else current.headings.push(node);
    } else if (text || node.type === "horizontalRule") {
      current.body.push(node);
    }
  }

  return (
    <div className="space-y-9 md:space-y-12">
      {sections.map(({ headings, body }, index) => {
        const sideHeading = headings.length > 0 && body.length > 0;
        if (sideHeading) {
          return (
            <div key={index} className="section-split">
              <RichText doc={{ type: "doc", content: headings }} />
              <RichText doc={{ type: "doc", content: body }} />
            </div>
          );
        }
        return <RichText key={index} doc={{ type: "doc", content: [...headings, ...body] }} className={`prose-myp ${body.length ? "prose-columns" : ""}`} />;
      })}
    </div>
  );
}
