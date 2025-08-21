import React from "react";

const parseMarkdown = (content: string): string => {
  // Handling headers
  content = content.replace(/^### (.*$)/gim, "<h3>$1</h3>");
  content = content.replace(/^## (.*$)/gim, "<h2>$1</h2>");
  content = content.replace(/^# (.*$)/gim, "<h1>$1</h1>");

  // Handling bold and italic
  content = content.replace(/\*\*(.*)\*\*/gim, "<strong>$1</strong>");
  content = content.replace(/\*(.*)\*/gim, "<em>$1</em>");

  // Handling links
  content = content.replace(/\[(.*?)\]\((.*?)\)/gim, '<a href="$2">$1</a>');

  // Handling unordered lists (bullet points)
  content = content.replace(/^\s*-\s+(.*$)/gim, "<li>$1</li><br />");
  content = content.replace(/(<li>.*<\/li>)/gim, "<ul>$1</ul>");

  // Handling ordered lists (numbers)
  content = content.replace(/^\s*\d+\.\s+(.*$)/gim, "<li>$1</li><br />");
  content = content.replace(/(<li>.*<\/li>)/gim, "<ol>$1</ol>");

  // Handling line breaks
  content = content.replace(/\n$/gim, "<br />");

  return content.trim();
};

const MarkdownRenderer: React.FC<{ content: string }> = ({ content }) => {
  const parsedContent = parseMarkdown(content);

  return (
    <div
      className="markdown-body"
      dangerouslySetInnerHTML={{ __html: parsedContent }}
    />
  );
};

export default MarkdownRenderer;
