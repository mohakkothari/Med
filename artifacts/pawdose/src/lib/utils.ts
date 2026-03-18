import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getStatusColor(status: string) {
  switch (status) {
    case 'pending': return 'text-amber-600 bg-amber-50 border-amber-200';
    case 'completed': return 'text-primary bg-primary/10 border-primary/20';
    case 'skipped': return 'text-muted-foreground bg-muted border-border';
    default: return 'text-muted-foreground bg-muted border-border';
  }
}
