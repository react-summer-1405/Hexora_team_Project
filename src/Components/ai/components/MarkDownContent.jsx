
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

const MarkDownContent = ({ item }) => {
  if (item.role !== "assistant") {
    return item.content;
  }

  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      components={{
        table: ({ children }) => (
          <div className="my-3 overflow-x-auto">
            <table className="w-full border-collapse text-right text-xs">
              {children}
            </table>
          </div>
        ),

        th: ({ children }) => (
          <th className="border border-border bg-bg-field p-2 font-bold">
            {children}
          </th>
        ),

        td: ({ children }) => (
          <td className="border border-border p-2">
            {children}
          </td>
        ),

        strong: ({ children }) => (
          <strong className="font-bold text-primary">
            {children}
          </strong>
        ),

        ul: ({ children }) => (
          <ul className="my-2 list-disc space-y-1 pr-5">
            {children}
          </ul>
        ),

        ol: ({ children }) => (
          <ol className="my-2 list-decimal space-y-1 pr-5">
            {children}
          </ol>
        ),

        a: ({ children, href }) => (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary underline"
          >
            {children}
          </a>
        ),
      }}
    >
      {item.content}
    </ReactMarkdown>
  );
};

export default MarkDownContent;
