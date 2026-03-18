import { useState, useRef } from "react";
import { useLocation } from "wouter";
import { Layout } from "@/components/Layout";
import { useParseMedicationImage, useCreateMedication } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Camera, ChevronLeft, Loader2, Image as ImageIcon, CheckCircle2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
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

export default function AddMedication() {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [step, setStep] = useState<'capture' | 'analyzing' | 'form'>('capture');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  
  const parseMutation = useParseMedicationImage();
  
  const createMutation = useCreateMedication({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['/api/medications'] });
        queryClient.invalidateQueries({ queryKey: ['/api/reminders'] });
        setLocation("/medications");
      }
    }
  });

  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      startDate: new Date().toISOString().slice(0, 16)
    }
  });

  const handleCapture = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Show preview and loading state
    const reader = new FileReader();
    reader.onload = async (event) => {
      const base64Data = event.target?.result as string;
      setImagePreview(base64Data);
      setStep('analyzing');
      
      try {
        // Strip the data URL prefix (e.g. data:image/jpeg;base64,)
        const base64 = base64Data.split(',')[1];
        
        const result = await parseMutation.mutateAsync({
          data: {
            imageBase64: base64,
            mimeType: file.type
          }
        });
        
        // Populate form with parsed data
        reset({
          petName: result.petName || "",
          medicineName: result.medicineName || "",
          dosage: result.dosage || "",
          frequency: result.frequency || "",
          totalDoses: result.totalDoses,
          notes: result.notes || "",
          startDate: new Date().toISOString().slice(0, 16)
        });
        
        setStep('form');
      } catch (err) {
        console.error("Failed to parse image", err);
        // Even if AI fails, fallback to empty form
        setStep('form');
      }
    };
    reader.readAsDataURL(file);
  };

  const onSubmit = (data: FormValues) => {
    createMutation.mutate({
      data: {
        ...data,
        startDate: new Date(data.startDate).toISOString()
      }
    });
  };

  return (
    <Layout>
      <div className="bg-card sticky top-0 z-20 px-4 py-4 border-b border-border/50 flex items-center justify-between">
        <Link href="/medications" className="p-2 -ml-2 rounded-full hover:bg-muted text-foreground">
          <ChevronLeft className="w-6 h-6" />
        </Link>
        <h2 className="font-display font-bold text-lg">Add Medication</h2>
        <div className="w-10"></div> {/* Spacer for centering */}
      </div>

      <div className="p-6">
        <AnimatePresence mode="wait">
          {step === 'capture' && (
            <motion.div
              key="capture"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="flex flex-col items-center justify-center py-20 text-center"
            >
              <div className="w-32 h-32 bg-primary/10 rounded-full flex items-center justify-center mb-8 relative">
                <div className="absolute inset-0 bg-primary/20 rounded-full animate-ping opacity-75"></div>
                <Camera className="w-12 h-12 text-primary relative z-10" />
              </div>
              <h2 className="text-2xl font-display font-bold text-foreground mb-3">Scan Medicine Label</h2>
              <p className="text-muted-foreground mb-8 max-w-[250px]">
                Take a clear photo of the prescription label. Our AI will extract all the details automatically.
              </p>
              
              <input 
                type="file" 
                accept="image/*" 
                capture="environment" 
                id="cameraInput" 
                className="hidden" 
                onChange={handleCapture}
              />
              <label 
                htmlFor="cameraInput"
                className="flex items-center justify-center w-full max-w-xs px-6 py-4 rounded-2xl font-semibold text-lg bg-primary text-white shadow-xl shadow-primary/25 hover:shadow-primary/40 active:scale-95 transition-all cursor-pointer"
              >
                <Camera className="w-6 h-6 mr-2" />
                Open Camera
              </label>
              
              <div className="mt-6 flex items-center gap-4 w-full max-w-xs">
                <div className="h-px bg-border flex-1"></div>
                <span className="text-xs text-muted-foreground uppercase font-bold tracking-wider">OR</span>
                <div className="h-px bg-border flex-1"></div>
              </div>
              
              <button 
                onClick={() => setStep('form')}
                className="mt-6 font-semibold text-primary hover:underline"
              >
                Enter manually instead
              </button>
            </motion.div>
          )}

          {step === 'analyzing' && (
            <motion.div
              key="analyzing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center py-20 text-center"
            >
              <div className="relative w-48 h-48 mb-8 rounded-3xl overflow-hidden border-4 border-primary/20 shadow-2xl">
                {imagePreview ? (
                  <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full bg-muted flex items-center justify-center"><ImageIcon className="w-10 h-10 text-muted-foreground" /></div>
                )}
                {/* Scanning animation overlay */}
                <div className="absolute top-0 left-0 w-full h-1 bg-primary shadow-[0_0_15px_rgba(20,184,166,1)] animate-[scan_2s_ease-in-out_infinite]"></div>
              </div>
              <h2 className="text-xl font-display font-bold text-foreground mb-2 flex items-center">
                <Loader2 className="w-5 h-5 mr-2 animate-spin text-primary" />
                Analyzing Label...
              </h2>
              <p className="text-muted-foreground text-sm">Extracting dosage and frequency</p>
            </motion.div>
          )}

          {step === 'form' && (
            <motion.div
              key="form"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="pb-8"
            >
              {parseMutation.isSuccess && (
                <div className="bg-primary/10 border border-primary/20 text-primary p-4 rounded-xl mb-6 flex items-start">
                  <CheckCircle2 className="w-5 h-5 mr-3 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-sm">Scan Complete</p>
                    <p className="text-xs mt-0.5 opacity-90">Please review the extracted information below and correct any mistakes.</p>
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-foreground px-1">Pet's Name</label>
                  <input 
                    {...register("petName")} 
                    className="w-full px-4 py-3.5 rounded-xl bg-white border-2 border-border focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all font-medium placeholder:text-muted-foreground/60"
                    placeholder="e.g. Bella"
                  />
                  {errors.petName && <p className="text-destructive text-xs font-medium px-1">{errors.petName.message}</p>}
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-foreground px-1">Medicine Name</label>
                  <input 
                    {...register("medicineName")} 
                    className="w-full px-4 py-3.5 rounded-xl bg-white border-2 border-border focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all font-medium placeholder:text-muted-foreground/60"
                    placeholder="e.g. Amoxicillin"
                  />
                  {errors.medicineName && <p className="text-destructive text-xs font-medium px-1">{errors.medicineName.message}</p>}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-foreground px-1">Dosage</label>
                    <input 
                      {...register("dosage")} 
                      className="w-full px-4 py-3.5 rounded-xl bg-white border-2 border-border focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all font-medium placeholder:text-muted-foreground/60"
                      placeholder="e.g. 1 pill"
                    />
                    {errors.dosage && <p className="text-destructive text-xs font-medium px-1">{errors.dosage.message}</p>}
                  </div>
                  
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-foreground px-1">Frequency</label>
                    <input 
                      {...register("frequency")} 
                      className="w-full px-4 py-3.5 rounded-xl bg-white border-2 border-border focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all font-medium placeholder:text-muted-foreground/60"
                      placeholder="e.g. Twice daily"
                    />
                    {errors.frequency && <p className="text-destructive text-xs font-medium px-1">{errors.frequency.message}</p>}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-foreground px-1">Total Doses (Optional)</label>
                    <input 
                      type="number"
                      {...register("totalDoses")} 
                      className="w-full px-4 py-3.5 rounded-xl bg-white border-2 border-border focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all font-medium placeholder:text-muted-foreground/60"
                      placeholder="e.g. 30"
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
                  <label className="text-sm font-semibold text-foreground px-1">Notes (Optional)</label>
                  <textarea 
                    {...register("notes")} 
                    className="w-full px-4 py-3.5 rounded-xl bg-white border-2 border-border focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all font-medium placeholder:text-muted-foreground/60 min-h-[100px] resize-none"
                    placeholder="Take with food, refrigerate, etc."
                  />
                </div>

                <button 
                  type="submit"
                  disabled={createMutation.isPending}
                  className="w-full py-4 mt-4 rounded-xl font-bold text-lg bg-primary text-white shadow-xl shadow-primary/25 hover:shadow-primary/40 active:scale-[0.98] transition-all disabled:opacity-50 disabled:active:scale-100 flex items-center justify-center"
                >
                  {createMutation.isPending ? <Loader2 className="w-6 h-6 animate-spin" /> : 'Save Medication'}
                </button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <style>{`
        @keyframes scan {
          0% { top: 0%; opacity: 0; }
          10% { opacity: 1; }
          90% { opacity: 1; }
          100% { top: 100%; opacity: 0; }
        }
      `}</style>
    </Layout>
  );
}
