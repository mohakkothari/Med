import { useListMedications, useDeleteMedication } from "@workspace/api-client-react";
import { Layout } from "@/components/Layout";
import { Link } from "wouter";
import { Plus, Edit2, Trash2, Calendar, Droplets } from "lucide-react";
import { motion } from "framer-motion";
import { format } from "date-fns";
import { useQueryClient } from "@tanstack/react-query";

export default function Medications() {
  const queryClient = useQueryClient();
  const { data: medications, isLoading } = useListMedications();
  
  const deleteMutation = useDeleteMedication({
    mutation: {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: ['/api/medications'] })
    }
  });

  return (
    <Layout>
      <div className="p-6 pt-12">
        <div className="flex justify-between items-end mb-6">
          <div>
            <h1 className="text-3xl font-display text-foreground font-bold">Medications</h1>
            <p className="text-muted-foreground mt-1 font-medium">Manage your pets' care</p>
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-40 bg-card animate-pulse rounded-2xl border border-border/50"></div>
            ))}
          </div>
        ) : medications?.length ? (
          <div className="space-y-4">
            {medications.map((med, idx) => (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                key={med.id}
                className="bg-card rounded-2xl p-5 shadow-sm border border-border/50 hover:shadow-md transition-all group"
              >
                <div className="flex justify-between items-start mb-4">
                  <div className="flex gap-3 items-center">
                    <div className="w-12 h-12 rounded-2xl bg-secondary/15 text-secondary flex items-center justify-center font-display text-xl font-bold">
                      {med.petName.charAt(0)}
                    </div>
                    <div>
                      <h3 className="font-display font-semibold text-lg text-foreground leading-tight">
                        {med.medicineName}
                      </h3>
                      <p className="text-sm text-muted-foreground font-medium mt-0.5">
                        {med.petName}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Link href={`/medications/${med.id}/edit`} className="p-2 text-muted-foreground hover:text-primary transition-colors bg-muted rounded-xl hover:bg-primary/10">
                      <Edit2 className="w-4 h-4" />
                    </Link>
                    <button 
                      onClick={() => {
                        if(confirm('Delete this medication?')) {
                          deleteMutation.mutate({ id: med.id });
                        }
                      }}
                      className="p-2 text-muted-foreground hover:text-destructive transition-colors bg-muted rounded-xl hover:bg-destructive/10"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 mt-4 pt-4 border-t border-border/50">
                  <div className="flex items-start gap-2">
                    <Droplets className="w-4 h-4 text-primary mt-0.5" />
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Dosage</p>
                      <p className="text-sm font-semibold text-foreground">{med.dosage}</p>
                      <p className="text-xs text-muted-foreground">{med.frequency}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <Calendar className="w-4 h-4 text-secondary mt-0.5" />
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Next Dose</p>
                      <p className="text-sm font-semibold text-foreground">
                        {med.nextDoseAt ? format(new Date(med.nextDoseAt), 'MMM d, h:mm a') : 'None'}
                      </p>
                    </div>
                  </div>
                </div>

                {med.totalDoses && (
                  <div className="mt-4 pt-4 border-t border-border/50">
                    <div className="flex justify-between text-xs font-semibold mb-1.5">
                      <span className="text-muted-foreground">Progress</span>
                      <span className="text-primary">{med.dosesGiven} / {med.totalDoses} doses</span>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-gradient-to-r from-primary to-teal-300 rounded-full"
                        style={{ width: `${Math.min(100, (med.dosesGiven / med.totalDoses) * 100)}%` }}
                      ></div>
                    </div>
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <img 
              src={`${import.meta.env.BASE_URL}images/empty-state.png`} 
              alt="No medications" 
              className="w-48 h-48 mx-auto mb-6 opacity-90 mix-blend-multiply"
            />
            <h3 className="text-xl font-display font-bold text-foreground mb-2">No medications yet</h3>
            <p className="text-muted-foreground mb-6">Add your first medication by taking a picture of the label.</p>
            <Link 
              href="/medications/new"
              className="inline-flex items-center justify-center px-6 py-3 rounded-xl font-semibold bg-primary text-white shadow-lg shadow-primary/25 hover:shadow-xl hover:-translate-y-0.5 transition-all"
            >
              <Plus className="w-5 h-5 mr-2" />
              Add Medication
            </Link>
          </div>
        )}
      </div>
    </Layout>
  );
}
