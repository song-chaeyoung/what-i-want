"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { FOOTER_COPY } from "@/src/lib/design/copy";

const actionButtonClassName = "h-11 flex-1 sm:h-9 sm:flex-none";

export function SupportDialog({ supportUrl }: { supportUrl: string }) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger className="cursor-pointer text-sm font-black underline-offset-4 hover:underline">
        {FOOTER_COPY.supportLabel}
      </DialogTrigger>
      <DialogContent className="w-[calc(100%-32px)] max-w-[400px] gap-0 rounded-md border-2 border-ink bg-paper p-5 shadow-[5px_5px_0_var(--ink-deep)] sm:p-6">
        <DialogTitle className="text-lg leading-7 font-black break-keep text-ink">
          {FOOTER_COPY.supportTitle}
        </DialogTitle>
        <DialogDescription className="mt-2 text-sm font-medium leading-6 break-keep text-ink-subtle">
          {FOOTER_COPY.supportDescription}
        </DialogDescription>
        <div className="mt-5 flex gap-2 sm:justify-end">
          <DialogClose asChild>
            <Button
              type="button"
              variant="admin-outline"
              className={actionButtonClassName}
            >
              {FOOTER_COPY.supportClose}
            </Button>
          </DialogClose>
          <Button asChild variant="admin" className={actionButtonClassName}>
            <a
              href={supportUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setOpen(false)}
            >
              {FOOTER_COPY.supportCta}
            </a>
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
