export function parseBookingNote(noteStr) {
  const raw = String(noteStr || '').trim();
  if (!raw) {
    return {
      name: '',
      mobile: '',
      mode: '',
      acharya: '',
      details: '',
      question: '',
      isStructured: false,
    };
  }

  const parts = raw
    .split('|')
    .map((p) => p.trim())
    .filter(Boolean);

  const out = {
    name: '',
    mobile: '',
    mode: '',
    acharya: '',
    details: '',
    question: '',
    isStructured: false,
  };

  const extras = [];
  for (const part of parts) {
    if (/^Name:/i.test(part)) {
      out.name = part.replace(/^Name:\s*/i, '').trim();
      out.isStructured = true;
    } else if (/^Mobile:/i.test(part)) {
      out.mobile = part.replace(/^Mobile:\s*/i, '').trim();
      out.isStructured = true;
    } else if (/^Mode:/i.test(part)) {
      out.mode = part.replace(/^Mode:\s*/i, '').trim();
      out.isStructured = true;
    } else if (/^Acharya:/i.test(part)) {
      out.acharya = part.replace(/^Acharya:\s*/i, '').trim();
      out.isStructured = true;
    } else if (/^Details:/i.test(part)) {
      out.details = part.replace(/^Details:\s*/i, '').trim();
      out.isStructured = true;
    } else {
      extras.push(part);
    }
  }

  out.question = extras.join(' • ');
  return out;
}
