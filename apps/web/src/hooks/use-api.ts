"use client";

import { useMemo } from "react";
import { useSession } from "next-auth/react";

import * as api from "@/lib/api";

/** Client-side API helpers — auth is handled by the /api/backend proxy. */
export function useApi() {
  const { data: session } = useSession();
  const isReady = !!session?.user?.email;

  return useMemo(
    () => ({
      isReady,
      uploadResume: api.uploadResume,
      generateTailoredResume: api.generateTailoredResume,
      getResumeVersion: api.getResumeVersion,
      updateResumeVersion: api.updateResumeVersion,
      listResumeVersions: api.listResumeVersions,
      getResumePdfUrl: api.getResumePdfUrl,
      exportResumePdf: api.exportResumePdf,
    }),
    [isReady],
  );
}
