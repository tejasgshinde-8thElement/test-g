export const GENERIC_ERROR_MESSAGE = 'Something went wrong. Please try again.';

// An error whose message is safe and meant to be shown to users.
export class UserFacingError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'UserFacingError';
  }
}

export function toUserMessage(error: unknown): string {
  return error instanceof UserFacingError ? error.message : GENERIC_ERROR_MESSAGE;
}
