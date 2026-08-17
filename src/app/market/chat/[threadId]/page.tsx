import { ChatThread } from "@/components/market/chat-thread";

export default async function MarketChatPage({
  params,
}: {
  params: Promise<{ threadId: string }>;
}) {
  const { threadId } = await params;
  return <ChatThread threadId={threadId} />;
}
