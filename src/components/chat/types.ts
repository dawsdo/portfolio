export type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
};

export type PanelMode = "chat" | "message";
