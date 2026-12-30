import { HumanMessage, AIMessage } from "@langchain/core/messages";
import * as repository from "../repositories/chat.repository.js";
import { generateResponse, streamResponse } from "./llm.service.js";
import { env } from "../config/env.js";

function notFound() {
  return Object.assign(new Error("Conversation not found"), { statusCode: 404 });
}

async function prepareHistory(conversationId) {
  const rows = await repository.getMessages(
    conversationId,
    env.MAX_HISTORY_MESSAGES
  );

  return rows.map((row) =>
    row.role === "user"
      ? new HumanMessage(row.content)
      : new AIMessage(row.content)
  );
}

export const createChat = (title) => repository.createConversation(title);
export const getChats = () => repository.listConversations();

export async function getChatMessages(conversationId) {
  if (!(await repository.getConversation(conversationId))) throw notFound();
  return repository.getMessages(conversationId, 100);
}

export async function sendMessage(conversationId, userInput) {
  if (!(await repository.getConversation(conversationId))) throw notFound();

  const history = await prepareHistory(conversationId);
  await repository.saveMessage(conversationId, "user", userInput);

  try {
    const response = await generateResponse(userInput, history);
    await repository.saveMessage(conversationId, "assistant", response);
    return response;
  } catch (error) {
    // The user message remains persisted; no fabricated assistant response is stored.
    throw error;
  }
}

export async function* streamMessage(conversationId, userInput, options = {}) {
  if (!(await repository.getConversation(conversationId))) throw notFound();

  const history = await prepareHistory(conversationId);
  await repository.saveMessage(conversationId, "user", userInput);

  let fullResponse = "";
  const stream = await streamResponse(userInput, history, options);

  for await (const chunk of stream) {
    fullResponse += chunk;
    yield chunk;
  }

  if (fullResponse.length > 0) {
    await repository.saveMessage(conversationId, "assistant", fullResponse);
  }
}

export const removeChat = (conversationId) =>
  repository.deleteConversation(conversationId);
