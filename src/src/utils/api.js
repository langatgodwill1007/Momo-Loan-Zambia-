// src/utils/api.js
export async function submitLoanApplication(data) {
  const response = await fetch('/api/submit-loan', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });

  return response.json();
}
