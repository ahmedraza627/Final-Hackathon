import type { Request, Response } from 'express';
import * as requestService from './request.service.js';

export async function create(req: Request, res: Response): Promise<void> {
  const data = await requestService.createRequest(
    req.user!._id.toString(),
    req.body.title,
    req.body.description
  );
  res.status(201).json({ success: true, data });
}

export async function list(req: Request, res: Response): Promise<void> {
  const result = await requestService.listRequests(
    req.query as unknown as Parameters<typeof requestService.listRequests>[0]
  );
  res.json({
    success: true,
    data: result.data,
    pagination: result.pagination,
  });
}

export async function getById(req: Request, res: Response): Promise<void> {
  const data = await requestService.getRequestById(String(req.params.id));
  res.json({ success: true, data });
}

export async function update(req: Request, res: Response): Promise<void> {
  const data = await requestService.updateRequest(
    String(req.params.id),
    req.user!._id.toString(),
    req.user!.communityRole,
    req.body
  );
  res.json({ success: true, data });
}

export async function remove(req: Request, res: Response): Promise<void> {
  await requestService.deleteRequest(String(req.params.id), req.user!._id.toString());
  res.json({ success: true, data: { message: 'Deleted' } });
}

export async function accept(req: Request, res: Response): Promise<void> {
  const data = await requestService.acceptRequest(
    String(req.params.id),
    req.user!._id.toString(),
    req.user!.communityRole
  );
  res.json({ success: true, data });
}
