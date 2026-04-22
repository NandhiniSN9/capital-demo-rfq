import { Router, Request, Response } from 'express';

export const documentsRouter = Router();

// GET /api/documents - List all documents (used for initial load)
documentsRouter.get('/', (_req: Request, res: Response) => {
  // Documents are managed client-side with sample data
  // This endpoint exists for completeness
  res.json({ documents: [] });
});

// POST /api/documents/upload - Simulate document upload
documentsRouter.post('/upload', (req: Request, res: Response) => {
  const { fileName, fileType } = req.body;

  // Simulate processing delay
  const docId = `doc-${Date.now()}`;

  res.json({
    id: docId,
    name: fileName || 'Uploaded Document',
    status: 'processing',
    message: 'Document is being processed',
  });
});
