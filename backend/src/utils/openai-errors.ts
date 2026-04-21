import { AuthenticationError, RateLimitError } from "openai";
import { AppError } from "./errors.js";

/**
 * Maps known OpenAI failures to stable AppErrors instead of bubbling up as 500s.
 */
export function rethrowOpenAiKnownFailure(error: unknown): never {
  if (error instanceof AuthenticationError) {
    throw new AppError(
      "OpenAI API key is invalid or not accepted. Set OPENAI_API_KEY to a valid key from https://platform.openai.com/account/api-keys",
      502,
      "OPENAI_INVALID_API_KEY"
    );
  }

  if (error instanceof RateLimitError) {
    const code = (error as { code?: string }).code;
    if (code === "insufficient_quota") {
      throw new AppError(
        "OpenAI quota exceeded for the configured API key. Add credits or update billing, then retry.",
        429,
        "OPENAI_INSUFFICIENT_QUOTA"
      );
    }

    throw new AppError(
      "OpenAI rate limit reached. Please retry in a few moments.",
      429,
      "OPENAI_RATE_LIMITED"
    );
  }

  throw error;
}
