export class ServiceError extends Error {
  constructor(message: string, public code: "NOT_FOUND" | "INVALID" | "FORBIDDEN" | "CONFLICT" = "INVALID") {
    super(message);
    this.name = "ServiceError";
  }
}
