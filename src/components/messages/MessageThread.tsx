"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/cn";
import { relativeTime } from "@/lib/format";
import type { Database } from "@/types/database";

type Message = Database["public"]["Tables"]["messages"]["Row"];

export function MessageThread({
  conversationId,
  currentUserId,
  initialMessages,
  names,
}: {
  conversationId: string;
  currentUserId: string;
  initialMessages: Message[];
  names: Record<string, string>;
}) {
  const [messages, setMessages] = useState(initialMessages);
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    setMessages(initialMessages);
  }, [initialMessages]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages.length]);

  useEffect(() => {
    const supabase = createClient();
    const channel = supabase
      .channel(`messages-${conversationId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
          filter: `conversation_id=eq.${conversationId}`,
        },
        (payload) => {
          const message = payload.new as Message;
          setMessages((current) =>
            current.some((item) => item.id === message.id)
              ? current
              : [...current, message],
          );
          void supabase.rpc("mark_messages_read", {
            p_conversation_id: conversationId,
          });
        },
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [conversationId]);

  useEffect(() => {
    const supabase = createClient();
    void supabase
      .rpc("mark_messages_read", { p_conversation_id: conversationId })
      .then(() => router.refresh());
  }, [conversationId, router]);

  async function send(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const body = text.trim();

    if (!body || sending) return;

    setSending(true);
    setError(null);

    const supabase = createClient();
    const { data, error: insertError } = await supabase
      .from("messages")
      .insert({
        conversation_id: conversationId,
        sender_id: currentUserId,
        body,
      })
      .select("*")
      .single();

    if (insertError) {
      setError(insertError.message);
      setSending(false);
      return;
    }

    setMessages((current) =>
      current.some((item) => item.id === data.id)
        ? current
        : [...current, data],
    );
    setText("");
    setSending(false);
    router.refresh();
  }

  return (
    <div className="flex flex-col">
      <div className="max-h-[55vh] min-h-[240px] space-y-3 overflow-y-auto p-5">
        {messages.length === 0 ? (
          <p className="py-10 text-center text-sm text-brand-muted">
            No messages yet. Say hello and share the details you need.
          </p>
        ) : (
          messages.map((message) => {
            const mine = message.sender_id === currentUserId;
            return (
              <div
                key={message.id}
                className={cn("flex flex-col", mine ? "items-end" : "items-start")}
              >
                <div
                  className={cn(
                    "max-w-[80%] rounded-2xl px-3.5 py-2.5 text-sm leading-6",
                    mine
                      ? "bg-brand-orange text-brand-navy"
                      : "bg-brand-mist text-brand-navy",
                  )}
                >
                  {message.body}
                </div>
                <p className="mt-1 text-[11px] text-brand-muted">
                  {mine ? "You" : names[message.sender_id] ?? "Member"} ·{" "}
                  {relativeTime(message.created_at)}
                </p>
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      <form
        onSubmit={send}
        className="border-t border-brand-line p-4"
      >
        {error ? (
          <p role="alert" className="mb-2 text-xs text-red-600">
            {error}
          </p>
        ) : null}
        <div className="flex items-end gap-2">
          <label htmlFor="message-body" className="sr-only">
            Message
          </label>
          <textarea
            id="message-body"
            value={text}
            onChange={(event) => setText(event.target.value)}
            rows={2}
            placeholder="Write a message..."
            className="min-h-11 flex-1 resize-none rounded-xl border border-brand-line bg-white px-3 py-2 text-sm text-brand-navy placeholder:text-brand-muted/70 focus:border-brand-orange focus:outline-none focus:ring-2 focus:ring-brand-orange/30"
          />
          <Button type="submit" disabled={sending || !text.trim()}>
            {sending ? "Sending..." : "Send"}
          </Button>
        </div>
      </form>
    </div>
  );
}
