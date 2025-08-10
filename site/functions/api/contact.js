// pages function: handles POST /api/contact
export async function onRequestPost(context) {
  const { request, env } = context;
  try {
    const body = await request.json();
    const name = (body.name || '').trim();
    const email = (body.email || '').trim();
    const phone = (body.phone || '').trim();
    const company = (body.company || '').trim();
    const message = (body.message || '').trim();

    if (!name || !email || !message) {
      return new Response(JSON.stringify({ error: 'Missing required fields' }), { status: 400, headers: { 'content-type': 'application/json' } });
    }

    // Compose SendGrid v3 payload
    const payload = {
      personalizations: [
        { to: [{ email: env.TO_EMAIL || 'info@ingresoln.com' }], subject: `Website contact: ${name}` }
      ],
      from: { email: env.FROM_EMAIL || 'noreply@ingresoln.com', name: 'Ingresoln Website' },
      content: [
        {
          type: 'text/plain',
          value: `Name: ${name}\nEmail: ${email}\nPhone: ${phone}\nCompany: ${company}\n\nMessage:\n${message}`
        }
      ]
    };

    // Send via SendGrid (requires SENDGRID_API_KEY secret)
    const sgRes = await fetch('https://api.sendgrid.com/v3/mail/send', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${env.SENDGRID_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    if (!sgRes.ok) {
      const detail = await sgRes.text();
      return new Response(JSON.stringify({ error: 'Email service failed', detail }), { status: 502, headers: { 'content-type': 'application/json' } });
    }

    return new Response(JSON.stringify({ ok: true }), { status: 200, headers: { 'content-type': 'application/json' }});
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500, headers: { 'content-type': 'application/json' }});
  }
}
