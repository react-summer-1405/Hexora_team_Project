const HEADER_SIZES = {
  1: "text-2xl",
  2: "text-xl",
  3: "text-lg",
  4: "text-base",
};

const normalizeSpaces = (text) => text.replace(/&nbsp;|&#160;|&#xA0;/gi, " ");

const clean = (text = "") => {
  if (typeof text !== "string") return "";

  return normalizeSpaces(text)
    .replace(/\s*\n\s*/g, " ")
    .trim();
};

const parseContent = (data) => {
  if (!data) return null;

  if (typeof data === "object") return data;

  if (typeof data !== "string") return null;

  try {
    return JSON.parse(data);
  } catch {
    return null;
  }
};

const EditorList = ({ items = [], ordered = false }) => {
  const ListTag = ordered ? "ol" : "ul";

  return (
    <ListTag
      className={`flex min-w-0 max-w-full flex-col gap-2 ps-6 text-base font-medium text-text-dark ${
        ordered ? "list-decimal" : "list-disc"
      }`}
    >
      {items.map((item, index) => {
        const content = typeof item === "string" ? item : item?.content;

        return (
          <li className="min-w-0 max-w-full break-words" key={index}>
            <span dir="auto">{clean(content)}</span>

            {item?.items?.length > 0 && (
              <div className="mt-2">
                <EditorList items={item.items} ordered={ordered} />
              </div>
            )}
          </li>
        );
      })}
    </ListTag>
  );
};

const EditorRenderer = ({ data }) => {
  const parsed = parseContent(data);

  if (!parsed?.blocks || !Array.isArray(parsed.blocks)) {
    return typeof data === "string" ? (
      <p
        dir="auto"
        className="w-full whitespace-pre-line text-base font-medium text-text-dark"
      >
        {normalizeSpaces(data)}
      </p>
    ) : null;
  }

  return (
    <div className="flex w-full min-w-0 max-w-full flex-col gap-4">
      {parsed.blocks.map((block, index) => {
        switch (block.type) {
          case "header": {
            const level = block.data?.level || 2;
            const Tag = `h${level}`;

            return (
              <Tag
                key={block.id || index}
                dir="auto"
                className={`mt-2 min-w-0 max-w-full break-words font-bold text-text-dark ${
                  HEADER_SIZES[level] || "text-xl"
                }`}
              >
                {clean(block.data?.text)}
              </Tag>
            );
          }

          case "paragraph":
            return (
              <p
                key={block.id || index}
                dir="auto"
                className="min-w-0 max-w-full break-words whitespace-pre-wrap text-base font-medium leading-8 text-text-dark"
              >
                {clean(block.data?.text)}
              </p>
            );

          case "list": {
            const isOrdered = block.data?.style === "ordered";

            return (
              <EditorList
                key={block.id || index}
                items={block.data?.items || []}
                ordered={isOrdered}
              />
            );
          }

          case "quote":
            return (
              <blockquote
                key={block.id || index}
                className="min-w-0 max-w-full break-words border-s-4 border-primary ps-4 text-base font-medium leading-8 text-text-dark"
              >
                <p dir="auto">{clean(block.data?.text)}</p>

                {block.data?.caption && (
                  <footer dir="auto" className="mt-2 text-sm text-text-muted">
                    {clean(block.data.caption)}
                  </footer>
                )}
              </blockquote>
            );

          default:
            return null;
        }
      })}
    </div>
  );
};

export default EditorRenderer;
