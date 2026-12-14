"use client";

import { useCallback, useEffect, useState } from "react";
import {
  ImagePlus,
  Loader2,
  PlaySquare,
  Plus,
  Save,
  Trash2,
  Upload,
  Video,
} from "lucide-react";

import { AdminAppShell } from "@/components/layout/admin-app-shell";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { showError, showSuccess } from "@/lib/toast";
import { getYouTubeEmbedUrl } from "@/lib/youtube";
import { ApiError } from "@/services/api/errors";
import {
  createGalleryItem,
  deleteGalleryItem,
  fetchGalleryItems,
  updateGalleryItem,
  uploadGalleryImage,
  uploadGalleryVideo,
} from "@/services/api/gallery";
import type {
  GalleryItemDto,
  GalleryItemPayload,
  GalleryVideoSource,
} from "@/types/admin/gallery";

const SUGGESTED_CATEGORIES = [
  "Clinic Interior",
  "Medical Facilities",
  "Our Team",
  "Clinic Activities",
] as const;

type ImageDraft = {
  localKey: string;
  id: string | null;
  mediaUrl: string;
  mediaPublicId: string;
  heading: string;
  category: string;
  active: boolean;
  isUploading: boolean;
  isSaving: boolean;
  isDeleting: boolean;
};

type VideoDraft = {
  id: string | null;
  videoSource: GalleryVideoSource;
  mediaUrl: string;
  mediaPublicId: string;
  heading: string;
  description: string;
  active: boolean;
  isUploading: boolean;
  isSaving: boolean;
  isDeleting: boolean;
};

