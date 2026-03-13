import { motion } from "framer-motion";
import { ReactNode } from "react";
import { Skeleton } from "@/components/ui/skeleton";

interface KpiCardProps {
  title: string;
  value: string | number;
  icon: ReactNode;
  trend?: string;
  trendPositive?: boolean;
  colorClass: string;
  delay?: number;
  isLoading?: boolean;
}

export function KpiCard({ 
  title, 
  value, 
  icon, 
  trend, 
  trendPositive = true, 
  colorClass,
  delay = 0,
  isLoading = false
}: KpiCardProps) {
  
  if (isLoading) {
    return (
      <div className="bg-card rounded-3xl p-6 border border-border/60 shadow-lg shadow-black/[0.02]">
        <div className="flex items-start justify-between">
          <div className="space-y-4 w-full">
            <Skeleton className="h-4 w-32 rounded-md" />
            <Skeleton className="h-10 w-48 rounded-lg" />
          </div>
          <Skeleton className="h-14 w-14 rounded-2xl" />
        </div>
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay, ease: "easeOut" }}
      className="bg-card rounded-3xl p-6 sm:p-8 border border-border/60 shadow-xl shadow-black/[0.03] hover:shadow-2xl hover:border-border hover:-translate-y-1 transition-all duration-300 relative overflow-hidden group"
    >
      {/* Decorative subtle background gradient */}
      <div className={`absolute -right-12 -top-12 w-40 h-40 rounded-full blur-3xl opacity-10 group-hover:opacity-20 transition-opacity duration-500 pointer-events-none ${colorClass.split(' ')[0]}`} />
      
      <div className="flex items-start justify-between relative z-10">
        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-2">
            {title}
          </h3>
          <div className="text-4xl sm:text-5xl font-display font-bold text-foreground tracking-tight">
            {value}
          </div>
          {trend && (
            <div className="mt-4 flex items-center gap-2">
              <span className={`text-sm font-medium px-2.5 py-0.5 rounded-full ${trendPositive ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' : 'bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400'}`}>
                {trend}
              </span>
              <span className="text-xs text-muted-foreground font-medium">vs mese scorso</span>
            </div>
          )}
        </div>
        <div className={`p-4 rounded-2xl flex items-center justify-center shadow-inner ${colorClass}`}>
          {icon}
        </div>
      </div>
    </motion.div>
  );
}
