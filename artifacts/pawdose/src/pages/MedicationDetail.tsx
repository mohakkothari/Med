import { useParams } from "wouter";
import { Layout } from "@/components/Layout";
import { useGetMedication, useGetMedicationReminders } from "@workspace/api-client-react";
import { ChevronLeft, Calendar, Droplets, Info, History } from "lucide-react";
import { Link } from "wouter";
import { format } from "date-fns";
import { cn, getStatusColor } from "@/lib/utils";

export default function MedicationDetail() {
  const params = useParams();
  const id = parseInt(params.id || "0");
  
  const { data: med, isLoading: loadingMed } = useGetMedication(id);
  const { data: reminders, isLoading: loadingReminders } = useGetMedicationReminders(id);

  if (loadingMed) {
    return (
      <Layout>
        <div className="p-6 animate-pulse space-y-4">
          <div className="h-10 w-10 bg-card rounded-full mb-6"></div>
          <div className="h-32 bg-card rounded-3xl"></div>
          <div className="h-48 bg-card rounded-3xl"></div>
        </div>
      </Layout>
    );
  }

  if (!med) return <Layout><div className="p-6 text-center">Medication not found</div></Layout>;

  return (
    <Layout>
      <div className="bg-card sticky top-0 z-20 px-4 py-4 border-b border-border/50 flex items-center justify-between">
        <Link href="/medications" className="p-2 -ml-2 rounded-full hover:bg-muted text-foreground">
          <ChevronLeft className="w-6 h-6" />
        </Link>
        <h2 className="font-display font-bold text-lg">Details</h2>
        <Link href={`/medications/${id}/edit`} className="text-sm font-semibold text-primary px-2">
          Edit
        </Link>
      </div>

      <div className="p-6 space-y-6">
        {/* Header Card */}
        <div className="bg-gradient-to-br from-primary to-teal-500 rounded-3xl p-6 text-white shadow-xl shadow-primary/20 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-10">
            <Droplets className="w-32 h-32" />
          </div>
          <div className="relative z-10">
            <div className="inline-flex items-center justify-center px-3 py-1 bg-white/20 rounded-lg text-sm font-bold backdrop-blur-sm mb-4">
              {med.petName}
            </div>
            <h1 className="text-3xl font-display font-bold mb-1 leading-tight">{med.medicineName}</h1>
            <p className="text-white/80 font-medium text-lg">{med.dosage} • {med.frequency}</p>
          </div>
        </div>

        {/* Progress Card */}
        {med.totalDoses && (
          <div className="bg-card rounded-2xl p-5 shadow-sm border border-border/50">
            <div className="flex justify-between items-end mb-2">
              <h3 className="font-semibold text-foreground">Treatment Progress</h3>
              <span className="text-sm font-bold text-primary">{med.dosesGiven} / {med.totalDoses}</span>
            </div>
            <div className="h-3 bg-muted rounded-full overflow-hidden mb-2">
              <div 
                className="h-full bg-primary rounded-full transition-all duration-1000"
                style={{ width: `${Math.min(100, (med.dosesGiven / med.totalDoses) * 100)}%` }}
              ></div>
            </div>
            <p className="text-xs text-muted-foreground font-medium text-right">
              {med.totalDoses - med.dosesGiven} doses remaining
            </p>
          </div>
        )}

        {/* Details Grid */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white rounded-2xl p-4 shadow-sm border border-border/50">
            <Calendar className="w-5 h-5 text-secondary mb-2" />
            <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground mb-0.5">Start Date</p>
            <p className="font-semibold text-foreground text-sm">
              {format(new Date(med.startDate), 'MMM d, yyyy')}
            </p>
          </div>
          <div className="bg-white rounded-2xl p-4 shadow-sm border border-border/50">
            <Info className="w-5 h-5 text-amber-500 mb-2" />
            <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground mb-0.5">Status</p>
            <p className="font-semibold text-foreground text-sm">
              {med.isActive ? 'Active' : 'Inactive'}
            </p>
          </div>
        </div>

        {med.notes && (
          <div className="bg-amber-50 rounded-2xl p-5 border border-amber-100 text-amber-900">
            <h3 className="font-bold text-sm mb-1 uppercase tracking-wide">Notes</h3>
            <p className="text-sm font-medium">{med.notes}</p>
          </div>
        )}

        {/* History Section */}
        <div>
          <h2 className="font-display text-xl font-bold text-foreground mb-4 flex items-center">
            <History className="w-5 h-5 mr-2" />
            Reminder History
          </h2>
          
          {loadingReminders ? (
            <div className="h-24 bg-card animate-pulse rounded-2xl border border-border/50"></div>
          ) : reminders?.length ? (
            <div className="space-y-3">
              {reminders.map((reminder) => (
                <div key={reminder.id} className="bg-white rounded-2xl p-4 shadow-sm border border-border/50 flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-foreground text-sm">
                      {format(new Date(reminder.scheduledAt), 'MMM d, yyyy • h:mm a')}
                    </p>
                    <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider mt-0.5">
                      {reminder.type}
                    </p>
                  </div>
                  <div className={cn("px-3 py-1.5 rounded-lg text-[11px] font-bold uppercase tracking-wider border", getStatusColor(reminder.status))}>
                    {reminder.status}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground text-sm text-center py-4 bg-white rounded-2xl border border-border/50 border-dashed">
              No reminders generated yet.
            </p>
          )}
        </div>
      </div>
    </Layout>
  );
}
