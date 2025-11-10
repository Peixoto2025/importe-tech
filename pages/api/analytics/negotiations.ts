import { NextApiRequest, NextApiResponse } from 'next';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { period = '30d' } = req.query;
    
    // Calcular data de início baseada no período
    const daysAgo = period === '7d' ? 7 : period === '30d' ? 30 : 90;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - daysAgo);

    // Consultar RFQs
    const { data: rfqs, error: rfqError } = await supabase
      .from('rfqs')
      .select(`
        id,
        status,
        created_at,
        due_date,
        assigned_to,
        profiles!rfqs_assigned_to_fkey(full_name)
      `)
      .gte('created_at', startDate.toISOString());

    if (rfqError) throw rfqError;

    // Consultar Sourcing Requests
    const { data: sourcingRequests, error: sourcingError } = await supabase
      .from('sourcing_requests')
      .select(`
        id,
        status,
        created_at,
        due_date,
        assigned_to,
        profiles!sourcing_requests_assigned_to_fkey(full_name)
      `)
      .gte('created_at', startDate.toISOString());

    if (sourcingError) throw sourcingError;

    // Combinar dados
    const allRequests = [
      ...(rfqs || []).map(r => ({ ...r, type: 'rfq' })),
      ...(sourcingRequests || []).map(r => ({ ...r, type: 'sourcing' }))
    ];

    // Calcular totais por status
    const totals = {
      open: allRequests.filter(r => r.status === 'open' || r.status === 'pending').length,
      in_progress: allRequests.filter(r => r.status === 'in_progress' || r.status === 'processing').length,
      closed: allRequests.filter(r => r.status === 'closed' || r.status === 'completed').length,
      total: allRequests.length
    };

    // Calcular SLA
    const now = new Date();
    const due_in_24h = allRequests.filter(r => {
      if (!r.due_date) return false;
      const dueDate = new Date(r.due_date);
      const timeDiff = dueDate.getTime() - now.getTime();
      const hoursDiff = timeDiff / (1000 * 3600);
      return hoursDiff > 0 && hoursDiff <= 24;
    }).length;

    const overdue = allRequests.filter(r => {
      if (!r.due_date) return false;
      const dueDate = new Date(r.due_date);
      return dueDate < now && (r.status === 'open' || r.status === 'pending' || r.status === 'in_progress' || r.status === 'processing');
    }).length;

    const sla = { due_in_24h, overdue };

    // Agrupar por admin
    const adminCounts = new Map();
    allRequests.forEach(r => {
      if (r.assigned_to) {
        const adminName = r.profiles?.full_name || 'Admin';
        const current = adminCounts.get(r.assigned_to) || { admin_id: r.assigned_to, admin_name: adminName, count: 0 };
        current.count++;
        adminCounts.set(r.assigned_to, current);
      }
    });

    const by_admin = Array.from(adminCounts.values()).sort((a, b) => b.count - a.count);

    // Dados por período (últimos 7 dias)
    const dailyData = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dayStart = new Date(date.setHours(0, 0, 0, 0));
      const dayEnd = new Date(date.setHours(23, 59, 59, 999));
      
      const dayRequests = allRequests.filter(r => {
        const createdAt = new Date(r.created_at);
        return createdAt >= dayStart && createdAt <= dayEnd;
      });

      dailyData.push({
        date: dayStart.toISOString().split('T')[0],
        total: dayRequests.length,
        open: dayRequests.filter(r => r.status === 'open' || r.status === 'pending').length,
        closed: dayRequests.filter(r => r.status === 'closed' || r.status === 'completed').length
      });
    }

    const response = {
      totals,
      sla,
      by_admin,
      daily_data: dailyData,
      period,
      last_updated: new Date().toISOString()
    };

    res.status(200).json(response);
  } catch (error) {
    console.error('Analytics negotiations error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}