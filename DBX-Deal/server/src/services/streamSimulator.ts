import { Response } from 'express';
import { MockResponse } from './questionMatcher.js';

export function streamResponse(res: Response, response: MockResponse): void {
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    Connection: 'keep-alive',
  });

  const fullText = `${response.summary}\n\n${response.detailedAnalysis}`;

  // Split into small chunks (3-6 chars each, trying to break on word boundaries)
  const chunks: string[] = [];
  let i = 0;
  while (i < fullText.length) {
    const chunkSize = Math.floor(Math.random() * 4) + 3; // 3-6 chars
    let end = Math.min(i + chunkSize, fullText.length);

    // Try to break on word boundary if within range
    if (end < fullText.length) {
      const nextSpace = fullText.indexOf(' ', end);
      if (nextSpace !== -1 && nextSpace - i < 10) {
        end = nextSpace + 1;
      }
    }

    chunks.push(fullText.slice(i, end));
    i = end;
  }

  let chunkIndex = 0;
  const intervalMs = 15; // Fast streaming for snappy feel

  const interval = setInterval(() => {
    if (chunkIndex >= chunks.length) {
      // Send metadata as final event
      const metadata = {
        citations: response.citations,
        calculations: response.calculations || [],
        sourceExcerpts: response.sourceExcerpts,
        confidence: response.confidence,
        confidenceReason: response.confidenceReason,
        assumptions: response.assumptions,
        relatedQuestions: response.relatedQuestions,
      };

      res.write(`event: metadata\ndata: ${JSON.stringify(metadata)}\n\n`);
      res.write(`event: done\ndata: {}\n\n`);
      clearInterval(interval);
      res.end();
      return;
    }

    res.write(`data: ${JSON.stringify({ token: chunks[chunkIndex] })}\n\n`);
    chunkIndex++;
  }, intervalMs);

  // Clean up on client disconnect
  res.on('close', () => {
    clearInterval(interval);
  });
}
