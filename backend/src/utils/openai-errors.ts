import { AuthenticationError } from "openai";
import { AppError } from "./errors.js";

/** Maps OpenAI auth failures to a stable AppError instead of an unhandled 500. */
export function rethrowOpenAiAuthFailure(error: unknown): never {
  if (error instanceof AuthenticationError) {
    throw new AppError(
      "OpenAI API key is invalid or not accepted. Set OPENAI_API_KEY to a valid key from https://platform.openai.com/account/api-keys",
      502,
      "OPENAI_INVALID_API_KEY"
    );
  }
  throw error;
}
