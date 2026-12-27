import { Request, Response } from 'express';
import { db } from '../../store/db';

export function listPaymentsAdmin(_req: Request, res: Response) {
  const transactions = db.data.transactions;
  const grossRevenue = transactions
    .filter((t) => t.status === 'Paid')
    .reduce((sum, t) => sum + t.amount, 0);
  const totalCommission = transactions
    .filter((t) => t.status === 'Paid')
    .reduce((sum, t) => sum + t.commission, 0);
  const pendingPayouts = transactions
    .filter((t) => t.status === 'Pending')
    .reduce((sum, t) => sum + (t.amount - t.commission), 0);
  const refunds = transactions
    .filter((t) => t.status === 'Refunded')
    .reduce((sum, t) => sum + t.amount, 0);

  res.json({
    ok: true,
    summary: { grossRevenue, totalCommission, pendingPayouts, refunds },
    transactions,
  });
}

export function refundTransactionAdmin(req: Request, res: Response) {
  const txn = db.data.transactions.find((t) => t.id === req.params.id);
  if (!txn) {
    res.status(404).json({ error: 'Transaction not found' });
    return;
  }
  txn.status = 'Refunded';
  txn.commission = 0;
  db.save();
  res.json({ ok: true, transaction: txn });
}
