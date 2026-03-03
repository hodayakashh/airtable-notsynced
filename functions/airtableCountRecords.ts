import { createClientFromRequest } from 'npm:@base44/sdk@0.8.20';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { baseId, tableId } = body;

    if (!baseId || !tableId) {
      return Response.json({ error: 'baseId and tableId required' }, { status: 400 });
    }

    const { accessToken } = await base44.asServiceRole.connectors.getConnection('airtable');

    let count = 0;
    let offset: string | undefined;

    while (true) {
      const url = new URL(`https://api.airtable.com/v0/${baseId}/${tableId}`);
      url.searchParams.append('pageSize', '100');
      url.searchParams.append('fields[]', 'id');
      if (offset) {
        url.searchParams.append('offset', offset);
      }

      const response = await fetch(url.toString(), {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.status === 401 || response.status === 405) {
        return Response.json({ error: 'Session expired', code: 'SESSION_EXPIRED' }, { status: 401 });
      }

      if (response.status === 429) {
        return Response.json({ error: 'Rate limited', code: 'RATE_LIMITED' }, { status: 429 });
      }

      if (!response.ok) {
        const error = await response.text();
        return Response.json({ error: `Airtable API error: ${response.status}` }, { status: response.status });
      }

      const data = await response.json();
      count += data.records?.length || 0;

      if (!data.offset) {
        break;
      }
      offset = data.offset;
    }

    return Response.json({ count });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});