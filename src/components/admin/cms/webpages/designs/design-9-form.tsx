"use client";

import { useState } from "react";
import { Plus, Sparkles, Trash2 } from "lucide-react";

import {
  Button,
  ImageAssetField,
  Input,
  Label,
  RichHtmlField,
  SectionCard,
  SeoKeywordsField,
} from "@/components/admin/cms/webpages/webpage-form-fields";
import {
  createEmptyDesign9Card,
  createEmptyDesign9PrincipleItem,
  createEmptyDesign9PrinciplePoint,
  createEmptyDesign9ValueCard,
  emptyImage,
} from "@/components/admin/cms/webpages/webpage-form-state";
import { showError, showSuccess } from "@/lib/toast";
import { ApiError } from "@/services/api/errors";
import { uploadWebpageImage } from "@/services/api/webpages";
import type {
  WebpageEditFormValues,
  WebpageImageAsset,
} from "@/types/admin/webpages";

export function Design9Form({
  webpageId,
  values,
  setValues,
}: {
  webpageId: string;
  values: WebpageEditFormValues;
  setValues: React.Dispatch<React.SetStateAction<WebpageEditFormValues>>;
}) {
  const [uploadingCardImages, setUploadingCardImages] = useState(false);

  const patch = <K extends keyof WebpageEditFormValues>(
    key: K,
    value: WebpageEditFormValues[K],
  ) => setValues((prev) => ({ ...prev, [key]: value }));

  const uploadInline = async (file: File) => {
    const uploaded = await uploadWebpageImage(file, webpageId);
    return uploaded.url;
  };

  const textField = (
    label: string,
    key: keyof WebpageEditFormValues,
    placeholder?: string,
  ) => (
    <div className="space-y-2">
      <Label>{label}</Label>
      <Input
        value={String(values[key] || "")}
        placeholder={placeholder}
        onChange={(e) => patch(key, e.target.value as never)}
      />
    </div>
  );

  const richField = (label: string, key: keyof WebpageEditFormValues) => (
    <RichHtmlField
      label={label}
      value={String(values[key] || "")}
      onChange={(html) => patch(key, html as never)}
      onUploadImage={uploadInline}
    />
  );

  const updateListItem = <T,>(
    key: keyof WebpageEditFormValues,
    list: T[],
    index: number,
    partial: Partial<T>,
  ) => {
    const next = [...list];
    next[index] = { ...next[index], ...partial };
    patch(key, next as never);
  };

  const renderRepeater = <T,>(
    title: string,
    key: keyof WebpageEditFormValues,
    list: T[],
    createEmpty: () => T,
    addLabel: string,
    renderItem: (item: T, index: number) => React.ReactNode,
  ) => (
    <div className="space-y-3">
      <Label>{title}</Label>
      {list.map((item, index) => (
        <div
          key={index}
          className="space-y-3 rounded-xl border border-border bg-muted/10 p-4"
        >
          <div className="flex items-center justify-between border-b border-border/60 pb-2">
            <span className="text-xs font-bold tracking-widest text-muted-foreground uppercase">
              Item #{index + 1}
            </span>
            {list.length > 1 && (
              <Button
                type="button"
                size="icon"
                variant="outline"
                className="border-rose-200 text-rose-600"
                onClick={() =>
                  patch(
                    key,
                    list.filter((_, i) => i !== index) as never,
                  )
                }
              >
                <Trash2 className="size-3.5" />
              </Button>
            )}
          </div>
          {renderItem(item, index)}
        </div>
      ))}
      <Button
        type="button"
        size="sm"
        onClick={() => patch(key, [...list, createEmpty()] as never)}
      >
        <Plus className="mr-1 size-3.5" /> {addLabel}
      </Button>
    </div>
  );

  const handleCardImages = async (
    cardIndex: number,
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const files = Array.from(event.target.files || []);
    if (files.length === 0) return;
    setUploadingCardImages(true);
    try {
      const uploaded: WebpageImageAsset[] = [];
      for (const file of files) {
        const result = await uploadWebpageImage(file, webpageId);
        uploaded.push({ url: result.url, key: result.key });
      }
      const next = [...values.design9Cards];
      next[cardIndex] = {
        ...next[cardIndex],
        images: [...(next[cardIndex].images || []), ...uploaded],
      };
      patch("design9Cards", next);
      showSuccess("Images uploaded");
    } catch (error) {
      showError(
        error instanceof ApiError ? error.message : "Image upload failed",
      );
    } finally {
      setUploadingCardImages(false);
      event.target.value = "";
    }
  };

  return (
    <SectionCard
      title="Design 9 · Our Philosophy layout"
      icon={<Sparkles className="size-4" />}
    >
      <SeoKeywordsField
        titleLine={values.titleLine}
        keywords={values.keywords}
        onTitleLineChange={(v) => patch("titleLine", v)}
        onKeywordsChange={(v) => patch("keywords", v)}
      />

      {/* SECTION 1: HERO */}
      <div className="space-y-4">
        <h3 className="text-base font-semibold">1. Hero section</h3>
        {textField(
          "Mini heading",
          "design9MiniHeading",
          "THE PRINCIPLES BEHIND OUR CARE",
        )}
        {textField(
          "Main heading",
          "design9MainHeading",
          "Built on Trust, Compassion & Clinical Excellence",
        )}
        {richField("Description", "design9Description")}
        <ImageAssetField
          webpageId={webpageId}
          inputId="d9-hero"
          label="Full-width background image (laptop)"
          value={values.bannerImage || emptyImage()}
          onChange={(v) => patch("bannerImage", v)}
        />
        <ImageAssetField
          webpageId={webpageId}
          inputId="d9-hero-mobile"
          label="Full-width background image (mobile)"
          value={values.bannerImageMobile || emptyImage()}
          onChange={(v) => patch("bannerImageMobile", v)}
        />
      </div>

      {/* SECTION 2: HEALTHCARE PHILOSOPHY */}
      <div className="space-y-4 border-t pt-6">
        <h3 className="text-base font-semibold">
          2. Healthcare philosophy section
        </h3>
        {textField(
          "Badge label",
          "design9PhilosophyBadge",
          "OUR HEALTHCARE PHILOSOPHY",
        )}
        {textField(
          "Heading",
          "design9PhilosophyHeading",
          "Medicine Rooted in Empathy, Clarity & Rational Science",
        )}
        {richField("Description", "design9PhilosophyDescription")}
        <ImageAssetField
          webpageId={webpageId}
          inputId="d9-philosophy-img"
          label="Editorial image"
          value={values.design9PhilosophyImage || emptyImage()}
          onChange={(v) => patch("design9PhilosophyImage", v)}
        />
        {renderRepeater(
          "Supporting principles",
          "design9PhilosophyPrinciples",
          values.design9PhilosophyPrinciples,
          createEmptyDesign9PrinciplePoint,
          "Add principle point",
          (item, index) => (
            <div className="space-y-2">
              <Label>Point text</Label>
              <Input
                value={item.label}
                placeholder="Evidence-Based Medical Decisions."
                onChange={(e) =>
                  updateListItem(
                    "design9PhilosophyPrinciples",
                    values.design9PhilosophyPrinciples,
                    index,
                    { label: e.target.value },
                  )
                }
              />
            </div>
          ),
        )}
      </div>

      {/* SECTION 3: PURPOSE, VISION & MISSION */}
      <div className="space-y-4 border-t pt-6">
        <h3 className="text-base font-semibold">
          3. Vision &amp; Mission section
        </h3>
        {textField(
          "Section mini heading",
          "design9PurposeMiniHeading",
          "OUR PURPOSE AND DIRECTION",
        )}
        {textField(
          "Section main heading",
          "design9PurposeMainHeading",
          "Guided by Purpose. Committed to Better Healthcare.",
        )}

        <div className="space-y-4 rounded-xl border border-border bg-muted/10 p-4">
          <h4 className="text-sm font-semibold">Vision card</h4>
          {textField("Vision heading", "design9VisionHeading", "Our Vision")}
          {richField("Vision description", "design9VisionDescription")}
          <ImageAssetField
            webpageId={webpageId}
            inputId="d9-vision-img"
            label="Vision card image"
            value={values.design9VisionImage || emptyImage()}
            onChange={(v) => patch("design9VisionImage", v)}
          />
        </div>

        <div className="space-y-4 rounded-xl border border-border bg-muted/10 p-4">
          <h4 className="text-sm font-semibold">Mission card</h4>
          {textField("Mission heading", "design9MissionHeading", "Our Mission")}
          {richField("Mission description", "design9MissionDescription")}
          {textField(
            "Mission footer label",
            "design9MissionFooterLabel",
            "Four Core Outpatient Specialities",
          )}
          {textField(
            "Mission footer badge",
            "design9MissionFooterBadge",
            "Preventive & Ethical Care",
          )}
        </div>
      </div>

      {/* SECTION 4: CORE VALUES */}
      <div className="space-y-4 border-t pt-6">
        <h3 className="text-base font-semibold">4. Core values section</h3>
        {textField(
          "Mini heading",
          "design9ValuesMiniHeading",
          "WHAT GUIDES OUR CARE",
        )}
        {textField(
          "Main heading",
          "design9ValuesMainHeading",
          "The Values Behind Every Patient Interaction.",
        )}
        {textField("Subtitle", "design9ValuesDescription")}
        {renderRepeater(
          "Core value cards",
          "design9ValueCards",
          values.design9ValueCards,
          createEmptyDesign9ValueCard,
          "Add value card",
          (item, index) => (
            <>
              <div className="space-y-2">
                <Label>Title</Label>
                <Input
                  value={item.title}
                  placeholder="COMPASSION"
                  onChange={(e) =>
                    updateListItem(
                      "design9ValueCards",
                      values.design9ValueCards,
                      index,
                      { title: e.target.value },
                    )
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <Input
                  value={item.description}
                  placeholder="Treating every patient with empathy, kindness and respect."
                  onChange={(e) =>
                    updateListItem(
                      "design9ValueCards",
                      values.design9ValueCards,
                      index,
                      { description: e.target.value },
                    )
                  }
                />
              </div>
            </>
          ),
        )}
      </div>

      {/* SECTION 5: CLINICAL PRINCIPLES TIMELINE */}
      <div className="space-y-4 border-t pt-6">
        <h3 className="text-base font-semibold">
          5. Clinical principles timeline
        </h3>
        {textField(
          "Mini heading",
          "design9PrinciplesMiniHeading",
          "OUR CLINICAL APPROACH",
        )}
        {textField(
          "Main heading",
          "design9PrinciplesMainHeading",
          "The Principles Guiding Every Clinical Decision.",
        )}
        {textField("Subtitle", "design9PrinciplesDescription")}
        {renderRepeater(
          "Clinical principle items",
          "design9PrincipleItems",
          values.design9PrincipleItems,
          createEmptyDesign9PrincipleItem,
          "Add principle item",
          (item, index) => (
            <>
              <div className="space-y-2">
                <Label>Title</Label>
                <Input
                  value={item.title}
                  placeholder="Diagnostic Precision First"
                  onChange={(e) =>
                    updateListItem(
                      "design9PrincipleItems",
                      values.design9PrincipleItems,
                      index,
                      { title: e.target.value },
                    )
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <Input
                  value={item.description}
                  onChange={(e) =>
                    updateListItem(
                      "design9PrincipleItems",
                      values.design9PrincipleItems,
                      index,
                      { description: e.target.value },
                    )
                  }
                />
              </div>
            </>
          ),
        )}
      </div>

      {/* SECTION 6: CLOSING CTA */}
      <div className="space-y-4 border-t pt-6">
        <h3 className="text-base font-semibold">
          6. Closing call-to-action section
        </h3>
        {textField(
          "Heading",
          "design9CtaHeading",
          "Your Health Deserves Thoughtful Care.",
        )}
        {textField("Description", "design9CtaDescription")}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {textField(
            "Primary button label",
            "design9CtaPrimaryLabel",
            "Book an Appointment",
          )}
          {textField(
            "Primary button link",
            "design9CtaPrimaryHref",
            "/doctors",
          )}
          {textField(
            "Secondary button label",
            "design9CtaSecondaryLabel",
            "Explore Our Services",
          )}
          {textField(
            "Secondary button link",
            "design9CtaSecondaryHref",
            "/services",
          )}
        </div>
        <ImageAssetField
          webpageId={webpageId}
          inputId="d9-cta-img"
          label="CTA image"
          value={values.design9CtaImage || emptyImage()}
          onChange={(v) => patch("design9CtaImage", v)}
        />
      </div>
    </SectionCard>
  );
}
