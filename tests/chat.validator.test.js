import { describe, it, expect } from "vitest";
import { createChatSchema, sendMessageSchema } from "../src/validators/chat.validator.js";

describe("chat validation", () => {
  it("accepts a valid conversation title", () => {
    expect(createChatSchema.safeParse({ title: "Learning Node.js" }).success).toBe(true);
  });

  it("accepts a valid message", () => {
    expect(sendMessageSchema.safeParse({ message: "Explain Node.js" }).success).toBe(true);
  });

  it("rejects an empty message", () => {
    expect(sendMessageSchema.safeParse({ message: "" }).success).toBe(false);
  });

  it("rejects a missing message", () => {
    expect(sendMessageSchema.safeParse({}).success).toBe(false);
  });
});
