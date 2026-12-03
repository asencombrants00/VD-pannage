import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': 'https://vdepannage.fr',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Vary': 'Origin',
};

function json(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json; charset=utf-8' },
  });
}

function getPublishableKey(): string {
  const direct = Deno.env.get('SUPABASE_ANON_KEY') || Deno.env.get('SUPABASE_PUBLISHABLE_KEY');
  if (direct) return direct;
  const keyMap = Deno.env.get('SUPABASE_PUBLISHABLE_KEYS');
  if (keyMap) {
    try { const parsed = JSON.parse(keyMap); if (parsed.default) return parsed.default; } catch { /* ignore */ }
  }
  throw new Error('Clé publique Supabase absente.');
}

function getServiceKey(): string {
  const direct = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || Deno.env.get('SUPABASE_SECRET_KEY');
  if (direct) return direct;
  const secretMap = Deno.env.get('SUPABASE_SECRET_KEYS');
  if (secretMap) {
    try {
      const parsed = JSON.parse(secretMap);
      if (parsed.default) return parsed.default;
    } catch { /* configuration error handled below */ }
  }
  throw new Error('Clé serveur Supabase absente.');
}

function decodeClaims(token: string): Record<string, unknown> {
  const part = token.split('.')[1];
  if (!part) throw new Error('Session non valide.');
  const normalized = part.replace(/-/g, '+').replace(/_/g, '/');
  return JSON.parse(atob(normalized.padEnd(Math.ceil(normalized.length / 4) * 4, '=')));
}

function randomCode(): string {
  const values = new Uint32Array(1);
  crypto.getRandomValues(values);
  return String(100000 + (values[0] % 900000));
}

