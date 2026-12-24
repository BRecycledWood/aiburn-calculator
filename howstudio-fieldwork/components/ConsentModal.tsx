"use client";

/** Every send to the coaching provider goes through this explicit confirmation. */
export function ConsentModal({
  open,
  title,
  provider,
  model,
  preview,
  onCancel,
  onConfirm,
}: {
  open: boolean;
  title: string;
  provider: string;
  model: string;
  preview: string;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  if (!open) return null;
  return (
    <div className="modal-back" role="dialog" aria-modal="true" aria-label={title}>
      <div className="modal">
        <h2>{title}</h2>
        <p className="small">
          This sends the text below from your local app server to <strong>{provider}</strong> ({model}). Nothing else leaves this browser. Your key stays on
          the server.
        </p>
        <div className="md" style={{ maxHeight: 280 }}>{preview}</div>
        <div className="row" style={{ marginTop: 14, justifyContent: "flex-end" }}>
          <button className="btn secondary" onClick={onCancel}>Cancel — keep it local</button>
          <button className="btn orange" onClick={onConfirm} data-testid="consent-send">Send for AI coaching</button>
        </div>
      </div>
    </div>
  );
}
