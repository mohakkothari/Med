import { useEffect } from "react";
import { useLocation, useParams } from "wouter";
import { Layout } from "@/components/Layout";
import { useGetMedication, useUpdateMedication } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { ChevronLeft, Loader2 } from "lucide-react";
import { Link } from "wouter";

const formSchema = z.object({
  petName: z.string().min(1, "Pet name is required"),
  medicineName: z.string().min(1, "Medicine name is required"),
  dosage: z.string().min(1, "Dosage is required"),
  frequency: z.string().min(1, "Frequency is required"),
  totalDoses: z.coerce.number().optional().nullable(),
  startDate: z.string().min(1, "Start date is required"),
  notes: z.string().optional().nullable()
});

type FormValues = z.infer<typeof formSchema>;

export default function EditMedication() {
  const params = useParams();
  const id = parseInt(params.id || "0");
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  
  const { data: medication, isLoading } = useGetMedication(id);
  
  const updateMutation = useUpdateMedication({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['/api/medications'] });
        queryClient.invalidateQueries({ queryKey: [`/api/medications/${id}`] });
        setLocation("/medications");
      }
    }
  });

  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
  });

  useEffect(() => {
    if (medication) {
      // Format datetime string for input type="datetime-local"
      const formattedDate = medication.startDate ? new Date(medication.startDate).toISOString().slice(0, 16) : '';
      reset({
        petName: medication.petName,
        medicineName: medication.medicineName,
        dosage: medication.dosage,
        frequency: medication.frequency,
        totalDoses: medication.totalDoses,
        notes: medication.notes,
        startDate: formattedDate
      });
    }
  }, [medication, reset]);

  const onSubmit = (data: FormValues) => {
    updateMutation.mutate({
      id,
      data: {
        ...data,
        startDate: new Date(data.startDate).toISOString()
      }
    });
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-full">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="bg-card sticky top-0 z-20 px-4 py-4 border-b border-border/50 flex items-center justify-between">
        <Link href="/medications" className="p-2 -ml-2 rounded-full hover:bg-muted text-foreground">
          <ChevronLeft className="w-6 h-6" />
        </Link>
        <h2 className="font-display font-bold text-lg">Edit Medication</h2>
        <div className="w-10"></div>
      </div>

      <div className="p-6 pb-12">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-foreground px-1">Pet's Name</label>
            <input 
              {...register("petName")} 
              className="w-full px-4 py-3.5 rounded-xl bg-white border-2 border-border focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all font-medium placeholder:text-muted-foreground/60"
            />
            {errors.petName && <p className="text-destructive text-xs font-medium px-1">{errors.petName.message}</p>}
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-foreground px-1">Medicine Name</label>
            <input 
              {...register("medicineName")} 
              className="w-full px-4 py-3.5 rounded-xl bg-white border-2 border-border focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all font-medium placeholder:text-muted-foreground/60"
            />
            {errors.medicineName && <p className="text-destructive text-xs font-medium px-1">{errors.medicineName.message}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-foreground px-1">Dosage</label>
              <input 
                {...register("dosage")} 
                className="w-full px-4 py-3.5 rounded-xl bg-white border-2 border-border focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all font-medium placeholder:text-muted-foreground/60"
              />
              {errors.dosage && <p className="text-destructive text-xs font-medium px-1">{errors.dosage.message}</p>}
            </div>
            
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-foreground px-1">Frequency</label>
              <input 
                {...register("frequency")} 
                className="w-full px-4 py-3.5 rounded-xl bg-white border-2 border-border focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all font-medium placeholder:text-muted-foreground/60"
              />
              {errors.frequency && <p className="text-destructive text-xs font-medium px-1">{errors.frequency.message}</p>}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-foreground px-1">Total Doses</label>
              <input 
                type="number"
                {...register("totalDoses")} 
                className="w-full px-4 py-3.5 rounded-xl bg-white border-2 border-border focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all font-medium placeholder:text-muted-foreground/60"
              />
            </div>
            
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-foreground px-1">Start Date & Time</label>
              <input 
                type="datetime-local"
                {...register("startDate")} 
                className="w-full px-4 py-3.5 rounded-xl bg-white border-2 border-border focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all font-medium"
              />
              {errors.startDate && <p className="text-destructive text-xs font-medium px-1">{errors.startDate.message}</p>}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-foreground px-1">Notes</label>
            <textarea 
              {...register("notes")} 
              className="w-full px-4 py-3.5 rounded-xl bg-white border-2 border-border focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all font-medium placeholder:text-muted-foreground/60 min-h-[100px] resize-none"
            />
          </div>

          <button 
            type="submit"
            disabled={updateMutation.isPending}
            className="w-full py-4 mt-4 rounded-xl font-bold text-lg bg-primary text-white shadow-xl shadow-primary/25 hover:shadow-primary/40 active:scale-[0.98] transition-all disabled:opacity-50 flex items-center justify-center"
          >
            {updateMutation.isPending ? <Loader2 className="w-6 h-6 animate-spin" /> : 'Save Changes'}
          </button>
        </form>
      </div>
    </Layout>
  );
}
