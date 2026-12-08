import { Trophy, Pencil, Trash2, Hash } from "lucide-react";
import { type IAchievement } from "../types";

interface AchievementCardProps {
  achievement: IAchievement;
  onEdit: (achievement: IAchievement) => void;
  onDelete: (achievement: IAchievement) => void;
}

export function AchievementCard({
  achievement,
  onEdit,
  onDelete,
}: AchievementCardProps) {
  return (
    <div className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/80 shadow-lg backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-slate-700 hover:shadow-2xl">
      {/* Thumbnail */}
      <div className="relative h-48 w-full overflow-hidden bg-slate-950">
        {achievement.thumbnail ? (
          <img
            src={achievement.thumbnail}
            alt={achievement.title}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-slate-600">
            <Trophy className="h-10 w-10" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-black/30" />

        {/* Order Badge */}
        <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/15 px-2.5 py-1 text-xs font-semibold text-amber-300 backdrop-blur-md">
          <Hash className="h-3 w-3" />
          Order {achievement.order ?? 0}
        </span>

        {/* Action Buttons */}
        <div className="absolute right-3 top-3 flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onEdit(achievement)}
            title="Edit Achievement"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-700/60 bg-slate-900/80 text-slate-300 backdrop-blur-md transition-colors hover:border-amber-500/50 hover:text-amber-400 cursor-pointer"
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(achievement)}
            title="Delete Achievement"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-700/60 bg-slate-900/80 text-slate-300 backdrop-blur-md transition-colors hover:border-rose-500/50 hover:text-rose-400 cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <h3 className="line-clamp-2 text-base font-bold text-white group-hover:text-amber-300 transition-colors">
            {achievement.title}
          </h3>
          <p className="mt-1.5 truncate font-mono text-xs text-slate-400">
            /{achievement.slug}
          </p>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-slate-800/80 pt-3 text-xs text-slate-400">
          <span className="inline-flex items-center gap-1.5 text-amber-400/90 font-medium">
            <Trophy className="h-3.5 w-3.5" />
            Achievement
          </span>
          <button
            type="button"
            onClick={() => onEdit(achievement)}
            className="font-semibold text-slate-300 hover:text-white transition-colors cursor-pointer"
          >
            View / Edit →
          </button>
        </div>
      </div>
    </div>
  );
}
