// Velocity FastAPI Backend Client — Aligned 1:1 with dev branch endpoints

export function getApiBaseUrl() {
  const saved = localStorage.getItem('velocity_api_base_url');
  if (saved && saved.trim()) {
    return saved.trim().replace(/\/+$/, '');
  }
  if (import.meta.env.VITE_API_BASE_URL) {
    return import.meta.env.VITE_API_BASE_URL.replace(/\/+$/, '');
  }
  const host = typeof window !== 'undefined' && window.location.hostname
    ? window.location.hostname
    : 'localhost';
  return `http://${host}:8000`;
}

export function setApiBaseUrl(url) {
  if (!url || !url.trim()) {
    localStorage.removeItem('velocity_api_base_url');
  } else {
    localStorage.setItem('velocity_api_base_url', url.trim().replace(/\/+$/, ''));
  }
}

async function parseErrorMessage(response, fallbackMsg) {
  try {
    const body = await response.json();
    if (typeof body?.detail === 'string') return body.detail;
    if (Array.isArray(body?.detail)) {
      return body.detail
        .map((e) => `${(e.loc || []).join('.')}: ${e.msg}`)
        .join('; ');
    }
    if (body?.message) return body.message;
    return JSON.stringify(body);
  } catch {
    try {
      const txt = await response.text();
      if (txt) return txt.slice(0, 200);
    } catch {
      // ignore
    }
    return `${fallbackMsg} (HTTP ${response.status})`;
  }
}

// GET /
export async function checkApiHealth() {
  const baseUrl = getApiBaseUrl();
  const response = await fetch(`${baseUrl}/`, { method: 'GET' });
  if (!response.ok) {
    throw new Error(await parseErrorMessage(response, 'API is unavailable'));
  }
  return response.json();
}

// POST /api/v1/auth/sign_up — UserConfig { email_id, pasword }
export async function signUpUser(email, password) {
  const baseUrl = getApiBaseUrl();
  const response = await fetch(`${baseUrl}/api/v1/auth/sign_up`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email_id: email.trim(),
      pasword: password,
    }),
  });
  if (!response.ok) {
    throw new Error(await parseErrorMessage(response, 'Sign-up failed'));
  }
  return response.json();
}

// POST /api/v1/auth/sing_in — UserConfig { email_id, pasword }
export async function signInUser(email, password) {
  const baseUrl = getApiBaseUrl();
  const response = await fetch(`${baseUrl}/api/v1/auth/sing_in`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email_id: email.trim(),
      pasword: password,
    }),
  });
  if (!response.ok) {
    throw new Error(await parseErrorMessage(response, 'Sign-in failed'));
  }
  return response.json();
}

// DELETE /api/v1/auth/sing_out (returns 307 RedirectResponse or 200 JSON)
export async function signOutUser(accessToken) {
  const baseUrl = getApiBaseUrl();
  const headers = {};
  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`;
  }
  try {
    await fetch(`${baseUrl}/api/v1/auth/sing_out`, {
      method: 'DELETE',
      headers,
      redirect: 'manual',
    });
  } catch {
    // Redirect or offline sign-out is non-fatal when clearing local session
  }
}

// GET /api/v1/Home/get_user_data?user_id=...
export async function getUserData(userId) {
  const baseUrl = getApiBaseUrl();
  const params = new URLSearchParams({ user_id: userId });
  const response = await fetch(`${baseUrl}/api/v1/Home/get_user_data?${params}`);
  if (!response.ok) {
    throw new Error(await parseErrorMessage(response, 'Could not retrieve user data'));
  }
  return response.json();
}

// POST /api/v1/Home/vidieo_upload?user_identification=... (multipart/form-data: file)
export async function uploadVideoFile(file, userId) {
  const baseUrl = getApiBaseUrl();
  const formData = new FormData();
  formData.append('file', file);

  const url = new URL(`${baseUrl}/api/v1/Home/vidieo_upload`);
  if (userId) {
    url.searchParams.set('user_identification', userId);
  }

  const response = await fetch(url.toString(), {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    throw new Error(await parseErrorMessage(response, 'Video upload failed'));
  }

  const data = await response.json();
  // upload_response is typically "<user_id>/<filename.mp4>"
  const storedPath = data?.upload_response || `${userId}/${file.name}`;
  const prefix = `${userId}/`;
  const bareObjectName = storedPath.startsWith(prefix)
    ? storedPath.slice(prefix.length)
    : file.name;

  return {
    raw: data,
    storedPath,
    bareObjectName,
  };
}

// POST /api/v1/Home/vidieo_translater?object_name=...&language_to_translate=...&user_id=...
export async function translateUploadedVideo(bareObjectName, targetLanguage, userId, sourceText = '') {
  const baseUrl = getApiBaseUrl();
  const params = new URLSearchParams({
    object_name: bareObjectName,
    language_to_translate: targetLanguage,
    user_id: userId,
  });
  if (sourceText && sourceText.trim()) {
    params.set('source_text', sourceText.trim());
  }

  const response = await fetch(
    `${baseUrl}/api/v1/Home/vidieo_translater?${params}`,
    { method: 'POST' }
  );

  if (!response.ok) {
    throw new Error(await parseErrorMessage(response, 'Video translation failed'));
  }

  const data = await response.json();
  return {
    raw: data,
    translatedText:
      data?.upload_response ||
      data?.translated_text ||
      data?.translation ||
      data?.text ||
      '',
    englishText: data?.english_text || '',
  };
}

// POST /api/v1/Home/get_presigned_url?object_name=...&expiration_time=...
export async function getPresignedVideoUrl(fullObjectPath, expirationSeconds = 3600) {
  const baseUrl = getApiBaseUrl();
  const params = new URLSearchParams({
    object_name: fullObjectPath,
    expiration_time: String(expirationSeconds),
  });
  let response = await fetch(
    `${baseUrl}/api/v1/Home/get_presigned_url?${params}`,
    { method: 'POST' }
  );
  // Fallback if route spelling uses get_presinged_url
  if (response.status === 404) {
    response = await fetch(
      `${baseUrl}/api/v1/Home/get_presinged_url?${params}`,
      { method: 'POST' }
    );
  }
  if (!response.ok) {
    throw new Error(await parseErrorMessage(response, 'Could not create presigned URL'));
  }
  const data = await response.json();
  return {
    raw: data,
    url: data?.presigned_url || data?.url || '',
  };
}

// POST /api/v1/Home/voice_translater?text=... (with fallback to /text_to_speech)
export async function fetchSpeechAudioBlob(text, voiceId) {
  const baseUrl = getApiBaseUrl();
  const params = new URLSearchParams({ text });
  if (voiceId) {
    params.set('voice', voiceId);
  }
  let response = await fetch(
    `${baseUrl}/api/v1/Home/voice_translater?${params}`,
    { method: 'POST' }
  );
  if (response.status === 404) {
    response = await fetch(
      `${baseUrl}/api/v1/Home/text_to_speech?${params}`,
      { method: 'POST' }
    );
  }
  if (!response.ok) {
    throw new Error(await parseErrorMessage(response, 'Audio generation failed'));
  }
  const blob = await response.blob();
  if (!blob || blob.size === 0) {
    throw new Error('Received empty audio stream from backend');
  }
  return blob;
}
