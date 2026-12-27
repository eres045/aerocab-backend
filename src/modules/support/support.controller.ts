import { Request, Response } from 'express';
import { getIO } from '../../sockets';
import { db } from '../../store/db';
import { SupportTicket } from '../../types/entities';
import { makeId } from '../../utils/id';

export function createTicket(req: Request, res: Response) {
  const { subject, description, raisedBy, role, priority } =
    req.body as Partial<SupportTicket>;
  if (!subject) {
    res.status(400).json({ error: 'subject is required' });
    return;
  }
  const ticket: SupportTicket = {
    id: makeId('TKT'),
    subject,
    description: description ?? '',
    raisedBy: raisedBy ?? 'User',
    role: role ?? 'Rider',
    priority: priority ?? 'Medium',
    status: 'Open',
    createdAt: new Date().toISOString(),
  };
  db.data.tickets.unshift(ticket);
  db.save();
  getIO()?.to('admins').emit('support:ticket', ticket);
  res.status(201).json({ ok: true, ticket });
}

export function listTicketsAdmin(_req: Request, res: Response) {
  res.json({ ok: true, tickets: db.data.tickets });
}

export function updateTicketStatusAdmin(req: Request, res: Response) {
  const ticket = db.data.tickets.find((t) => t.id === req.params.id);
  if (!ticket) {
    res.status(404).json({ error: 'Ticket not found' });
    return;
  }
  const { status } = req.body as { status: SupportTicket['status'] };
  if (['Open', 'In Progress', 'Resolved'].includes(status)) {
    ticket.status = status;
    db.save();
  }
  res.json({ ok: true, ticket });
}
