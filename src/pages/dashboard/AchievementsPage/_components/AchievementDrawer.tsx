import React, { useEffect, useState } from "react";
import { useForm, useFieldArray, Controller } from "react-hook-form";
import { Input, InputNumber, ConfigProvider, theme } from "antd";
import {
  X,
  Upload,
  Plus,
  Trash2,
  Eye,
  Edit3,
  Check,
  Loader2,
  Image as ImageIcon,
} from "lucide-react";
import { toast } from "sonner";
import { type IAchievement, type IAchievementFormValues } from "../types";
import { useGetAchievementBySlugQuery } from "../../../../redux/features/achievements/achievementApi";
import { useUploadImageMutation } from "../../../../redux/features/uploadApi";

const { TextArea } = Input;

interface AchievementDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  achievementToEdit: IAchievement | null;
  onSave: (data: Partial<IAchievement>, id?: string) => Promise<void>;
  isSaving?: boolean;
}

const defaultValues: IAchievementFormValues = {
  title: "",
  slug: "",
  thumbnail: "",
  images: [],
  details: "",
  order: 0,
};

export function AchievementDrawer({
  isOpen,
  onClose,
  achievementToEdit,
  onSave,
  isSaving = false,
}: AchievementDrawerProps) {
  const [editorTab, setEditorTab] = useState<"write" | "preview">("write");
  const [uploadingThumb, setUploadingThumb] = useState(false);
  const [uploadingGalleryIdx, setUploadingGalleryIdx] = useState<number | null>(null);

  const [uploadImage] = useUploadImageMutation();

  const { data: detailResponse, isFetching: isFetchingDetail } =
    useGetAchievementBySlugQuery(achievementToEdit?.slug || "", {
      skip: !isOpen || !achievementToEdit?.slug,
    });

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    watch,
  } = useForm<IAchievementFormValues>({
    defaultValues,
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "images",
  });

  const thumbnailValue = watch("thumbnail");
  const detailsValue = watch("details");

  useEffect(() => {
    if (!isOpen) return;

    if (achievementToEdit) {
      const fullData = detailResponse?.data || achievementToEdit;
      reset({
        title: fullData.title || "",
        slug: fullData.slug || "",
        thumbnail: fullData.thumbnail || "",
        images: Array.isArray(fullData.images)
          ? fullData.images.map((url) => ({ url }))
          : [],
        details: fullData.details || "",
        order: typeof fullData.order === "number" ? fullData.order : 0,
      });
    } else {
      reset(defaultValues);
    }
    setEditorTab("write");
  }, [isOpen, achievementToEdit, detailResponse, reset]);

  const handleTitleChange = (
    val: string,
    onChange: (value: string) => void
  ) => {
    onChange(val);
    if (!achievementToEdit) {
      const generatedSlug = val
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)+/g, "");
      setValue("slug", generatedSlug);
    }
  };

  const handleFileUpload = async (
    file: File,
    onSuccess: (url: string) => void,
    setLoading: (loading: boolean) => void
  ) => {
    const formData = new FormData();
    formData.append("image", file);
    setLoading(true);
    try {
      const res: any = await uploadImage(formData).unwrap();
      const uploadedUrl =
        res?.data?.url || res?.data?.secure_url || res?.url || res?.data;
      if (typeof uploadedUrl === "string" && uploadedUrl) {
        onSuccess(uploadedUrl);
        toast.success("Image uploaded successfully");
      } else {
        toast.error("Unexpected upload response format");
      }
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to upload image");
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async (values: IAchievementFormValues) => {
    const payload: Partial<IAchievement> = {
      title: values.title.trim(),
      ...(values.slug.trim() ? { slug: values.slug.trim() } : {}),
      thumbnail: values.thumbnail.trim(),
      images: values.images.map((img) => img.url.trim()).filter(Boolean),
      details: values.details,
      order: Number(values.order) || 0,
    };

    await onSave(payload, achievementToEdit?._id);
  };

  if (!isOpen) return null;

  return (
    <ConfigProvider
      theme={{
        algorithm: theme.darkAlgorithm,
        token: {
          colorPrimary: "#f59e0b",
          colorBgContainer: "#020617",
          colorBorder: "#334155",
          colorText: "#f1f5f9",
          colorTextPlaceholder: "#64748b",
          borderRadius: 12,
        },
      }}
    >
      <div className="fixed inset-0 z-50 overflow-hidden bg-black/60 backdrop-blur-sm transition-opacity">
        <div className="fixed inset-y-0 right-0 flex max-w-full pl-10">
          <div className="w-screen max-w-2xl border-l border-slate-800 bg-slate-900 shadow-2xl">
            {/* Drawer Header */}
            <div className="flex items-center justify-between border-b border-slate-800 px-6 py-5">
              <div>
                <h2 className="text-xl font-bold text-white tracking-tight">
                  {achievementToEdit ? "Edit Achievement" : "Add New Achievement"}
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  {achievementToEdit
                    ? `Updating "${achievementToEdit.title}"`
                    : "Showcase a new award, certification, or milestone"}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white transition-colors cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {isFetchingDetail ? (
              <div className="flex h-[calc(100vh-130px)] flex-col items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-amber-500" />
                <p className="mt-3 text-xs text-slate-400">
                  Loading achievement details...
                </p>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit(onSubmit)}
                className="flex h-[calc(100vh-130px)] flex-col overflow-y-auto p-6 space-y-6 text-sm"
              >
                {/* Title & Slug */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                      Achievement Title *
                    </label>
                    <Controller
                      name="title"
                      control={control}
                      rules={{ required: "Title is required" }}
                      render={({ field, fieldState }) => (
                        <div>
                          <Input
                            {...field}
                            onChange={(e) =>
                              handleTitleChange(e.target.value, field.onChange)
                            }
                            size="large"
                            placeholder="e.g. Best Full Stack Project Award"
                            status={fieldState.error ? "error" : ""}
                          />
                          {fieldState.error && (
                            <span className="text-[11px] text-rose-400 mt-1 block">
                              {fieldState.error.message}
                            </span>
                          )}
                        </div>
                      )}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                      URL Slug (Optional)
                    </label>
                    <Controller
                      name="slug"
                      control={control}
                      render={({ field }) => (
                        <Input
                          {...field}
                          size="large"
                          placeholder="best-full-stack-project-award"
                          className="font-mono text-xs"
                        />
                      )}
                    />
                  </div>
                </div>

                {/* Display Order */}
                <div className="w-full sm:w-1/2">
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Display Order
                  </label>
                  <Controller
                    name="order"
                    control={control}
                    render={({ field }) => (
                      <InputNumber
                        {...field}
                        size="large"
                        min={0}
                        className="w-full"
                        placeholder="0"
                      />
                    )}
                  />
                </div>

                {/* Thumbnail */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Thumbnail Image *
                  </label>
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <div className="relative h-24 w-36 shrink-0 overflow-hidden rounded-xl border border-slate-700 bg-slate-950 flex items-center justify-center">
                      {thumbnailValue ? (
                        <img
                          src={thumbnailValue}
                          alt="Thumbnail preview"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <ImageIcon className="h-6 w-6 text-slate-600" />
                      )}
                    </div>

                    <div className="flex-1 space-y-2">
                      <Controller
                        name="thumbnail"
                        control={control}
                        rules={{ required: "Thumbnail URL is required" }}
                        render={({ field, fieldState }) => (
                          <div>
                            <Input
                              {...field}
                              size="large"
                              placeholder="https://res.cloudinary.com/..."
                              status={fieldState.error ? "error" : ""}
                            />
                            {fieldState.error && (
                              <span className="text-[11px] text-rose-400 mt-1 block">
                                {fieldState.error.message}
                              </span>
                            )}
                          </div>
                        )}
                      />

                      <label className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-700 transition-colors cursor-pointer">
                        {uploadingThumb ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin text-amber-400" />
                        ) : (
                          <Upload className="h-3.5 w-3.5 text-amber-400" />
                        )}
                        <span>
                          {uploadingThumb ? "Uploading..." : "Upload Thumbnail"}
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          disabled={uploadingThumb}
                          onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              handleFileUpload(
                                file,
                                (url) => setValue("thumbnail", url),
                                setUploadingThumb
                              );
                            }
                            e.target.value = "";
                          }}
                        />
                      </label>
                    </div>
                  </div>
                </div>

                {/* Gallery Images */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-xs font-semibold text-slate-300">
                      Gallery Images (Optional)
                    </label>
                    <button
                      type="button"
                      onClick={() => append({ url: "" })}
                      className="flex items-center gap-1 text-xs font-semibold text-amber-400 hover:text-amber-300 cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" /> Add Image
                    </button>
                  </div>

                  {fields.length === 0 ? (
                    <p className="text-xs text-slate-500 italic">
                      No gallery images added.
                    </p>
                  ) : (
                    <div className="space-y-2.5">
                      {fields.map((item, idx) => (
                        <div key={item.id} className="flex items-center gap-2">
                          <Controller
                            name={`images.${idx}.url`}
                            control={control}
                            render={({ field }) => (
                              <Input
                                {...field}
                                size="large"
                                placeholder={`Image URL #${idx + 1}...`}
                              />
                            )}
                          />
                          <label className="flex h-10 shrink-0 items-center justify-center rounded-xl border border-slate-700 bg-slate-800 px-3 text-xs font-semibold text-slate-300 hover:bg-slate-700 cursor-pointer">
                            {uploadingGalleryIdx === idx ? (
                              <Loader2 className="h-4 w-4 animate-spin text-amber-400" />
                            ) : (
                              <Upload className="h-4 w-4 text-amber-400" />
                            )}
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              disabled={uploadingGalleryIdx === idx}
                              onChange={(
                                e: React.ChangeEvent<HTMLInputElement>
                              ) => {
                                const file = e.target.files?.[0];
                                if (file) {
                                  handleFileUpload(
                                    file,
                                    (url) => setValue(`images.${idx}.url`, url),
                                    (loading) =>
                                      setUploadingGalleryIdx(
                                        loading ? idx : null
                                      )
                                  );
                                }
                                e.target.value = "";
                              }}
                            />
                          </label>
                          <button
                            type="button"
                            onClick={() => remove(idx)}
                            className="rounded-lg p-2 text-slate-500 hover:bg-rose-500/10 hover:text-rose-400 transition-colors cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Markdown Details Editor */}
                <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-4">
                  <div className="flex items-center justify-between mb-3 border-b border-slate-800 pb-2">
                    <label className="text-xs font-semibold text-slate-300">
                      Details (Markdown) *
                    </label>
                    <div className="flex items-center rounded-lg bg-slate-900 p-0.5 border border-slate-800">
                      <button
                        type="button"
                        onClick={() => setEditorTab("write")}
                        className={`flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                          editorTab === "write"
                            ? "bg-amber-500 text-slate-950"
                            : "text-slate-400 hover:text-white"
                        }`}
                      >
                        <Edit3 className="h-3 w-3" />
                        Write
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditorTab("preview")}
                        className={`flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                          editorTab === "preview"
                            ? "bg-amber-500 text-slate-950"
                            : "text-slate-400 hover:text-white"
                        }`}
                      >
                        <Eye className="h-3 w-3" />
                        Live Preview
                      </button>
                    </div>
                  </div>

                  {editorTab === "write" ? (
                    <Controller
                      name="details"
                      control={control}
                      rules={{ required: "Details are required" }}
                      render={({ field, fieldState }) => (
                        <div>
                          <TextArea
                            {...field}
                            rows={6}
                            placeholder="## Overview&#10;&#10;Describe the achievement, criteria, and impact..."
                            className="font-mono text-xs"
                            status={fieldState.error ? "error" : ""}
                          />
                          {fieldState.error && (
                            <span className="text-[11px] text-rose-400 mt-1 block">
                              {fieldState.error.message}
                            </span>
                          )}
                        </div>
                      )}
                    />
                  ) : (
                    <div className="min-h-[140px] rounded-xl border border-slate-800 bg-slate-900/60 p-4 text-xs text-slate-300 leading-relaxed space-y-2">
                      {detailsValue ? (
                        detailsValue.split("\n").map((line, idx) => {
                          if (line.startsWith("## ")) {
                            return (
                              <h2
                                key={idx}
                                className="text-base font-bold text-white mt-2"
                              >
                                {line.replace("## ", "")}
                              </h2>
                            );
                          }
                          if (line.startsWith("### ")) {
                            return (
                              <h3
                                key={idx}
                                className="text-sm font-bold text-amber-400 mt-2"
                              >
                                {line.replace("### ", "")}
                              </h3>
                            );
                          }
                          if (line.startsWith("- ")) {
                            return (
                              <li
                                key={idx}
                                className="ml-4 list-disc text-slate-300"
                              >
                                {line.replace("- ", "")}
                              </li>
                            );
                          }
                          return <p key={idx}>{line}</p>;
                        })
                      ) : (
                        <p className="text-slate-500 italic">
                          No details written yet.
                        </p>
                      )}
                    </div>
                  )}
                </div>

                {/* Bottom Drawer Form Actions */}
                <div className="flex items-center justify-end gap-3 border-t border-slate-800 pt-4">
                  <button
                    type="button"
                    onClick={onClose}
                    disabled={isSaving}
                    className="rounded-xl border border-slate-800 bg-slate-800/60 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 px-5 py-2 text-xs font-bold text-slate-950 shadow-lg shadow-amber-500/20 hover:from-amber-300 hover:to-orange-400 transition-all cursor-pointer disabled:opacity-50"
                  >
                    {isSaving ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Check className="h-4 w-4" />
                    )}
                    <span>
                      {isSaving
                        ? "Saving..."
                        : achievementToEdit
                        ? "Save Changes"
                        : "Publish Achievement"}
                    </span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </ConfigProvider>
  );
}
