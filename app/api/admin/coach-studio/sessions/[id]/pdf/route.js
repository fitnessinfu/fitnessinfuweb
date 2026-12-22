import fs from 'node:fs';
import path from 'node:path';
import React from 'react';
import { NextResponse } from 'next/server';
import { renderToBuffer } from '@react-pdf/renderer';
import { requireAdminApi } from '@/lib/adminAuth';
import { getCoachSessionById, isValidObjectId } from '@/models/CoachSession';
import { sanitizeFilename } from '@/lib/coach-studio/helpers';
import CoachSessionPdf from '@/lib/coach-studio/pdf/CoachSessionPdf';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

let cachedLogoDataUri = null;

function getLogoDataUri() {
  if (cachedLogoDataUri !== null) return cachedLogoDataUri;
  try {
    const logoPath = path.join(process.cwd(), 'public', 'logo.jpeg');
    if (fs.existsSync(logoPath)) {
      const buffer = fs.readFileSync(logoPath);
      cachedLogoDataUri = `data:image/jpeg;base64,${buffer.toString('base64')}`;
      return cachedLogoDataUri;
    }
  } catch (err) {
    console.error('Failed to read Fitnessinfu logo for PDF:', err);
  }
  cachedLogoDataUri = '';
  return cachedLogoDataUri;
}

export async function GET(request, context) {
  const auth = await requireAdminApi();
  if (!auth.authorized) return auth.response;

  try {
    const { id } = await context.params;
    if (!isValidObjectId(id)) {
      return NextResponse.json({ error: 'Invalid session ID.' }, { status: 400 });
    }

    const session = await getCoachSessionById(id, auth.admin);
    if (!session) {
      return NextResponse.json({ error: 'Coaching session not found.' }, { status: 404 });
    }

    const logoDataUri = getLogoDataUri();
    const pdfBuffer = await renderToBuffer(
      React.createElement(CoachSessionPdf, { session, logoDataUri })
    );

    const { searchParams } = new URL(request.url);
    const isDownload = searchParams.get('download') === '1';
    const filename = `${sanitizeFilename(session.sessionName)}-${session.sessionDate || 'session'}.pdf`;

    return new Response(pdfBuffer, {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `${isDownload ? 'attachment' : 'inline'}; filename="${filename}"`,
        'Cache-Control': 'private, no-store, max-age=0',
      },
    });
  } catch (error) {
    if (error.statusCode === 403) {
      return NextResponse.json({ error: 'Forbidden: You do not have access to this PDF.' }, { status: 403 });
    }
    console.error('Coach Studio PDF export error:', error);
    return NextResponse.json({ error: 'Failed to generate coaching session PDF.' }, { status: 500 });
  }
}
