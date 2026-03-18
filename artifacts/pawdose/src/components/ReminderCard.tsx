import { Reminder } from "@workspace/api-client-react";
import { Check, X, Clock, AlertCircle } from "lucide-react";
import { format, isPast, isToday } from "date-fns";
import { cn } from "@/lib/utils";

interface ReminderCardProps {
  reminder: Reminder;
  onComplete: (id: number) => void;
  onSkip: (id: number) => void;
  isPending: boolean;
}

export function ReminderCard({ reminder, onComplete, onSkip, isPending }: ReminderCardProps) {
  const scheduledTime = new Date(reminder.scheduledAt);
  const overdue = isPast(scheduledTime) && reminder.status === 'pending';
  const medication = reminder.medication;

  if (!medication) return null;

  return (
    <div className={cn(
      "bg-card rounded-2xl p-5 shadow-sm border transition-all duration-300",
      overdue ? "border-destructive/30 bg-destructive/5" : "border-border/50",
      reminder.status === 'completed' && "opacity-60 grayscale-[0.5]"
    )}>
      <div className="flex justify-between items-start mb-3">
        <div className="flex gap-3">
          <div className={cn(
            "w-12 h-12 rounded-2xl flex items-center justify-center font-display text-lg font-bold shadow-inner",
            overdue ? "bg-destructive text-white" : "bg-primary/10 text-primary"
          )}>
            {medication.petName.charAt(0).toUpperCase()}
          </div>
          <div>
            <h3 className="font-display font-semibold text-foreground text-lg leading-tight">
              {medication.medicineName}
            </h3>
            <p className="text-muted-foreground text-sm font-medium">
              {medication.petName} • {medication.dosage}
            </p>
          </div>
        </div>
        <div className="text-right">
          <div className={cn(
            "flex items-center text-sm font-semibold mb-1",
            overdue ? "text-destructive" : "text-foreground"
          )}>
            {overdue && <AlertCircle className="w-3.5 h-3.5 mr-1" />}
            {format(scheduledTime, 'h:mm a')}
          </div>
          <span className="text-[10px] uppercase tracking-wider font-bold text-muted-foreground bg-muted px-2 py-1 rounded-md">
            {reminder.type}
          </span>
        </div>
      </div>

      {reminder.status === 'pending' ? (
        <div className="flex gap-3 mt-4 pt-4 border-t border-border/50">
          <button
            onClick={() => onSkip(reminder.id)}
            disabled={isPending}
            className="flex-1 py-2.5 px-4 rounded-xl font-semibold text-sm bg-muted text-muted-foreground hover:bg-muted/80 active:scale-[0.98] transition-all disabled:opacity-50"
          >
            Skip
          </button>
          <button
            onClick={() => onComplete(reminder.id)}
            disabled={isPending}
            className="flex-[2] py-2.5 px-4 rounded-xl font-semibold text-sm bg-primary text-primary-foreground shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/30 hover:-translate-y-0.5 active:translate-y-0 transition-all disabled:opacity-50 flex items-center justify-center"
          >
            <Check className="w-4 h-4 mr-2" />
            Mark as Given
          </button>
        </div>
      ) : (
        <div className="mt-3 pt-3 border-t border-border/50 flex items-center text-sm text-muted-foreground font-medium">
          {reminder.status === 'completed' ? (
            <><Check className="w-4 h-4 mr-1.5 text-primary" /> Completed at {reminder.completedAt && format(new Date(reminder.completedAt), 'h:mm a')}</>
          ) : (
            <><X className="w-4 h-4 mr-1.5" /> Skipped</>
          )}
        </div>
      )}
    </div>
  );
}
