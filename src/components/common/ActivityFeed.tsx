import { Check, Mail, NotebookText, Phone, Users } from "lucide-react";
import type { Activity } from "../../types";
import { formatDate } from "../../lib/utils";
import { Button } from "../ui/button";

const icons = {
  llamada: Phone,
  email: Mail,
  reunion: Users,
  tarea: Check,
  nota: NotebookText,
};

export function ActivityFeed({ activities = [], onComplete }: { activities?: Activity[]; onComplete?: (id: string) => void }) {
  return (
    <div className="space-y-4">
      {activities.length === 0 ? <p className="text-sm text-slate-500">No hay actividades registradas.</p> : null}
      {activities.map((activity) => {
        const Icon = icons[activity.type];
        return (
          <div key={activity.id} className="flex gap-3">
            <div className="mt-1 flex size-9 flex-none items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
              <Icon size={17} />
            </div>
            <div className="min-w-0 flex-1 border-b border-slate-100 pb-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-slate-900">{activity.subject}</p>
                  <p className="text-sm text-slate-500">{activity.description || formatDate(activity.due_date || activity.created_at)}</p>
                </div>
                {!activity.completed_at && onComplete ? <Button className="h-8 bg-slate-900 px-3 text-xs hover:bg-slate-700" onClick={() => onComplete(activity.id)}>Completar</Button> : null}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