async function hashCode(code: string, pepper: string, userId: string, sessionId: string): Promise<string> {
  const value = new TextEncoder().encode(`${pepper}:${userId}:${sessionId}:${code}`);
  const digest = await crypto.subtle.digest('SHA-256', value);
  return Array.from(new Uint8Array(digest)).map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

function sameHash(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let result = 0;
  for (let i = 0; i < a.length; i++) result |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return result === 0;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ ok: false, error: 'Méthode non autorisée.' }, 405);

  try {
    const origin = req.headers.get('Origin') || '';
    if (origin && !['https://vdepannage.fr', 'https://www.vdepannage.fr'].includes(origin)) {
      return json({ ok: false, error: 'Origine non autorisée.' }, 403);
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const anonKey = getPublishableKey();
    const serviceKey = getServiceKey();
    const adminEmail = (Deno.env.get('ADMIN_EMAIL') || 'v.depannage@protonmail.com').toLowerCase();
    if (!supabaseUrl || !anonKey) throw new Error('Configuration Supabase incomplète.');

    const authorization = req.headers.get('Authorization') || '';
    const token = authorization.replace(/^Bearer\s+/i, '');
    if (!token) return json({ ok: false, error: 'Connexion requise.' }, 401);

    const authClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: `Bearer ${token}` } },
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: userData, error: userError } = await authClient.auth.getUser();
    const user = userData?.user;
    if (userError || !user || (user.email || '').toLowerCase() !== adminEmail) {
      return json({ ok: false, error: 'Accès administrateur refusé.' }, 403);
    }

    const claims = decodeClaims(token);
    const sessionId = String(claims.session_id || '');
    if (!sessionId) return json({ ok: false, error: 'Session de connexion non reconnue.' }, 401);

    const admin = createClient(supabaseUrl, serviceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const body = await req.json().catch(() => ({}));
    const action = String(body.action || '');

    if (action === 'status') {
      const { data, error } = await admin.from('vd_admin_verified_sessions')
        .select('id,expires_at,revoked_at')
        .eq('user_id', user.id)
        .eq('auth_session_id', sessionId)
        .is('revoked_at', null)
        .gt('expires_at', new Date().toISOString())
        .maybeSingle();
      if (error) throw error;
      return json({ ok: true, verified: Boolean(data) });
    }

    if (action === 'start') {
      const resendKey = Deno.env.get('RESEND_API_KEY');
      const fromEmail = Deno.env.get('MAIL_FROM');
      const pepper = Deno.env.get('OTP_PEPPER');
      if (!resendKey || !fromEmail || !pepper) {
        return json({ ok: false, error: 'L’envoi du code e-mail n’est pas encore configuré.' }, 503);
      }

      const fifteenMinutesAgo = new Date(Date.now() - 15 * 60 * 1000).toISOString();
      const { data: recent, error: recentError } = await admin.from('vd_admin_email_challenges')
        .select('created_at')
        .eq('user_id', user.id)
        .eq('auth_session_id', sessionId)
        .gte('created_at', fifteenMinutesAgo)
        .order('created_at', { ascending: false });
      if (recentError) throw recentError;
      if ((recent || []).length >= 3) return json({ ok: false, error: 'Trop de codes demandés. Réessayez dans quelques minutes.' }, 429);
      if (recent?.[0] && Date.now() - new Date(recent[0].created_at).getTime() < 45_000) {
        return json({ ok: false, error: 'Veuillez patienter avant de demander un nouveau code.' }, 429);
      }

      const code = randomCode();
      const codeHash = await hashCode(code, pepper, user.id, sessionId);
      const expiresAt = new Date(Date.now() + 5 * 60 * 1000).toISOString();
      const { error: insertError } = await admin.from('vd_admin_email_challenges').insert({
        user_id: user.id,
        auth_session_id: sessionId,
        code_hash: codeHash,
        expires_at: expiresAt,
      });
      if (insertError) throw insertError;

      const mailResponse = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${resendKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from: fromEmail,
          to: [adminEmail],
          subject: 'Votre code de sécurité — V Dépannage',
          html: `<div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;color:#171717"><h2 style="color:#e96516">V Dépannage — Administration</h2><p>Votre code de connexion est :</p><p style="font-size:32px;font-weight:700;letter-spacing:8px">${code}</p><p>Ce code est valable 5 minutes. Ne le communiquez à personne.</p><p>Si vous n'êtes pas à l'origine de cette demande, ignorez ce message.</p></div>`,
        }),
      });
      if (!mailResponse.ok) {
        const details = await mailResponse.text();
        console.error('Resend error', details);
        return json({ ok: false, error: 'Le code n’a pas pu être envoyé. Vérifiez la configuration e-mail.' }, 502);
      }
      return json({ ok: true, sent: true });
    }

    if (action === 'verify') {
      const code = String(body.code || '').trim();
      if (!/^\d{6}$/.test(code)) return json({ ok: false, error: 'Code à 6 chiffres attendu.' }, 400);
      const pepper = Deno.env.get('OTP_PEPPER');
      if (!pepper) throw new Error('Configuration de sécurité incomplète.');

      const { data: challenge, error: challengeError } = await admin.from('vd_admin_email_challenges')
        .select('id,code_hash,expires_at,attempts')
        .eq('user_id', user.id)
        .eq('auth_session_id', sessionId)
        .is('consumed_at', null)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();
      if (challengeError) throw challengeError;
      if (!challenge || new Date(challenge.expires_at).getTime() < Date.now()) {
        return json({ ok: false, error: 'Code expiré. Demandez un nouveau code.' }, 400);
      }
      if (challenge.attempts >= 5) return json({ ok: false, error: 'Trop de tentatives. Demandez un nouveau code.' }, 429);

      const expected = await hashCode(code, pepper, user.id, sessionId);
      if (!sameHash(expected, challenge.code_hash)) {
        await admin.from('vd_admin_email_challenges').update({ attempts: challenge.attempts + 1 }).eq('id', challenge.id);
        return json({ ok: false, error: 'Code incorrect. Vérifiez le message reçu et réessayez.' }, 400);
      }

      const now = new Date().toISOString();
      await admin.from('vd_admin_email_challenges').update({ consumed_at: now }).eq('id', challenge.id);
      const expires = new Date(Date.now() + 45 * 60 * 1000).toISOString();
      const { error: sessionError } = await admin.from('vd_admin_verified_sessions').upsert({
        user_id: user.id,
        auth_session_id: sessionId,
        verified_at: now,
        expires_at: expires,
        revoked_at: null,
      }, { onConflict: 'auth_session_id' });
      if (sessionError) throw sessionError;
      return json({ ok: true, verified: true, expiresAt: expires });
    }

    return json({ ok: false, error: 'Action inconnue.' }, 400);
  } catch (error) {
    console.error(error);
    return json({ ok: false, error: 'Une erreur est survenue pendant la vérification.' }, 500);
  }
});
