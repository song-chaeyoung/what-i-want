"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { GUIDE_EXAMPLE_COPY } from "@/src/lib/guide/birthday-funding";

export function CopyExampleButton({ label, text }: { label: string; text: string }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      toast.success(GUIDE_EXAMPLE_COPY.success);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error(GUIDE_EXAMPLE_COPY.error);
    }
  }

  return (
    <Button
      type="button"
      onClick={handleCopy}
      variant="cta"
      className="min-h-10 bg-plain px-4 py-2 text-xs text-ink hover:bg-mint"
    >
      {/* 버튼이 여러 개라 화면 읽기 프로그램에는 어떤 예시의 버튼인지 함께 읽어 준다. */}
      <span className="sr-only">{label} </span>
      {copied ? GUIDE_EXAMPLE_COPY.copied : GUIDE_EXAMPLE_COPY.label}
    </Button>
  );
}
