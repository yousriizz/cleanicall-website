import { contact } from '@/lib/contact';

export function GET() {
  const vcard = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    "FN:Cleanic'All",
    "N:Cleanic'All;;;;",
    "ORG:Cleanic'All",
    `TEL;TYPE=WORK,VOICE:${contact.telephone.replace('tel:', '')}`,
    `EMAIL;TYPE=INTERNET,WORK:${contact.email}`,
    'URL:https://cleanicall.com',
    'END:VCARD',
    '',
  ].join('\r\n');

  return new Response(vcard, {
    headers: {
      'Content-Type': 'text/vcard; charset=utf-8',
      'Content-Disposition': 'attachment; filename="CleanicAll.vcf"',
    },
  });
}
