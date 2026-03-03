import { createClientFromRequest } from 'npm:@base44/sdk@0.8.20';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { baseId, tableId, recordId, fieldName, fileUrl, filename } = body;

    if (!baseId || !tableId || !recordId || !fieldName || !fileUrl) {
      return Response.json({ error: 'baseId, tableId, recordId, fieldName, and fileUrl required' }, { status: 400 });
    }

    const { accessToken } = await base44.asServiceRole.connectors.getConnection('airtable');

    // Get current record
    const getResponse = await fetch(`https://api.airtable.com/v0/${baseId}/${tableId}/${recordId}`, {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
    });

    if (getResponse.status === 401 || getResponse.status === 405) {
      return Response.json({ error: 'Session expired', code: 'SESSION_EXPIRED' }, { status: 401 });
    }

    if (getResponse.status === 429) {
      return Response.json({ error: 'Rate limited', code: 'RATE_LIMITED' }, { status: 429 });
    }

    if (!getResponse.ok) {
      return Response.json({ error: 'Failed to fetch record' }, { status: getResponse.status });
    }

    const record = await getResponse.json();
    const currentAttachments = record.fields?.[fieldName] || [];
    const newAttachment = {
      url: fileUrl,
      filename: filename || 'attachment',
    };

    const updatedAttachments = [...currentAttachments, newAttachment];

    // Update record with new attachment
    const patchResponse = await fetch(`https://api.airtable.com/v0/${baseId}/${tableId}`, {
      method: 'PATCH',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        records: [{
          id: recordId,
          fields: {
            [fieldName]: updatedAttachments,
          },
        }],
      }),
    });

    if (patchResponse.status === 401 || patchResponse.status === 405) {
      return Response.json({ error: 'Session expired', code: 'SESSION_EXPIRED' }, { status: 401 });
    }

    if (patchResponse.status === 429) {
      return Response.json({ error: 'Rate limited', code: 'RATE_LIMITED' }, { status: 429 });
    }

    if (!patchResponse.ok) {
      return Response.json({ error: 'Failed to update record' }, { status: patchResponse.status });
    }

    const updated = await patchResponse.json();
    return Response.json({ record: updated.records[0] });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});