import { ChatOpenAI } from "@langchain/openai";
import {
  ChatPromptTemplate,
  MessagesPlaceholder
} from "@langchain/core/prompts";
import { StringOutputParser } from "@langchain/core/output_parsers";
import { env } from "../config/env.js";
import { SYSTEM_PROMPT } from "../prompts/system.prompt.js";

const model = new ChatOpenAI({
  model: env.OPENAI_MODEL,
  apiKey: env.OPENAI_API_KEY,
  temperature: 0.7,
  maxRetries: 2,
  timeout: 60000
});

const prompt = ChatPromptTemplate.fromMessages([
  ["system", SYSTEM_PROMPT],
  new MessagesPlaceholder("history"),
  ["human", "{input}"]
]);

const chain = prompt.pipe(model).pipe(new StringOutputParser());

export function generateResponse(input, history) {
  return chain.invoke({ input, history });
}

export function streamResponse(input, history, options = {}) {
  return chain.stream({ input, history }, options);
}
