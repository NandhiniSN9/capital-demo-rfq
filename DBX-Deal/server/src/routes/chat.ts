import { Router, Request, Response } from 'express';
import { matchQuestion } from '../services/questionMatcher.js';
import { streamResponse } from '../services/streamSimulator.js';

export const chatRouter = Router();

// POST /api/chat - Start a chat response (returns stream ID)
chatRouter.post('/', (req: Request, res: Response) => {
  const { question, personaId } = req.body;

  if (!question) {
    res.status(400).json({ error: 'Question is required' });
    return;
  }

  const matched = matchQuestion(question, personaId);
  const streamId = `stream-${Date.now()}`;

  // Store the matched response temporarily for streaming
  streamCache.set(streamId, matched);

  // Clean up after 30 seconds
  setTimeout(() => streamCache.delete(streamId), 30000);

  res.json({ streamId, responseId: matched.id });
});

// GET /api/chat/stream/:id - SSE stream for a response
chatRouter.get('/stream/:id', (req: Request, res: Response) => {
  const id = req.params.id as string;
  const response = streamCache.get(id);

  if (!response) {
    res.status(404).json({ error: 'Stream not found' });
    return;
  }

  streamResponse(res, response);
  streamCache.delete(id);
});

// Simple in-memory cache for pending streams
const streamCache = new Map<string, any>();
