import { createClientFromRequest } from 'npm:@base44/sdk@0.8.20';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { baseId, linkedTableId } = body;

    if (!baseId || !linkedTableId) {
      return Response.json({ error: 'baseId and linkedTableId required' }, { status: 400 });
    }

    const { accessToken } = await base44.asServiceRole.connectors.getConnection('airtable');

    let allRecords = [];
    let offset: string | undefined;

    while (true) {
      const url = new URL(`https://api.airtable.com/v0/${baseId}/${linkedTableId}`);
      url.searchParams.append('pageSize', '100');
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
      allRecords = allRecords.concat(data.records || []);

      if (!data.offset) {
        break;
      }
      offset = data.offset;
    }

    return Response.json({ records: allRecords });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});