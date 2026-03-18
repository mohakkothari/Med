import { useListReminders, useCompleteReminder, useSkipReminder, useListMedications } from "@workspace/api-client-react";
import { Layout } from "@/components/Layout";
import { ReminderCard } from "@/components/ReminderCard";
import { format, isToday } from "date-fns";
import { motion } from "framer-motion";
import { Bell, HeartPulse, CheckCircle2 } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";

export default function Home() {
  const queryClient = useQueryClient();
  
  const { data: reminders, isLoading: loadingReminders } = useListReminders();
  const { data: medications } = useListMedications();
  
  const completeMutation = useCompleteReminder({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['/api/reminders'] });
        queryClient.invalidateQueries({ queryKey: ['/api/medications'] });
      }
    }
  });

  const skipMutation = useSkipReminder({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['/api/reminders'] });
      }
    }
  });

  const activeMedsCount = medications?.filter(m => m.isActive).length || 0;
  
  // Filter today's pending reminders
  const todaysReminders = reminders?.filter(r => 
    isToday(new Date(r.scheduledAt)) && r.status === 'pending'
  ).sort((a, b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime()) || [];

  return (
    <Layout>
      {/* Decorative Header Background */}
      <div className="absolute top-0 left-0 right-0 h-64 z-0">
        <img 
          src={`${import.meta.env.BASE_URL}images/hero-bg.png`} 
          alt="Hero Background" 
          className="w-full h-full object-cover opacity-80"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-background"></div>
      </div>

      <div className="relative z-10 p-6 pt-12">
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <p className="text-muted-foreground font-medium mb-1 tracking-wide uppercase text-xs">
            {format(new Date(), "EEEE, MMMM d")}
          </p>
          <h1 className="text-3xl font-display text-foreground font-bold leading-tight">
            Good morning. <br/>
            <span className="text-primary font-medium">Time for care.</span>
          </h1>
        </motion.div>

        {/* Stats Row */}
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-2 gap-4 mb-8"
        >
          <div className="bg-white rounded-2xl p-4 shadow-sm border border-border/50 flex flex-col">
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center mb-3">
              <Bell className="w-4 h-4 text-primary" />
            </div>
            <span className="text-2xl font-display font-bold text-foreground">{todaysReminders.length}</span>
            <span className="text-xs text-muted-foreground font-medium mt-1">Pending today</span>
          </div>
          <div className="bg-white rounded-2xl p-4 shadow-sm border border-border/50 flex flex-col">
            <div className="w-8 h-8 rounded-full bg-secondary/10 flex items-center justify-center mb-3">
              <HeartPulse className="w-4 h-4 text-secondary" />
            </div>
            <span className="text-2xl font-display font-bold text-foreground">{activeMedsCount}</span>
            <span className="text-xs text-muted-foreground font-medium mt-1">Active meds</span>
          </div>
        </motion.div>

        <h2 className="font-display text-xl font-bold text-foreground mb-4">Today's Schedule</h2>

        {loadingReminders ? (
          <div className="space-y-4">
            {[1, 2].map(i => (
              <div key={i} className="h-36 bg-card animate-pulse rounded-2xl border border-border/50"></div>
            ))}
          </div>
        ) : todaysReminders.length > 0 ? (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-4"
          >
            {todaysReminders.map((reminder, idx) => (
              <motion.div 
                key={reminder.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.1 }}
              >
                <ReminderCard 
                  reminder={reminder} 
                  onComplete={(id) => completeMutation.mutate({ id })}
                  onSkip={(id) => skipMutation.mutate({ id })}
                  isPending={completeMutation.isPending || skipMutation.isPending}
                />
              </motion.div>
            ))}
          </motion.div>
        ) : (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-card rounded-2xl p-8 border border-border/50 text-center shadow-sm"
          >
            <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-8 h-8 text-primary" />
            </div>
            <h3 className="font-display text-lg font-bold text-foreground mb-2">All Caught Up!</h3>
            <p className="text-sm text-muted-foreground font-medium">There are no pending medication reminders for the rest of today.</p>
          </motion.div>
        )}
      </div>
    </Layout>
  );
}
