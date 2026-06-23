"use client"

import Link from "next/link"
import { type ChangeEvent, type DragEvent, useMemo, useState } from "react"
import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
} from "recharts"

import { Button, buttonVariants } from "@/components/ui/button"

const diseaseGuidance = {
  Cerscospora: {
    tone: "border-amber-200 bg-amber-50 text-amber-950",
    explanation:
      "Brown circular spots with pale centers often indicate Cerscospora leaf spot, a fungal disease that spreads faster in humid conditions.",
    action:
      "Remove heavily infected leaves, improve airflow around plants, avoid overhead watering, and consider a recommended copper-based fungicide if symptoms spread.",
  },
  Healthy: {
    tone: "border-emerald-200 bg-emerald-50 text-emerald-950",
    explanation:
      "The leaf appears healthy with no strong visual disease pattern detected.",
    action:
      "Keep monitoring the plant, maintain balanced nutrition, and avoid wet leaves overnight.",
  },
  "Leaf rust": {
    tone: "border-orange-200 bg-orange-50 text-orange-950",
    explanation:
      "Orange or rusty patches can indicate coffee leaf rust, a fungal disease that weakens the plant and reduces yield.",
    action:
      "Prune infected material, improve spacing, collect fallen leaves, and use locally recommended rust-control treatment.",
  },
  Phoma: {
    tone: "border-sky-200 bg-sky-50 text-sky-950",
    explanation:
      "Dark necrotic lesions near leaf edges may suggest Phoma, usually favored by cool, wet conditions.",
    action:
      "Remove infected leaves, reduce leaf wetness, improve drainage, and monitor nearby plants for new spots.",
  },
} as const

type DiseaseName = keyof typeof diseaseGuidance
type Prediction = {
  label: string
  confidence: number
}

type PredictionResponse = {
  prediction: Prediction
  top3: Prediction[]
  classes?: Prediction[]
  gradCam?: {
    heatmap?: string
    class: string
  }
}

function formatPercent(value: number) {
  return `${Math.round(value * 100)}%`
}

function isDiseaseName(label: string): label is DiseaseName {
  return label in diseaseGuidance
}

