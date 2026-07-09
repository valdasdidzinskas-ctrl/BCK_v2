const STORE_NAME = "bck-live-database";
const STATE_KEY = "state";

const jsonHeaders = {
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store",
};

exports.handler = async (event) => {
  if (event.httpMethod === "OPTIONS") {
    return {
      statusCode: 204,
      headers: jsonHeaders,
      body: "",
    };
  }

  try {
    const { getStore } = await import("@netlify/blobs");
    const store = getStore(STORE_NAME);

    if (event.httpMethod === "GET") {
      const record = await store.get(STATE_KEY, { type: "json" });
      return response(200, record || { state: null, revision: "", updatedAt: "" });
    }

    if (event.httpMethod === "POST" || event.httpMethod === "PUT") {
      const payload = JSON.parse(event.body || "{}");
      if (!payload.state || typeof payload.state !== "object") {
        return response(400, { error: "Missing state payload." });
      }

      const record = {
        state: payload.state,
        revision: createRevision(),
        updatedAt: new Date().toISOString(),
      };
      await store.setJSON(STATE_KEY, record);
      return response(200, record);
    }

    return response(405, { error: "Method not allowed." });
  } catch (error) {
    return response(500, {
      error: "State storage failed.",
      detail: error.message,
    });
  }
};

function response(statusCode, body) {
  return {
    statusCode,
    headers: jsonHeaders,
    body: JSON.stringify(body),
  };
}

function createRevision() {
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}
