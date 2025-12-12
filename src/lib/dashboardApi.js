// Minimal client for Bhashini Dashboard auth endpoints

const API_BASE = 'https://dashboard-be.bhashini.co.in/v1';

function defaultHeaders() {
  return {
    'Accept': 'application/json, text/plain, */*',
    // Some APIs validate Referer; include the public dashboard origin as in curl
    'Referer': 'https://dashboard.bhashini.co.in/',
  };
}

function normalizeBase64Image(input) {
  if (!input || typeof input !== 'string') return null;
  let s = input.trim();
  // If already a data URL or http(s) URL, return as-is
  if (/^data:image\//i.test(s) || /^https?:\/\//i.test(s)) return s;
  // If it starts with just 'base64,', strip the label
  s = s.replace(/^base64,/i, '');
  // Remove whitespace/newlines
  s = s.replace(/\s+/g, '');
  // Convert URL-safe base64 to standard
  s = s.replace(/-/g, '+').replace(/_/g, '/');
  // Pad to multiple of 4
  const pad = s.length % 4;
  if (pad) s = s + '='.repeat(4 - pad);
  // Guess mime by signature
  let mime = 'image/png';
  if (s.startsWith('/9j/')) mime = 'image/jpeg';
  else if (s.startsWith('R0lGOD')) mime = 'image/gif';
  else if (s.startsWith('PHN2Zy')) mime = 'image/svg+xml';
  return `data:${mime};base64,${s}`;
}

export async function fetchCaptcha() {
  const res = await fetch(`${API_BASE}/captcha`, {
    method: 'GET',
    headers: defaultHeaders(),
    credentials: 'omit',
  });

  if (!res.ok) {
    throw new Error(`Captcha fetch failed (${res.status})`);
  }

  const contentType = res.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    const json = await res.json();
    // Support nested shape { captcha: { captcha_id, img } }
    const nest = json.captcha || json.data?.captcha || {};
    const id = nest.captcha_id || json.captcha_id || json.id || json.data?.captcha_id || json.data?.id || null;
    const rawImg = nest.img || nest.image || json.captcha_image || json.image || json.data?.captcha_image || json.data?.image || null;
    const imageUrl = normalizeBase64Image(rawImg);
    return { id, imageUrl, raw: json };
  }

  // Fallback: treat response as an image
  const blob = await res.blob();
  const id = res.headers.get('x-captcha-id');
  return { id, imageUrl: URL.createObjectURL(blob) };
}

export async function loginDashboard({ email, password, captcha_text, captcha_id }) {
  const res = await fetch(`${API_BASE}/login`, {
    method: 'POST',
    headers: {
      ...defaultHeaders(),
      'Content-Type': 'application/json',
      'authorization': 'null', // mirrors sample curl; server appears to ignore this
    },
    body: JSON.stringify({ email, password, captcha_text, captcha_id }),
    credentials: 'omit',
  });

  const contentType = res.headers.get('content-type') || '';
  const body = contentType.includes('application/json') ? await res.json() : await res.text();
  if (!res.ok) {
    const msg = typeof body === 'string' ? body : body?.message || 'Login failed';
    throw new Error(msg);
  }
  const token = body?.access_token || body?.token || body?.data?.token || null;
  return { token, raw: body };
}

// Fetch user ULCA keys (inference keys) using POST endpoint with email query param
export async function fetchUserKeys({ email, token }) {
  if (!email || !token) throw new Error('Email and token required');
  const url = `${API_BASE}/user_ulca_keys?email_id=${encodeURIComponent(email)}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      ...defaultHeaders(),
      'authorization': token,
      'accept': 'application/json, text/plain, */*',
      'Content-Length': '0',
    },
  });
  const contentType = res.headers.get('content-type') || '';
  const body = contentType.includes('application/json') ? await res.json() : await res.text();
  if (!res.ok) {
    const msg = typeof body === 'string' ? body : body?.message || 'Failed to fetch keys';
    throw new Error(msg);
  }
  const keys = Array.isArray(body?.data) ? body.data : [];
  return keys.map(k => ({
    userID: k.userID,
    appName: k.appName,
    ulcaApiKey: k.ulcaApiKey,
    serviceProviderName: k.serviceProviderName,
    dataTracking: k.dataTracking,
    serviceProviderApiKey: k.serviceProviderApiKey,
  }));
}
