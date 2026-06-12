"use client";

import { useState } from "react";
import { Download, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useApi } from "@/hooks/use-api";
import { formatUsageError } from "@/lib/usage-errors";

export function PdfDownloadButton({
  versionId,
  size = "sm",
  variant = "outline",
}: {
  versionId: string;
  size?: "sm" | "default";
  variant?: "outline" | "default";
}) {
  const api = useApi();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleDownload() {
    if (!api.isReady) return;
    setLoading(true);
    setError(null);
    try {
      const result = await api.getResumePdfUrl(versionId);
      window.open(result.pdf_url, "_blank", "noopener");
    } catch (err) {
      setError(formatUsageError(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <span className="inline-flex flex-col items-end gap-1">
      <Button
        variant={variant}
        size={size}
        disabled={loading || !api.isReady}
        onClick={handleDownload}
      >
        {loading ? (
          <Loader2 data-icon="inline-start" className="animate-spin" />
        ) : (
          <Download data-icon="inline-start" />
        )}
        {loading ? "Preparing…" : "Download PDF"}
      </Button>
      {error && (
        <span className="max-w-[220px] text-right text-xs text-destructive">
          {error}
        </span>
      )}
    </span>
  );
}
