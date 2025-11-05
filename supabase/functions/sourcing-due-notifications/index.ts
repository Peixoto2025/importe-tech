import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

export const handler = async (_req: Request): Promise<Response> => {
  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
  );

  // Busca staff (admin/consultor)
  const { data: staff } = await supabase
    .from("profiles")
    .select("id, role")
    .in("role", ["admin", "consultor"]);

  // Busca solicitações próximas do vencimento
  const { data: dueSoon } = await supabase.rpc("rpc_sourcing_due_soon");
  const rows = dueSoon ?? [];

  let notificationCount = 0;

  // Para cada solicitação próxima do vencimento
  for (const request of rows) {
    // Notifica todos os membros do staff
    for (const user of staff || []) {
      const { error } = await supabase
        .from("notifications")
        .insert({
          user_id: user.id,
          request_id: request.id,
          kind: request.kind || 'sourcing_due',
          payload: {
            due_date: request.due_date,
            title: request.title,
            user_id: request.user_id,
            priority: request.priority || 'medium'
          }
        });

      if (!error) {
        notificationCount++;
      }
    }
  }

  return new Response(
    JSON.stringify({
      success: true,
      requests_found: rows.length,
      notifications_sent: notificationCount,
      timestamp: new Date().toISOString()
    }),
    {
      headers: { "content-type": "application/json" }
    }
  );
};