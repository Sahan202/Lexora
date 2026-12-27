export function visionError(status: number, code?: string) {
  if (code === "credit_balance_exhausted" || code === "insufficient_quota") {
    return "OpenAI API credits are exhausted or unavailable for this API key's account. Check the paying organization in OpenAI Platform Billing and add credits if needed, then try again.";
  }
  if (code && ["api_key_spend_limit_exceeded", "project_spend_limit_exceeded", "organization_spend_limit_exceeded", "organization_usage_limit_exceeded"].includes(code)) {
    return "An OpenAI API spending or usage limit has been reached. Check this key's project and organization limits before trying again.";
  }
  if (status === 401) return "OpenAI rejected the API key. Check that OPENAI_API_KEY in .env.local is correct, active, and not expired, then restart the server.";
  if (code === "model_not_found" || status === 404) return "The configured vision model is unavailable to this API key. Check OPENAI_MODEL and model access in your OpenAI project.";
  if (status === 403) return "OpenAI denied this request. Check your API key permissions, project access, and supported region.";
  if (status === 429) return "OpenAI's request rate limit was reached. Wait before trying again.";
  if (status === 400) return "OpenAI rejected the recognition request. Check image compatibility and the configured model's Responses API support.";
  return "The vision service is temporarily unavailable. Please try again later.";
}
