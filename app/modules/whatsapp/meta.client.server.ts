
const GRAPH_VERSION = process.env.META_API_VERSION;
const ACCESS_TOKEN = process.env.META_SYSTEM_USER_TOKEN;

if (!GRAPH_VERSION) {
  throw new Error("META_API_VERSION is missing");
}

export async function metaRequest(
  endpoint: string,
  options: RequestInit = {}
) {
  if (!ACCESS_TOKEN) {
    throw new Error("Meta access token is not configured");
  }

  const response = await fetch(
    `https://graph.facebook.com/${GRAPH_VERSION}/${endpoint}`,
    {
      ...options,
      headers: {
        Authorization: `Bearer ${ACCESS_TOKEN}`,
        "Content-Type": "application/json",
        ...options.headers,
      },
    }
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result.error?.message || "Meta API request failed"
    );
  }

  return result;
}
