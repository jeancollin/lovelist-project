"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

function CallbackContent() {
  const searchParams = useSearchParams();
  const code = searchParams.get("code");
  const error = searchParams.get("error");

  return (
    <div style={{ fontFamily: "monospace", padding: "2rem" }}>
      <h1>Spotify Callback</h1>
      {error && <p style={{ color: "red" }}>Erreur: {error}</p>}
      {code && (
        <>
          <p style={{ color: "green" }}>Code recu ! Copie-le :</p>
          <textarea
            readOnly
            value={code}
            style={{
              width: "100%",
              height: "100px",
              fontSize: "14px",
              padding: "8px",
            }}
            onClick={(e) => (e.target as HTMLTextAreaElement).select()}
          />
        </>
      )}
      {!code && !error && <p>En attente...</p>}
    </div>
  );
}

export default function CallbackPage() {
  return (
    <Suspense fallback={<p style={{ padding: "2rem" }}>Chargement...</p>}>
      <CallbackContent />
    </Suspense>
  );
}
