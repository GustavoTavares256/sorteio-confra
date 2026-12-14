/** Normaliza telefone para o formato do wa.me (assume Brasil se não houver DDI). */
export function toWhatsAppNumber(phone) {
  if (!phone) return '';
  const digits = phone.replace(/\D/g, '');
  if (phone.trim().startsWith('+')) return digits;
  if (digits.length === 10 || digits.length === 11) return `55${digits}`;
  return digits;
}

export function participantMessage({ name, eventName, url }) {
  return `Olá, ${name}! 🎁\n\nVocê está no amigo secreto *${eventName}*.\n`
    + `Descubra quem você tirou neste link exclusivo:\n${url}\n\n`
    + '🤫 O link é só seu: não compartilhe com ninguém!';
}

export function whatsappUrl(phone, text) {
  const number = toWhatsAppNumber(phone);
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}
