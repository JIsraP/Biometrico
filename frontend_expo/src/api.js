export const API_BASE = "http://127.0.0.1:8000";

export async function uploadImage(endpoint, uri, fieldName = 'file') {
 
  const r = await fetch(uri);  
  const blob = await r.blob();

  console.log("Blob", blob)

  const formData = new FormData();
  formData.append(fieldName, blob, 'photo.jpg');

  const res = await fetch(`${API_BASE}${endpoint}`, {
    method: 'POST',
    body: formData
  });
  return res.json();
}

export async function generateKey(user, room, duration = 30) {
  const form = new FormData();
  form.append('user', user);
  form.append('room', room);
  form.append('duration', String(duration));
  const res = await fetch(`${API_BASE}/generate-key`, { method: 'POST', body: form });
  return res.json();
}

export async function submitSurvey(user, rating, feedback) {
  const res = await fetch(`${API_BASE}/survey`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ user, rating, feedback })
  });
  return res.json();
}
