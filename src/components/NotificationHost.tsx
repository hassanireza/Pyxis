import { CircleAlert, CircleCheck, Info } from "lucide-react";
import { useNotebookStore } from "../store/notebookStore";

const icons = { info: Info, success: CircleCheck, error: CircleAlert };

export function NotificationHost() {
  const notifications = useNotebookStore((s) => s.notifications);
  const dismiss = useNotebookStore((s) => s.dismissNotification);

  if (!notifications.length) return null;

  return (
    <div className="toast-stack" role="status" aria-live="polite">
      {notifications.map((n) => {
        const Icon = icons[n.tone];
        return (
          <button key={n.id} type="button" className={`toast toast-${n.tone}`} onClick={() => dismiss(n.id)}>
            <Icon size={17} strokeWidth={1.5} aria-hidden="true" />
            <span>{n.message}</span>
          </button>
        );
      })}
    </div>
  );
}
