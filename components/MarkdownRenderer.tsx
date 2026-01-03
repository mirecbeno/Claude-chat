import React from 'react';
import ReactMarkdown from 'react-markdown';

interface MarkdownRendererProps {
  content: string;
}

export const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content }) => {
  return (
    <div className="prose prose-stone max-w-none prose-p:leading-relaxed prose-pre:bg-stone-100 prose-pre:border prose-pre:border-stone-200 prose-pre:text-stone-800">
      <ReactMarkdown>{content}</ReactMarkdown>
    </div>
  );
};
