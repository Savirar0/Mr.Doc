const API_BASE = (import.meta.env.VITE_API_URL || "http://127.0.0.1:8000/api").replace(
  /\/$/,
  "",
);

function messageFrom(data) {
  if (!data) return "Something went wrong. Please try again.";
  if (typeof data === "string") return data;
  if (Array.isArray(data)) return data.map(messageFrom).join(" ");
  if (typeof data === "object") {
    if (data.detail) return messageFrom(data.detail);
    return Object.entries(data)
      .map(([field, value]) => `${field === "non_field_errors" ? "" : `${field}: `}${messageFrom(value)}`)
      .join(" ");
  }
  return String(data);
}

async function decode(response) {
  const data = response.status === 204 ? null : await response.json().catch(() => null);
  if (!response.ok) throw new Error(messageFrom(data));
  return data;
}

export async function request(path, { method = "GET", body, token, onTokenChange } = {}) {
  const send = (accessToken) =>
    fetch(`${API_BASE}${path}`, {
      method,
      headers: {
        ...(body ? { "Content-Type": "application/json" } : {}),
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });

  let response = await send(token);
  if (response.status === 401 && token) {
    const refresh = localStorage.getItem("mrdoc-refresh");
    if (!refresh) {
      localStorage.removeItem("mrdoc-access");
      onTokenChange?.("");
    } else {
      const refreshResponse = await fetch(`${API_BASE}/auth/refresh/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refresh }),
      });
      if (refreshResponse.ok) {
        const refreshed = await refreshResponse.json();
        localStorage.setItem("mrdoc-access", refreshed.access);
        onTokenChange?.(refreshed.access);
        response = await send(refreshed.access);
      } else {
        localStorage.removeItem("mrdoc-access");
        localStorage.removeItem("mrdoc-refresh");
        onTokenChange?.("");
      }
    }
  }
  return decode(response);
}

export function listFrom(data) {
  return Array.isArray(data) ? data : data?.results || [];
}

export async function listAll(path, options) {
  let data = await request(path, options);
  if (Array.isArray(data)) return data;

  const items = [...listFrom(data)];
  while (data?.next) {
    const page = new URL(data.next).searchParams.get("page");
    if (!page) throw new Error("The API returned an invalid pagination link.");
    const separator = path.includes("?") ? "&" : "?";
    data = await request(`${path}${separator}page=${encodeURIComponent(page)}`, options);
    items.push(...listFrom(data));
  }
  return items;
}
