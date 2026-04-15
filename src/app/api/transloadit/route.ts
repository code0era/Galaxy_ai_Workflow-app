import { NextResponse } from 'next/server';
import crypto from 'crypto';

export async function GET() {
  const authKey = process.env.NEXT_PUBLIC_TRANSLOADIT_KEY;
  const templateId = process.env.NEXT_PUBLIC_TRANSLOADIT_TEMPLATE_ID;
  const secret = process.env.TRANSLOADIT_SECRET;

  if (!authKey || !templateId || !secret) {
    return NextResponse.json({ error: 'Missing config' }, { status: 500 });
  }

  const expiresDate = new Date();
  expiresDate.setMinutes(expiresDate.getMinutes() + 60);
  const expires = expiresDate.toISOString().replace(/T/, ' ').replace(/-/g, '/').replace(/\..+/, '+00:00');

  const params = JSON.stringify({
    auth: { key: authKey, expires },
    template_id: templateId,
  });

  // Transloadit signature uses SHA384 (or sha1 for old accounts, but standard is signature algorithm specification)
  // Actually, the new Uppy transloadit format signature logic: "sha384:HASH"
  const hash = crypto.createHmac('sha384', secret).update(Buffer.from(params, 'utf-8')).digest('hex');
  const signature = `sha384:${hash}`;

  return NextResponse.json({ params: JSON.parse(params), signature });
}
