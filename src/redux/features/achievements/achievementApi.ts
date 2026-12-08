import { baseApi } from "../../api/baseApi";
import { type IAchievement } from "../../../pages/dashboard/AchievementsPage/types";

const achievementApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAchievements: builder.query<{ success: boolean; data: IAchievement[] }, void>({
      query: () => ({
        url: "/achievements",
        method: "GET",
      }),
      providesTags: ["Achievements"],
    }),
    getAchievementBySlug: builder.query<{ success: boolean; data: IAchievement }, string>({
      query: (slug) => ({
        url: `/achievements/${slug}`,
        method: "GET",
      }),
      providesTags: ["Achievements"],
    }),
    createAchievement: builder.mutation<{ success: boolean; data: IAchievement }, Partial<IAchievement>>({
      query: (data) => ({
        url: "/achievements",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Achievements"],
    }),
    updateAchievement: builder.mutation<
      { success: boolean; data: IAchievement },
      { id: string; data: Partial<IAchievement> }
    >({
      query: ({ id, data }) => ({
        url: `/achievements/${id}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["Achievements"],
    }),
    deleteAchievement: builder.mutation<{ success: boolean; data: IAchievement }, string>({
      query: (id) => ({
        url: `/achievements/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Achievements"],
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetAchievementsQuery,
  useGetAchievementBySlugQuery,
  useCreateAchievementMutation,
  useUpdateAchievementMutation,
  useDeleteAchievementMutation,
} = achievementApi;

export default achievementApi;
