import * as chatService from "../services/chat.service.js";

export async function createChat(req, res) {
  const conversation = await chatService.createChat(req.body.title);
  res.status(201).json({ success: true, data: conversation });
}

export async function listChats(req, res) {
  const conversations = await chatService.getChats();
  res.json({ success: true, data: conversations });
}

export async function getMessages(req, res) {
  const messages = await chatService.getChatMessages(req.params.conversationId);
  res.json({ success: true, data: messages });
}

export async function sendMessage(req, res) {
  const content = await chatService.sendMessage(
    req.params.conversationId,
    req.body.message
  );
  res.json({ success: true, data: { role: "assistant", content } });
}

export async function streamMessage(req, res) {
  const { conversationId } = req.params;
  const { message } = req.body;

  res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("X-Accel-Buffering", "no");
  res.flushHeaders();

  const abortController = new AbortController();
  req.on("close", () => abortController.abort());

  try {
    for await (const chunk of chatService.streamMessage(
      conversationId,
      message,
      { signal: abortController.signal }
    )) {
      if (res.destroyed || abortController.signal.aborted) return;
      res.write(`data: ${JSON.stringify({ token: chunk })}\\n\\n`);
    }

    if (!res.destroyed && !abortController.signal.aborted) {
      res.write("data: [DONE]\\n\\n");
      res.end();
    }
  } catch (error) {
    console.error("Streaming error:", error);
    if (!res.destroyed && !abortController.signal.aborted) {
      res.write(`event: error\\ndata: ${JSON.stringify({
        message: error.statusCode === 404
          ? "Conversation not found"
          : "Unable to generate response"
      })}\\n\\n`);
      res.end();
    }
  }
}

export async function deleteChat(req, res) {
  const deleted = await chatService.removeChat(req.params.conversationId);
  if (!deleted) {
    return res.status(404).json({
      success: false,
      message: "Conversation not found"
    });
  }
  res.json({ success: true, message: "Conversation deleted" });
}
