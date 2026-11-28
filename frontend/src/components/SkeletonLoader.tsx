import React from 'react';

export const SkeletonDashboard: React.FC = () => {
  return (
    <div className="space-y-6 animate-pulse">
      {/* Top Banner Skeleton */}
      <div className="h-28 rounded-2xl bg-slate-200 dark:bg-slate-800/60" />

      {/* Main Grid: Gauge, Score, Advice */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="h-72 rounded-2xl bg-slate-200 dark:bg-slate-800/60" />
        <div className="h-72 rounded-2xl bg-slate-200 dark:bg-slate-800/60" />
        <div className="h-72 rounded-2xl bg-slate-200 dark:bg-slate-800/60" />
      </div>

      {/* Pollutants Grid Skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} className="h-32 rounded-xl bg-slate-200 dark:bg-slate-800/60" />
        ))}
      </div>

      {/* Charts Skeleton */}
      <div className="h-80 rounded-2xl bg-slate-200 dark:bg-slate-800/60" />
    </div>
  );
};
