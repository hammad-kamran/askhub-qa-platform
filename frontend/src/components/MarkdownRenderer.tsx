/**
 * PROPRIETARY AND CONFIDENTIAL
 * Copyright © 2026 MindHYVE.ai, Inc. All Rights Reserved.
 *
 * MindHYVE.ai, Inc.
 * 1501 Quail St, Suite 130, Newport Beach, CA 92660
 * +1 (949) 200-8668 | legal@mindhyve.ai
 */

import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface MarkdownRendererProps {
  content: string;
}

const markdownStyles: Record<string, React.CSSProperties> = {
  container: {
    fontSize: '0.9375rem',
    lineHeight: 1.7,
    wordBreak: 'break-word',
  },
};

export function MarkdownRenderer({ content }: MarkdownRendererProps) {
  return (
    <div style={markdownStyles.container} className="markdown-body">
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
    </div>
  );
}
