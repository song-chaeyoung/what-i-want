import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const shadcnTextareaClassName =
  "flex field-sizing-content min-h-16 w-full rounded-lg border border-input bg-transparent px-2.5 py-2 text-base transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:bg-input/50 disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 md:text-sm dark:bg-input/30 dark:disabled:bg-input/80 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40"

const textareaVariants = cva("", {
  variants: {
    variant: {
      default: shadcnTextareaClassName,
      admin:
        "w-full resize-none rounded-md border border-line bg-plain px-3 py-2 text-sm text-ink-body outline-none placeholder:text-ink-placeholder focus:border-line-focus",
      onboarding:
        "w-full resize-none rounded-md border border-line px-3 py-2 text-sm text-ink-body outline-none placeholder:text-ink-placeholder focus:border-line-focus",
      theme: "theme-field w-full resize-none px-3 py-2 text-sm font-bold",
    },
  },
  defaultVariants: {
    variant: "default",
  },
})

function Textarea({
  className,
  variant = "default",
  ...props
}: React.ComponentProps<"textarea"> & VariantProps<typeof textareaVariants>) {
  return (
    <textarea
      data-slot="textarea"
      data-variant={variant}
      className={cn(textareaVariants({ variant, className }))}
      {...props}
    />
  )
}

export { Textarea, textareaVariants }