function createEmptyImageDraft(): ImageDraft {
  return {
    localKey:
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `img-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    id: null,
    mediaUrl: "",
    mediaPublicId: "",
    heading: "",
    category: "",
    active: true,
    isUploading: false,
    isSaving: false,
    isDeleting: false,
  };
}

function dtoToImageDraft(item: GalleryItemDto): ImageDraft {
  return {
    localKey: item.id,
    id: item.id,
    mediaUrl: item.mediaUrl ?? "",
    mediaPublicId: item.mediaPublicId ?? "",
    heading: item.heading ?? "",
    category: item.category ?? "",
    active: item.active,
    isUploading: false,
    isSaving: false,
    isDeleting: false,
  };
}

function createEmptyVideoDraft(): VideoDraft {
  return {
    id: null,
    videoSource: "youtube",
    mediaUrl: "",
    mediaPublicId: "",
    heading: "",
    description: "",
    active: true,
    isUploading: false,
    isSaving: false,
    isDeleting: false,
  };
}

function dtoToVideoDraft(item: GalleryItemDto): VideoDraft {
  return {
    id: item.id,
    videoSource: item.videoSource ?? "upload",
    mediaUrl: item.mediaUrl ?? "",
    mediaPublicId: item.mediaPublicId ?? "",
    heading: item.heading ?? "",
    description: item.description ?? "",
    active: item.active,
    isUploading: false,
    isSaving: false,
    isDeleting: false,
  };
}

export function ClinicGalleryAdminPage() {
  const [imageDrafts, setImageDrafts] = useState<ImageDraft[]>([]);
  const [videoDraft, setVideoDraft] = useState<VideoDraft>(
    createEmptyVideoDraft,
  );
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const data = await fetchGalleryItems();
      const images = data
        .filter((item) => item.mediaType === "image")
        .map(dtoToImageDraft);
      const video = data.find((item) => item.mediaType === "video");

      setImageDrafts(images);
      setVideoDraft(video ? dtoToVideoDraft(video) : createEmptyVideoDraft());
    } catch (error) {
      const msg =
        error instanceof ApiError ? error.message : "Failed to load gallery";
      setLoadError(msg);
      showError(msg);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const updateDraft = (localKey: string, patch: Partial<ImageDraft>) => {
    setImageDrafts((prev) =>
      prev.map((d) => (d.localKey === localKey ? { ...d, ...patch } : d)),
    );
  };

  const handleAddImageSlot = () => {
    setImageDrafts((prev) => [...prev, createEmptyImageDraft()]);
  };

  const handleImageFileChange = async (
    localKey: string,
    file: File | undefined,
  ) => {
    if (!file) return;
    updateDraft(localKey, { isUploading: true });
    try {
      const uploaded = await uploadGalleryImage(file);
      updateDraft(localKey, {
        mediaUrl: uploaded.url,
        mediaPublicId: uploaded.publicId,
        isUploading: false,
      });
      showSuccess("Image uploaded");
    } catch (error) {
      updateDraft(localKey, { isUploading: false });
      showError(
        error instanceof ApiError ? error.message : "Image upload failed",
      );
    }
  };

  const handleSaveImage = async (draft: ImageDraft) => {
    updateDraft(draft.localKey, { isSaving: true });
    const payload: GalleryItemPayload = {
      mediaType: "image",
      mediaUrl: draft.mediaUrl.trim(),
      mediaPublicId: draft.mediaPublicId.trim(),
      category: draft.category.trim(),
      videoSource: "upload",
      clickUrl: "",
      heading: draft.heading.trim(),
      description: "",
      buttonLabel: "",
      buttonUrl: "",
      active: draft.active,
    };

    try {
      const saved = draft.id
        ? await updateGalleryItem(draft.id, payload)
        : await createGalleryItem(payload);
      updateDraft(draft.localKey, {
        ...dtoToImageDraft(saved),
        localKey: draft.localKey,
      });
      showSuccess(draft.id ? "Image updated" : "Image saved");
    } catch (error) {
      updateDraft(draft.localKey, { isSaving: false });
      showError(
        error instanceof ApiError ? error.message : "Failed to save image",
      );
    }
  };

  const handleDeleteImage = async (draft: ImageDraft) => {
    if (!draft.id) {
      setImageDrafts((prev) =>
        prev.filter((d) => d.localKey !== draft.localKey),
      );
      return;
    }

    updateDraft(draft.localKey, { isDeleting: true });
    try {
      await deleteGalleryItem(draft.id);
      setImageDrafts((prev) =>
        prev.filter((d) => d.localKey !== draft.localKey),
      );
      showSuccess("Image deleted");
    } catch (error) {
      updateDraft(draft.localKey, { isDeleting: false });
      showError(
        error instanceof ApiError ? error.message : "Failed to delete image",
      );
    }
  };

  const handleVideoFileChange = async (file: File | undefined) => {
    if (!file) return;
    setVideoDraft((prev) => ({ ...prev, isUploading: true }));
    try {
      const uploaded = await uploadGalleryVideo(file);
      setVideoDraft((prev) => ({
        ...prev,
        videoSource: "upload",
        mediaUrl: uploaded.url,
        mediaPublicId: uploaded.publicId,
        isUploading: false,
      }));
      showSuccess("Video uploaded");
    } catch (error) {
      setVideoDraft((prev) => ({ ...prev, isUploading: false }));
      showError(
        error instanceof ApiError ? error.message : "Video upload failed",
      );
    }
  };

  const handleSaveVideo = async () => {
    const url = videoDraft.mediaUrl.trim();
    if (!url) {
      showError(
        videoDraft.videoSource === "youtube"
          ? "Please enter a YouTube video URL"
          : "Please upload a video file",
      );
      return;
    }
    if (videoDraft.videoSource === "youtube" && !getYouTubeEmbedUrl(url)) {
      showError("Please enter a valid YouTube URL");
      return;
    }

    setVideoDraft((prev) => ({ ...prev, isSaving: true }));
    const payload: GalleryItemPayload = {
      mediaType: "video",
      mediaUrl: url,
      mediaPublicId:
        videoDraft.videoSource === "upload" ? videoDraft.mediaPublicId : "",
      category: "",
      videoSource: videoDraft.videoSource,
      clickUrl: "",
      heading: videoDraft.heading.trim(),
      description: videoDraft.description.trim(),
      buttonLabel: "",
      buttonUrl: "",
      active: videoDraft.active,
    };

    try {
      const saved = videoDraft.id
        ? await updateGalleryItem(videoDraft.id, payload)
        : await createGalleryItem(payload);
      setVideoDraft(dtoToVideoDraft(saved));
      showSuccess("Gallery video saved");
    } catch (error) {
      setVideoDraft((prev) => ({ ...prev, isSaving: false }));
      showError(
        error instanceof ApiError ? error.message : "Failed to save video",
      );
    }
  };

  const handleDeleteVideo = async () => {
    if (!videoDraft.id) {
      setVideoDraft(createEmptyVideoDraft());
      return;
    }
    setVideoDraft((prev) => ({ ...prev, isDeleting: true }));
    try {
      await deleteGalleryItem(videoDraft.id);
      setVideoDraft(createEmptyVideoDraft());
      showSuccess("Gallery video removed");
    } catch (error) {
      setVideoDraft((prev) => ({ ...prev, isDeleting: false }));
      showError(
        error instanceof ApiError ? error.message : "Failed to delete video",
      );
    }
  };

  const youtubeEmbedPreview =
    videoDraft.videoSource === "youtube"
      ? getYouTubeEmbedUrl(videoDraft.mediaUrl)
      : null;

  return (
    <AdminAppShell>
      <div className="mx-auto w-full max-w-[1290px] space-y-8">
        <div>
          <h1 className="font-display text-2xl font-bold text-primary">
            Clinic Gallery
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage categorized clinic photos and the walkthrough video shown on
            the landing page. Gallery images are optional by default.
          </p>
        </div>

        {loadError ? (
          <Alert variant="destructive">
            <AlertTitle>Could not load gallery</AlertTitle>
            <AlertDescription className="flex items-center justify-between gap-3">
              <span>{loadError}</span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => void load()}
              >
                Retry
              </Button>
            </AlertDescription>
          </Alert>
        ) : null}

        {isLoading ? (
          <div className="h-80 animate-pulse rounded-xl border border-border bg-muted/40" />
        ) : (
          <>
            {/* Section 1: Images */}
            <Card>
              <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-4">
                <div>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <ImagePlus className="h-5 w-5 text-primary" />
                    <span>1. Clinic Images</span>
                  </CardTitle>
                  <CardDescription>
                    Add as many images as needed, assign each a name and
                    category, and save.
                  </CardDescription>
                </div>
                <Button type="button" onClick={handleAddImageSlot}>
                  <Plus className="mr-1.5 h-4 w-4" />
                  Add Image
                </Button>
              </CardHeader>

              <CardContent className="space-y-6">
                {imageDrafts.length === 0 ? (
                  <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border bg-muted/20 p-10 text-center">
                    <ImagePlus className="h-8 w-8 text-muted-foreground" />
                    <p className="text-sm text-muted-foreground">
                      No clinic images added yet. Images are optional—click{" "}
                      <strong>Add Image</strong> whenever you want to add one.
                    </p>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleAddImageSlot}
                    >
                      <Plus className="mr-1.5 h-4 w-4" />
                      Add Image
                    </Button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                    {imageDrafts.map((draft, index) => (
                      <div
                        key={draft.localKey}
                        className="flex flex-col justify-between gap-4 rounded-xl border border-border bg-card p-5 shadow-xs"
                      >
                        <div className="space-y-4">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                              Image #{index + 1}
                              {draft.id ? "" : " (Unsaved)"}
                            </span>
                            <div className="flex items-center gap-2">
                              <Label
                                htmlFor={`active-${draft.localKey}`}
                                className="text-xs text-muted-foreground"
                              >
                                Active
                              </Label>
                              <Switch
                                id={`active-${draft.localKey}`}
                                checked={draft.active}
                                onCheckedChange={(checked) =>
                                  updateDraft(draft.localKey, {
                                    active: checked,
                                  })
                                }
                              />
                            </div>
                          </div>

                          {/* Upload + Preview */}
                          <div className="space-y-2">
                            <Label>Image File (Optional)</Label>
                            {draft.mediaUrl ? (
                              <div className="relative overflow-hidden rounded-lg border border-border bg-muted/30">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src={draft.mediaUrl}
                                  alt={draft.heading || `Gallery image ${index + 1}`}
                                  className="aspect-[16/9] w-full object-cover"
                                />
                              </div>
                            ) : (
                              <div className="flex aspect-[16/9] items-center justify-center rounded-lg border border-dashed border-border bg-muted/20 text-xs text-muted-foreground">
                                No image uploaded yet
                              </div>
                            )}
                            <div className="flex flex-wrap items-center gap-2">
                              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-border bg-background px-3 py-1.5 text-xs font-medium hover:bg-muted">
                                {draft.isUploading ? (
                                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                ) : (
                                  <Upload className="h-3.5 w-3.5" />
                                )}
                                <span>
                                  {draft.isUploading
                                    ? "Uploading..."
                                    : draft.mediaUrl
                                      ? "Replace Image"
                                      : "Upload Image"}
                                </span>
                                <input
                                  type="file"
                                  accept="image/*"
                                  className="hidden"
                                  disabled={draft.isUploading}
                                  onChange={(e) => {
                                    void handleImageFileChange(
                                      draft.localKey,
                                      e.target.files?.[0],
                                    );
                                    e.target.value = "";
                                  }}
                                />
                              </label>
                              {draft.mediaUrl ? (
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  onClick={() =>
                                    updateDraft(draft.localKey, {
                                      mediaUrl: "",
                                      mediaPublicId: "",
                                    })
                                  }
                                >
                                  Clear Image
                                </Button>
                              ) : null}
                            </div>
                          </div>

                          {/* Image Name */}
                          <div className="space-y-1.5">
                            <Label htmlFor={`name-${draft.localKey}`}>
                              Image Name
                            </Label>
                            <Input
                              id={`name-${draft.localKey}`}
                              value={draft.heading}
                              onChange={(e) =>
                                updateDraft(draft.localKey, {
                                  heading: e.target.value,
                                })
                              }
                              placeholder="e.g. Clinic Reception & Front Desk"
                            />
                          </div>

                          {/* Category */}
                          <div className="space-y-1.5">
                            <Label htmlFor={`cat-${draft.localKey}`}>
                              Category
                            </Label>
                            <Input
                              id={`cat-${draft.localKey}`}
                              value={draft.category}
                              onChange={(e) =>
                                updateDraft(draft.localKey, {
                                  category: e.target.value,
                                })
                              }
                              placeholder="e.g. Clinic Interior"
                            />
                            <div className="flex flex-wrap gap-1.5 pt-1">
                              {SUGGESTED_CATEGORIES.map((cat) => (
                                <button
                                  key={cat}
                                  type="button"
                                  onClick={() =>
                                    updateDraft(draft.localKey, {
                                      category: cat,
                                    })
                                  }
                                  className={`rounded border px-2 py-0.5 text-[11px] font-medium transition-colors ${
                                    draft.category === cat
                                      ? "border-primary bg-primary text-primary-foreground"
                                      : "border-border bg-muted/40 text-muted-foreground hover:bg-muted"
                                  }`}
                                >
                                  {cat}
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-2 border-t border-border pt-3">
                          <Button
                            type="button"
                            variant="destructive"
                            size="sm"
                            disabled={draft.isDeleting || draft.isSaving}
                            onClick={() => void handleDeleteImage(draft)}
                          >
                            {draft.isDeleting ? (
                              <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <Trash2 className="mr-1.5 h-3.5 w-3.5" />
                            )}
                            Delete
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            disabled={draft.isSaving || draft.isUploading}
                            onClick={() => void handleSaveImage(draft)}
                          >
                            {draft.isSaving ? (
                              <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <Save className="mr-1.5 h-3.5 w-3.5" />
                            )}
                            {draft.id ? "Update Image" : "Save Image"}
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Section 2: Video */}
            <Card>
              <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-4">
                <div>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Video className="h-5 w-5 text-primary" />
                    <span>2. Clinic Walkthrough Video</span>
                  </CardTitle>
                  <CardDescription>
                    Provide either a YouTube video link or upload a video file.
                  </CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  <Label
                    htmlFor="video-active"
                    className="text-xs text-muted-foreground"
                  >
                    Active
                  </Label>
                  <Switch
                    id="video-active"
                    checked={videoDraft.active}
                    onCheckedChange={(checked) =>
                      setVideoDraft((prev) => ({ ...prev, active: checked }))
                    }
                  />
                </div>
              </CardHeader>

              <CardContent className="space-y-5">
                {/* Video Source Toggle */}
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant={
                      videoDraft.videoSource === "youtube"
                        ? "default"
                        : "outline"
                    }
                    size="sm"
                    onClick={() =>
                      setVideoDraft((prev) => ({
                        ...prev,
                        videoSource: "youtube",
                        mediaUrl:
                          prev.videoSource === "youtube" ? prev.mediaUrl : "",
                        mediaPublicId: "",
                      }))
                    }
                  >
                    <PlaySquare className="mr-1.5 h-4 w-4" />
                    YouTube Video
                  </Button>
                  <Button
                    type="button"
                    variant={
                      videoDraft.videoSource === "upload"
                        ? "default"
                        : "outline"
                    }
                    size="sm"
                    onClick={() =>
                      setVideoDraft((prev) => ({
                        ...prev,
                        videoSource: "upload",
                        mediaUrl:
                          prev.videoSource === "upload" ? prev.mediaUrl : "",
                      }))
                    }
                  >
                    <Upload className="mr-1.5 h-4 w-4" />
                    Upload Video
                  </Button>
                </div>

                {videoDraft.videoSource === "youtube" ? (
                  <div className="space-y-3">
                    <div className="space-y-1.5">
                      <Label htmlFor="youtube-url">YouTube Video URL</Label>
                      <Input
                        id="youtube-url"
                        value={videoDraft.mediaUrl}
                        onChange={(e) =>
                          setVideoDraft((prev) => ({
                            ...prev,
                            mediaUrl: e.target.value,
                          }))
                        }
                        placeholder="https://www.youtube.com/watch?v=..."
                      />
                    </div>
                    {youtubeEmbedPreview ? (
                      <div className="aspect-video w-full max-w-2xl overflow-hidden rounded-xl border border-border bg-black">
                        <iframe
                          src={youtubeEmbedPreview}
                          title="YouTube preview"
                          className="h-full w-full"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                        />
                      </div>
                    ) : null}
                  </div>
                ) : (
                  <div className="space-y-3">
                    <Label>Upload Video File</Label>
                    <div className="flex flex-wrap items-center gap-3">
                      <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-border bg-background px-3 py-2 text-xs font-medium hover:bg-muted">
                        {videoDraft.isUploading ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Upload className="h-4 w-4" />
                        )}
                        <span>
                          {videoDraft.isUploading
                            ? "Uploading Video..."
                            : videoDraft.mediaUrl
                              ? "Replace Video"
                              : "Select Video File"}
                        </span>
                        <input
                          type="file"
                          accept="video/*"
                          className="hidden"
                          disabled={videoDraft.isUploading}
                          onChange={(e) => {
                            void handleVideoFileChange(e.target.files?.[0]);
                            e.target.value = "";
                          }}
                        />
                      </label>
                    </div>
                    {videoDraft.mediaUrl ? (
                      <video
                        src={videoDraft.mediaUrl}
                        controls
                        className="aspect-video w-full max-w-2xl rounded-xl border border-border bg-black"
                      />
                    ) : null}
                  </div>
                )}

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="video-title">Video Title (Optional)</Label>
                    <Input
                      id="video-title"
                      value={videoDraft.heading}
                      onChange={(e) =>
                        setVideoDraft((prev) => ({
                          ...prev,
                          heading: e.target.value,
                        }))
                      }
                      placeholder="Take a Look Inside Sharma Clinic."
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="video-desc">Description (Optional)</Label>
                    <Textarea
                      id="video-desc"
                      rows={2}
                      value={videoDraft.description}
                      onChange={(e) =>
                        setVideoDraft((prev) => ({
                          ...prev,
                          description: e.target.value,
                        }))
                      }
                      placeholder="Explore our clinic environment and facilities."
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 border-t border-border pt-4">
                  {videoDraft.id ? (
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      disabled={videoDraft.isDeleting || videoDraft.isSaving}
                      onClick={() => void handleDeleteVideo()}
                    >
                      {videoDraft.isDeleting ? (
                        <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Trash2 className="mr-1.5 h-3.5 w-3.5" />
                      )}
                      Remove Video
                    </Button>
                  ) : (
                    <div />
                  )}

                  <Button
                    type="button"
                    disabled={videoDraft.isSaving || videoDraft.isUploading}
                    onClick={() => void handleSaveVideo()}
                  >
                    {videoDraft.isSaving ? (
                      <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
                    ) : (
                      <Save className="mr-1.5 h-4 w-4" />
                    )}
                    Save Video
                  </Button>
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </AdminAppShell>
  );
}
