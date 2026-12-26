// Kiểu cho bài kiểm thử (máy chủ viết bằng .mjs).
export const MODEL: string;
export interface ChatRequest {
  messages: { role: string; content: string }[];
  context: { title: string; text: string } | null;
}
export function parseChatRequest(body: unknown): ChatRequest | null;
export function buildParams(request: ChatRequest): { model: string; max_tokens: number; system: { type: string; text: string }[]; messages: ChatRequest['messages'] };
