import { useState, useMemo } from "react";
import { Plus, Trophy, Search, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { type IAchievement, type AchievementSortOption } from "./types";
import { AchievementCard } from "./_components/AchievementCard";
import { AchievementDrawer } from "./_components/AchievementDrawer";
import { DeleteConfirmModal } from "./_components/DeleteConfirmModal";
import {
  useGetAchievementsQuery,
  useCreateAchievementMutation,
  useUpdateAchievementMutation,
  useDeleteAchievementMutation,
} from "../../../redux/features/achievements/achievementApi";

export default function AchievementsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [sortOption, setSortOption] = useState<AchievementSortOption>("order");

  // Modal / Drawer States
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [achievementToEdit, setAchievementToEdit] =
    useState<IAchievement | null>(null);
  const [achievementToDelete, setAchievementToDelete] =
    useState<IAchievement | null>(null);

  // Redux API Hooks
  const {
    data: achievementsResponse,
    isLoading,
    isError,
    refetch,
  } = useGetAchievementsQuery();

  const [createAchievement, { isLoading: isCreating }] =
    useCreateAchievementMutation();
  const [updateAchievement, { isLoading: isUpdating }] =
    useUpdateAchievementMutation();
  const [deleteAchievement, { isLoading: isDeleting }] =
    useDeleteAchievementMutation();

  const achievements: IAchievement[] = useMemo(() => {
    const rawList = Array.isArray(achievementsResponse)
      ? achievementsResponse
      : Array.isArray(achievementsResponse?.data)
      ? achievementsResponse.data
      : [];
    return rawList;
  }, [achievementsResponse]);

  const filteredAchievements = useMemo(() => {
    const query = searchQuery.toLowerCase().trim();
    return [...achievements]
      .filter((item) => {
        if (!query) return true;
        return (
          item.title.toLowerCase().includes(query) ||
          item.slug.toLowerCase().includes(query)
        );
      })
      .sort((a, b) => {
        if (sortOption === "order") {
          return (a.order ?? 0) - (b.order ?? 0);
        }
        if (sortOption === "title-asc") {
          return a.title.localeCompare(b.title);
        }
        if (sortOption === "title-desc") {
          return b.title.localeCompare(a.title);
        }
        return 0;
      });
  }, [achievements, searchQuery, sortOption]);

  const handleCreateNew = () => {
    setAchievementToEdit(null);
    setIsDrawerOpen(true);
  };

  const handleEdit = (achievement: IAchievement) => {
    setAchievementToEdit(achievement);
    setIsDrawerOpen(true);
  };

  const handleSaveAchievement = async (
    payload: Partial<IAchievement>,
    id?: string
  ) => {
    try {
      if (id) {
        await updateAchievement({ id, data: payload }).unwrap();
        toast.success("Achievement updated successfully");
      } else {
        await createAchievement(payload).unwrap();
        toast.success("Achievement created successfully");
      }
      setIsDrawerOpen(false);
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to save achievement");
    }
  };

  const handleConfirmDelete = async () => {
    if (!achievementToDelete?._id) return;
    try {
      await deleteAchievement(achievementToDelete._id).unwrap();
      toast.success("Achievement deleted successfully");
      setAchievementToDelete(null);
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to delete achievement");
    }
  };

  return (
    <div className="space-y-8 pb-12">
      {/* 1. Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-900/60 p-6 backdrop-blur-xl">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold text-white tracking-tight sm:text-3xl">
              Achievements & Awards
            </h1>
            <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 text-xs font-semibold text-amber-400">
              {filteredAchievements.length} Entries
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-400">
            Manage awards, certifications, honors, and showcase milestones.
          </p>
        </div>

        <button
          type="button"
          onClick={handleCreateNew}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 px-4 py-2.5 text-sm font-bold text-slate-950 shadow-lg shadow-amber-500/20 transition-all hover:from-amber-300 hover:to-orange-400 cursor-pointer self-start sm:self-auto"
        >
          <Plus className="h-4 w-4 stroke-[2.5]" />
          <span>Add Achievement</span>
        </button>
      </div>

      {/* 2. Search & Sort Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-2xl border border-slate-800 bg-slate-900/60 p-4 backdrop-blur-xl">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search achievements by title or slug..."
            className="w-full rounded-xl border border-slate-800 bg-slate-950 pl-10 pr-4 py-2 text-xs sm:text-sm text-slate-100 placeholder-slate-500 focus:border-amber-500 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-slate-400">Sort by:</span>
          <select
            value={sortOption}
            onChange={(e) =>
              setSortOption(e.target.value as AchievementSortOption)
            }
            className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs font-semibold text-slate-200 focus:border-amber-500 focus:outline-none"
          >
            <option value="order">Display Order</option>
            <option value="title-asc">Title (A-Z)</option>
            <option value="title-desc">Title (Z-A)</option>
          </select>
        </div>
      </div>

      {/* 3. Main Content */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-800 bg-slate-900/40 py-20 backdrop-blur-xl">
          <Loader2 className="h-8 w-8 animate-spin text-amber-500" />
          <p className="mt-3 text-sm text-slate-400">Loading achievements...</p>
        </div>
      ) : isError ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-rose-500/20 bg-rose-500/5 py-16 px-4 text-center backdrop-blur-xl">
          <p className="text-sm font-medium text-rose-400">
            Failed to load achievements
          </p>
          <button
            type="button"
            onClick={() => refetch()}
            className="mt-3 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2 text-xs font-semibold text-rose-300 hover:bg-rose-500/20 transition-colors cursor-pointer"
          >
            Retry
          </button>
        </div>
      ) : filteredAchievements.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredAchievements.map((achievement) => (
            <AchievementCard
              key={achievement._id}
              achievement={achievement}
              onEdit={handleEdit}
              onDelete={(item) => setAchievementToDelete(item)}
            />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-800 bg-slate-900/40 py-16 px-4 text-center backdrop-blur-xl">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-800/60 border border-slate-700/60 text-slate-400">
            <Trophy className="h-8 w-8" />
          </div>
          <h3 className="mt-4 text-lg font-bold text-white">
            No achievements found
          </h3>
          <p className="mt-1 text-xs text-slate-400 max-w-sm">
            {searchQuery
              ? "No achievements match your search query. Try clearing the search filter."
              : "You haven't added any achievements yet. Click below to add your first one."}
          </p>
          {searchQuery ? (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="mt-4 rounded-xl border border-slate-700 bg-slate-800 px-4 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700 transition-colors cursor-pointer"
            >
              Clear Search
            </button>
          ) : (
            <button
              type="button"
              onClick={handleCreateNew}
              className="mt-4 rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400 transition-colors cursor-pointer"
            >
              Add Achievement
            </button>
          )}
        </div>
      )}

      {/* 4. Add / Edit Drawer */}
      <AchievementDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        achievementToEdit={achievementToEdit}
        onSave={handleSaveAchievement}
        isSaving={isCreating || isUpdating}
      />

      {/* 5. Delete Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={Boolean(achievementToDelete)}
        achievement={achievementToDelete}
        isDeleting={isDeleting}
        onClose={() => setAchievementToDelete(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