export default function Page() {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [fileName, setFileName] = useState<string | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [classScores, setClassScores] = useState<Prediction[]>([])
  const [heatmapUrl, setHeatmapUrl] = useState<string | null>(null)

  const result = classScores.length
    ? classScores.reduce((best, current) =>
        current.confidence > best.confidence ? current : best
      )
    : null
  const guidance =
    result && isDiseaseName(result.label) ? diseaseGuidance[result.label] : null
  const radarData = classScores.map((score) => ({
    disease: score.label,
    confidence: Math.round(score.confidence * 100),
  }))

  const imageLabel = useMemo(() => {
    if (fileName) return fileName
    return "Upload a coffee leaf image to preview it here"
  }, [fileName])

  async function requestPrediction(file: File) {
    const formData = new FormData()
    formData.append("file", file)

    const response = await fetch("/api/predict", {
      method: "POST",
      body: formData,
    })
    const data = (await response.json()) as
      | PredictionResponse
      | { detail?: string }

    if (!response.ok) {
      throw new Error(
        "detail" in data && data.detail ? data.detail : "Prediction failed."
      )
    }

    const predictionData = data as PredictionResponse
    setClassScores(predictionData.classes ?? predictionData.top3)
    setHeatmapUrl(predictionData.gradCam?.heatmap ?? null)
  }

  async function handleFile(file?: File) {
    if (!file) return
    if (!file.type.startsWith("image/")) {
      setError("Please upload an image file.")
      return
    }

    if (previewUrl) URL.revokeObjectURL(previewUrl)
    setFileName(file.name)
    setPreviewUrl(URL.createObjectURL(file))
    setClassScores([])
    setHeatmapUrl(null)
    setError(null)
    setIsLoading(true)

    try {
      await requestPrediction(file)
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "Could not analyze this image."
      )
    } finally {
      setIsLoading(false)
    }
  }

  function handleInputChange(event: ChangeEvent<HTMLInputElement>) {
    void handleFile(event.target.files?.[0])
  }

  function handleDrop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault()
    setIsDragging(false)
    void handleFile(event.dataTransfer.files?.[0])
  }

  return (
    <main className="min-h-svh bg-[radial-gradient(circle_at_top_left,oklch(0.92_0.06_142),transparent_34%),linear-gradient(135deg,var(--background),var(--muted))] px-4 py-8 text-foreground sm:px-8">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8">
        <section className="grid gap-4 lg:grid-cols-[1.05fr_0.95fr] lg:items-end">
          <div className="space-y-4">
            <div className="inline-flex rounded-full border bg-background/70 px-3 py-1 text-xs font-medium text-muted-foreground shadow-sm backdrop-blur">
              Coffee leaf disease detection
            </div>
            <div className="space-y-3">
              <h1 className="max-w-3xl text-4xl font-semibold tracking-tight sm:text-6xl">
                Diagnose a coffee leaf from one image.
              </h1>
              <p className="max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">
                Upload a leaf photo to see the predicted disease, confidence,
                top alternatives, and practical next steps for the farmer.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 lg:justify-end">
            <Link
              href="/learn"
              className={buttonVariants({ variant: "outline", size: "lg" })}
            >
              Learn the model
            </Link>
            <Link
              href="/presentation"
              className={buttonVariants({ variant: "outline", size: "lg" })}
            >
              Presentation
            </Link>
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
          <label
            onDragOver={(event) => {
              event.preventDefault()
              setIsDragging(true)
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={[
              "group relative flex h-[320px] cursor-pointer flex-col overflow-hidden rounded-3xl border-2 border-dashed bg-card/80 p-4 shadow-sm transition",
              isDragging
                ? "border-primary bg-primary/10"
                : "border-border hover:border-primary/60",
            ].join(" ")}
          >
            <input
              className="sr-only"
              type="file"
              accept="image/*"
              onChange={handleInputChange}
            />

            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-medium">Leaf image</p>
                <p className="text-xs text-muted-foreground">{imageLabel}</p>
              </div>
              <Button type="button" variant="outline" size="lg">
                Choose image
              </Button>
            </div>

            <div className="mt-4 flex min-h-0 flex-1 items-center justify-center rounded-2xl border bg-muted/40">
              {previewUrl ? (
                <div className="relative h-full w-full">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={previewUrl}
                    alt="Uploaded coffee leaf preview"
                    className="h-full w-full object-contain p-3"
                  />
                  {isLoading ? (
                    <div className="absolute inset-0 flex items-center justify-center rounded-2xl bg-background/70 backdrop-blur-sm">
                      <div className="rounded-full border bg-card px-4 py-2 text-sm font-medium shadow-sm">
                        Analyzing leaf...
                      </div>
                    </div>
                  ) : null}
                </div>
              ) : (
                <div className="flex max-w-xs flex-col items-center gap-4 text-center">
                  <div className="flex size-16 items-center justify-center rounded-2xl bg-primary/10 text-3xl">
                    +
                  </div>
                  <div>
                    <p className="font-medium">Drop your leaf image here</p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      JPG, PNG, or WEBP works best with a clear leaf on a simple
                      background.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </label>

          <div className="space-y-6">
            {error ? (
              <div className="rounded-3xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
                {error}
              </div>
            ) : null}

            <div
              className={[
                "rounded-3xl border p-6 shadow-sm",
                guidance?.tone ?? "bg-card",
              ].join(" ")}
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-medium opacity-75">Result</p>
                  <h2 className="mt-1 text-4xl font-semibold">
                    {isLoading
                      ? "Analyzing..."
                      : result
                        ? result.label
                        : "Waiting for image"}
                  </h2>
                </div>
                <div className="rounded-2xl bg-white/60 px-4 py-3 text-right shadow-sm">
                  <p className="text-xs font-medium opacity-70">Confidence</p>
                  <p className="text-3xl font-semibold">
                    {result ? formatPercent(result.confidence) : "—"}
                  </p>
                </div>
              </div>
              <p className="mt-5 text-sm leading-6">
                {guidance?.explanation ??
                  "Upload a coffee leaf image to run the classifier."}
              </p>
            </div>

            <div className="rounded-3xl border bg-card p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">
                  Class confidence radar
                </h3>
                <span className="text-xs text-muted-foreground">
                  {result ? "Live model output" : "No prediction yet"}
                </span>
              </div>
              <div className="mt-5">
                {radarData.length > 0 ? (
                  <div className="space-y-5">
                    <div className="h-72">
                      <ResponsiveContainer width="100%" height="100%">
                        <RadarChart data={radarData} outerRadius="72%">
                          <PolarGrid gridType="polygon" />
                          <PolarRadiusAxis
                            angle={90}
                            domain={[0, 100]}
                            tick={false}
                          />
                          <PolarAngleAxis
                            dataKey="disease"
                            tick={{
                              fill: "var(--muted-foreground)",
                              fontSize: 12,
                            }}
                          />
                          <Radar
                            dataKey="confidence"
                            name="Confidence"
                            stroke="#10b981"
                            fill="#10b981"
                            fillOpacity={0.32}
                          />
                        </RadarChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      {classScores.map((score) => (
                        <div key={score.label} className="space-y-1.5">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-medium">{score.label}</span>
                            <span className="text-muted-foreground">
                              {formatPercent(score.confidence)}
                            </span>
                          </div>
                          <div className="h-2 overflow-hidden rounded-full bg-muted">
                            <div
                              className="h-full rounded-full bg-emerald-500"
                              style={{ width: formatPercent(score.confidence) }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="rounded-2xl border border-dashed p-6 text-sm text-muted-foreground">
                    Results will appear here after analysis.
                  </div>
                )}
              </div>
            </div>

            <div className="rounded-3xl border bg-card p-6 shadow-sm">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h3 className="text-lg font-semibold">Grad-CAM focus map</h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Warmer colors show the leaf regions that influenced the
                    prediction most.
                  </p>
                </div>
                <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                  Heatmap
                </span>
              </div>

              <div className="mt-5">
                {heatmapUrl ? (
                  <div className="overflow-hidden rounded-2xl border bg-muted/40">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={heatmapUrl}
                      alt="Pure Grad-CAM heatmap"
                      className="h-80 w-full object-contain p-3"
                    />
                  </div>
                ) : (
                  <div className="flex h-80 items-center justify-center rounded-2xl border border-dashed p-6 text-center text-sm text-muted-foreground">
                    The Grad-CAM heatmap will appear after the model analyzes an
                    uploaded leaf.
                  </div>
                )}
              </div>
            </div>

            <div className="rounded-3xl border bg-card p-6 shadow-sm">
              <p className="text-sm font-medium text-muted-foreground">
                Suggested farmer action
              </p>
              <p className="mt-2 text-lg leading-7">
                {guidance?.action ??
                  "Once a prediction is available, this card will show practical field guidance."}
              </p>
            </div>
          </div>
        </section>
      </div>
    </main>
  )
}
