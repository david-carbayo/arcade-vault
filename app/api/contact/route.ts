import { Resend } from 'resend';

// User input goes into the email's HTML, so escape it.
function escapeHtml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const { name, email, msg } = body ?? {};

  if (
    typeof name !== 'string' ||
    !name.trim() ||
    typeof email !== 'string' ||
    !email.trim() ||
    typeof msg !== 'string' ||
    !msg.trim()
  ) {
    return Response.json(
      { error: 'Todos los campos son requeridos.' },
      { status: 400 },
    );
  }

  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACTO_DESTINO;
  if (!apiKey || !to) {
    return Response.json(
      { error: 'El formulario de contacto no está configurado.' },
      { status: 500 },
    );
  }

  // Created per request, not at module load, so the build does not need the key.
  const resend = new Resend(apiKey);

  try {
    const { error } = await resend.emails.send({
      from: 'onboarding@resend.dev',
      to,
      replyTo: email,
      subject: `[Arcade Vault] Mensaje de ${name.replace(/[\r\n]+/g, ' ')}`,
      html: `
        <h2>Nuevo mensaje de contacto</h2>
        <p><strong>Nombre:</strong> ${escapeHtml(name)}</p>
        <p><strong>Email:</strong> ${escapeHtml(email)}</p>
        <p><strong>Mensaje:</strong></p>
        <p>${escapeHtml(msg).replace(/\n/g, '<br>')}</p>
      `,
    });
    if (error) throw new Error(error.message);

    return Response.json({ ok: true });
  } catch (err) {
    console.error('Contact form email failed:', err);
    return Response.json(
      { error: 'No se pudo enviar el mensaje.' },
      { status: 500 },
    );
  }
}
