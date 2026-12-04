import indiaStates from "./india-states.json" with { type: "json" };

const statesByCode = new Map(indiaStates.map((state) => [state.code, state]));

function findState(value) {
  if (typeof value !== "string") {
    return undefined;
  }

  const normalized = value.trim().toUpperCase();
  const code = normalized.startsWith("IN-") ? normalized.slice(3) : normalized;
  return statesByCode.get(code);
}

export function getIndiaLocation(request) {
  const requestedState = request.query.state;
  if (requestedState !== undefined) {
    const state = findState(requestedState);
    if (!state) {
      return { error: "Unknown Indian state code. Use a code from the state selector." };
    }

    return { country: "IN", state };
  }

  if (process.env.TRUST_GEO_HEADERS !== "true") {
    return { country: "unknown", state: null };
  }

  const country = (
    request.get("x-vercel-ip-country") ||
    request.get("cf-ipcountry") ||
    ""
  ).toUpperCase();
  if (country !== "IN") {
    return { country: country || "unknown", state: null };
  }

  const stateCode =
    request.get("x-vercel-ip-country-region") ||
    request.get("x-india-state");
  return { country, state: findState(stateCode) || null };
}

export function getIndiaStates() {
  return indiaStates;
}
