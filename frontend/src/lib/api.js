const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:4000/api";

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {})
    },
    cache: "no-store"
  });

  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({}));
    throw new Error(errorBody.message || "Request failed");
  }

  return response.json();
}

export async function getPosts(filters) {
  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (value) {
      params.set(key, value);
    }
  });

  return request(`/posts?${params.toString()}`);
}

export async function getStats(country) {
  const params = new URLSearchParams();
  if (country) {
    params.set("country", country);
  }

  return request(`/stats?${params.toString()}`);
}

export async function runIngestion(payload) {
  return request("/ingest", {
    method: "POST",
    body: JSON.stringify(payload)
  });
}
