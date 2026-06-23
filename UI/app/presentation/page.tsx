import Link from "next/link"

import { buttonVariants } from "@/components/ui/button"

const workflowSteps = [
  {
    number: "01",
    title: "Collect Images",
    summary:
      "Coffee leaf photos are organized into class folders for supervised learning.",
    detail:
      "PyTorch ImageFolder reads the folder name as the label, so the dataset structure becomes the source of truth for class names.",
  },
  {
    number: "02",
    title: "Preprocess",
    summary:
      "Every image is resized to 128 x 128, converted to a tensor, and normalized.",
    detail:
      "Training uses random augmentation. Testing uses deterministic transforms so the same image always produces the same input.",
  },
  {
    number: "03",
    title: "Train CNN",
    summary:
      "A convolutional neural network learns visual patterns for each disease class.",
    detail:
      "Convolution layers extract image features, pooling reduces spatial size, and a linear classifier converts features into class scores.",
  },
  {
    number: "04",
    title: "Evaluate",
    summary:
      "The test folder measures how well the model performs on unseen images.",
    detail:
      "Accuracy gives overall correctness. Precision and recall explain mistakes per class and are better for disease diagnosis.",
  },
  {
    number: "05",
    title: "Explain",
    summary: "Grad-CAM creates a heatmap showing where the CNN focused.",
    detail:
      "This helps demonstrate whether the model looked at disease marks on the leaf instead of irrelevant background details.",
  },
]

const classes = ["Cerscospora", "Healthy", "Leaf rust", "Phoma"]

const metrics = [
  { label: "Test Accuracy", value: "87.08%", color: "bg-emerald-500" },
  { label: "Macro Precision", value: "88.40%", color: "bg-orange-500" },
  { label: "Macro Recall", value: "87.08%", color: "bg-sky-500" },
]

const recalls = [
  { label: "Healthy", value: 97.33 },
  { label: "Cerscospora", value: 94.67 },
  { label: "Leaf rust", value: 79.0 },
  { label: "Phoma", value: 77.33 },
]

const codeSnippets = [
  {
    title: "Dataset From Folders",
    note: "Each folder becomes one class. The label mapping is created automatically.",
    code: `dataset_train = ImageFolder(
    root="dataset/train",
    transform=train_transforms,
)

dataloader_train = DataLoader(
    dataset_train,
    batch_size=32,
    shuffle=True,
)

print(dataset_train.classes)`,
  },
  {
    title: "Training Transforms",
    note: "Augmentation creates realistic variations so the model generalizes better.",
    code: `train_transforms = transforms.Compose([
    transforms.Resize((128, 128)),
    transforms.RandomHorizontalFlip(),
    transforms.RandomRotation(45),
    transforms.RandomAutocontrast(),
    transforms.ToTensor(),
    transforms.Normalize(
        mean=[0.5, 0.5, 0.5],
        std=[0.5, 0.5, 0.5],
    ),
])`,
  },
  {
    title: "Test Transforms",
    note: "No random augmentation during evaluation. Test images must stay fixed.",
    code: `test_transforms = transforms.Compose([
    transforms.Resize((128, 128)),
    transforms.ToTensor(),
    transforms.Normalize(
        mean=[0.5, 0.5, 0.5],
        std=[0.5, 0.5, 0.5],
    ),
])

dataset_test = ImageFolder(
    root="dataset/test",
    transform=test_transforms,
)`,
  },
  {
    title: "Model Save File",
    note: "The trained weights and class names are saved for the UI backend.",
    code: `torch.save({
    "model_state_dict": net.state_dict(),
    "classes": dataset_train.classes,
}, "coffee_disease_model.pth")`,
  },
]

function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string
  title: string
  description: string
}) {
  return (
    <div className="mx-auto max-w-3xl text-center">
      <p className="text-xs font-semibold tracking-[0.3em] text-primary uppercase">
        {eyebrow}
      </p>
      <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-5xl">
        {title}
      </h2>
      <p className="mt-4 text-base leading-7 text-muted-foreground">
        {description}
      </p>
    </div>
  )
}

function CodePanel({
  title,
  note,
  code,
}: {
  title: string
  note: string
  code: string
}) {
  return (
    <article className="overflow-hidden rounded-3xl border bg-card shadow-sm">
      <div className="border-b bg-muted/40 px-5 py-4">
        <h3 className="font-semibold">{title}</h3>
        <p className="mt-1 text-sm text-muted-foreground">{note}</p>
      </div>
      <pre className="overflow-x-auto bg-zinc-950 p-5 text-sm leading-6 text-zinc-100">
        <code>{code}</code>
      </pre>
    </article>
  )
}

export default function PresentationPage() {
  return (
    <main className="min-h-svh bg-[radial-gradient(circle_at_top_left,oklch(0.9_0.08_142),transparent_30%),linear-gradient(135deg,var(--background),var(--muted))] text-foreground">
      <section className="px-4 py-8 sm:px-8 lg:py-12">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
          <div className="rounded-full border bg-background/70 px-3 py-1 text-xs font-medium text-muted-foreground shadow-sm backdrop-blur">
            Final year project presentation
          </div>
          <div className="flex gap-2">
            <Link
              href="/learn"
              className={buttonVariants({ variant: "outline", size: "lg" })}
            >
              Learn page
            </Link>
            <Link
              href="/"
              className={buttonVariants({ variant: "outline", size: "lg" })}
            >
              Open diagnosis UI
            </Link>
          </div>
        </div>

        <div className="mx-auto grid max-w-7xl gap-10 py-16 lg:grid-cols-[1fr_0.85fr] lg:items-center">
          <div>
            <p className="text-sm font-semibold tracking-[0.35em] text-primary uppercase">
              Coffee disease classifier
            </p>
            <h1 className="mt-5 max-w-4xl text-5xl font-semibold tracking-tight sm:text-7xl">
              From notebook experiment to explainable diagnosis system.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-muted-foreground">
              This page explains the complete machine learning pipeline used to
              train, evaluate, save, and present the coffee leaf disease model.
              It is designed for a project defense: clear steps, visible logic,
              code snippets, metrics, and model explainability.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              {classes.map((className) => (
                <span
                  key={className}
                  className="rounded-full border bg-card px-4 py-2 text-sm font-medium shadow-sm"
                >
                  {className}
                </span>
              ))}
            </div>
          </div>

          <div className="rounded-[2rem] border bg-card/85 p-5 shadow-xl backdrop-blur">
            <div className="rounded-[1.5rem] bg-zinc-950 p-5 text-zinc-50">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div>
                  <p className="text-xs tracking-[0.25em] text-emerald-300 uppercase">
                    Model output
                  </p>
                  <h2 className="mt-2 text-3xl font-semibold">Leaf rust</h2>
                </div>
                <div className="rounded-2xl bg-white px-4 py-3 text-right text-zinc-950">
                  <p className="text-xs font-medium text-zinc-500">
                    Confidence
                  </p>
                  <p className="text-3xl font-semibold">91%</p>
                </div>
              </div>
              <div className="mt-5 grid gap-3">
                {[
                  ["Leaf rust", "91%", "w-[91%]"],
                  ["Healthy", "9%", "w-[9%]"],
                  ["Cerscospora", "0%", "w-[2%]"],
                  ["Phoma", "0%", "w-[2%]"],
                ].map(([label, value, width]) => (
                  <div key={label}>
                    <div className="mb-1 flex justify-between text-xs text-zinc-300">
                      <span>{label}</span>
                      <span>{value}</span>
                    </div>
                    <div className="h-2 rounded-full bg-white/10">
                      <div
                        className={`h-full rounded-full bg-emerald-400 ${width}`}
                      />
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-6 rounded-2xl border border-emerald-300/30 bg-emerald-300/10 p-4">
                <p className="text-sm font-medium text-emerald-200">
                  Explainability layer
                </p>
                <div className="mt-3 grid h-40 grid-cols-8 gap-1 overflow-hidden rounded-xl">
                  {Array.from({ length: 64 }).map((_, index) => (
                    <div
                      key={index}
                      className={
                        index % 11 === 0 || index % 17 === 0
                          ? "bg-red-400"
                          : index % 5 === 0
                            ? "bg-yellow-300"
                            : index % 3 === 0
                              ? "bg-cyan-400"
                              : "bg-blue-700"
                      }
                    />
                  ))}
                </div>
                <p className="mt-3 text-xs leading-5 text-zinc-300">
                  Grad-CAM highlights the image regions that influenced the
                  prediction most.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="px-4 py-14 sm:px-8">
        <div className="mx-auto max-w-7xl">
          <SectionHeading
            eyebrow="Workflow"
            title="The complete model pipeline"
            description="The project follows a clean supervised-learning workflow: organize images, transform inputs, train the CNN, evaluate on a separate test set, then serve the saved model in the UI."
          />
          <div className="mt-10 grid gap-4 lg:grid-cols-5">
            {workflowSteps.map((step) => (
              <article
                key={step.number}
                className="rounded-3xl border bg-card p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >
                <div className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-sm font-bold text-primary">
                  {step.number}
                </div>
                <h3 className="mt-5 text-xl font-semibold">{step.title}</h3>
                <p className="mt-3 text-sm leading-6 text-muted-foreground">
                  {step.summary}
                </p>
                <p className="mt-4 border-t pt-4 text-xs leading-5 text-muted-foreground">
                  {step.detail}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="px-4 py-14 sm:px-8">
        <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[0.8fr_1fr] lg:items-start">
          <div className="sticky top-8 rounded-3xl border bg-card p-6 shadow-sm">
            <p className="text-xs font-semibold tracking-[0.3em] text-primary uppercase">
              Dataset structure
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight">
              Folders become labels.
            </h2>
            <p className="mt-4 text-sm leading-7 text-muted-foreground">
              `ImageFolder` expects one folder per class. Every image inside a
              folder receives that folder name as its target label. This makes
              the folder structure part of the machine learning pipeline.
            </p>
            <div className="mt-6 rounded-2xl bg-muted p-4 font-mono text-sm leading-7">
              <p>dataset/</p>
              <p className="pl-4">train/</p>
              {classes.map((className) => (
                <p key={`train-${className}`} className="pl-8">
                  {className}/
                </p>
              ))}
              <p className="pl-4">test/</p>
              {classes.map((className) => (
                <p key={`test-${className}`} className="pl-8">
                  {className}/
                </p>
              ))}
            </div>
          </div>
          <div className="grid gap-5">
            {codeSnippets.map((snippet) => (
              <CodePanel key={snippet.title} {...snippet} />
            ))}
          </div>
        </div>
      </section>

      <section className="px-4 py-14 sm:px-8">
        <div className="mx-auto max-w-7xl">
          <SectionHeading
            eyebrow="Architecture"
            title="What the CNN learns"
            description="The model is intentionally simple and explainable. Each layer has a clear job, from detecting local visual patterns to converting learned features into a disease prediction."
          />
          <div className="mt-10 grid gap-5 lg:grid-cols-4">
            {[
              ["Input", "3 x 128 x 128", "RGB image resized to a fixed shape."],
              [
                "Conv + ELU",
                "32 feature maps",
                "Detects low-level patterns such as edges, spots, and color changes.",
              ],
              [
                "Conv + ELU",
                "64 feature maps",
                "Builds stronger disease-specific visual features.",
              ],
              [
                "Linear Head",
                "4 class scores",
                "Produces one score for each coffee leaf class.",
              ],
            ].map(([title, value, description]) => (
              <article
                key={title}
                className="rounded-3xl border bg-card p-6 shadow-sm"
              >
                <p className="text-sm font-medium text-muted-foreground">
                  {title}
                </p>
                <h3 className="mt-2 text-2xl font-semibold">{value}</h3>
                <p className="mt-4 text-sm leading-6 text-muted-foreground">
                  {description}
                </p>
              </article>
            ))}
          </div>
          <div className="mt-6 rounded-3xl border bg-card p-6 shadow-sm">
            <pre className="overflow-x-auto rounded-2xl bg-zinc-950 p-5 text-sm leading-6 text-zinc-100">
              <code>{`class Net(nn.Module):
    def __init__(self, num_classes):
        super().__init__()
        self.feature_extractor = nn.Sequential(
            nn.Conv2d(3, 32, kernel_size=3, padding=1),
            nn.ELU(),
            nn.MaxPool2d(kernel_size=2),
            nn.Conv2d(32, 64, kernel_size=3, padding=1),
            nn.ELU(),
            nn.MaxPool2d(kernel_size=2),
            nn.Flatten(),
        )
        self.classifier = nn.Linear(64 * 32 * 32, num_classes)`}</code>
            </pre>
          </div>
        </div>
      </section>

      <section className="px-4 py-14 sm:px-8">
        <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <div>
            <p className="text-xs font-semibold tracking-[0.3em] text-primary uppercase">
              Evaluation
            </p>
            <h2 className="mt-3 text-4xl font-semibold tracking-tight">
              Accuracy alone is not enough.
            </h2>
            <p className="mt-4 text-base leading-7 text-muted-foreground">
              Disease diagnosis needs more than one number. Precision explains
              how reliable a disease prediction is. Recall explains how many
              true disease cases the model successfully finds.
            </p>
            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              {metrics.map((metric) => (
                <div
                  key={metric.label}
                  className="rounded-2xl border bg-card p-4 shadow-sm"
                >
                  <div className={`mb-4 h-2 rounded-full ${metric.color}`} />
                  <p className="text-sm text-muted-foreground">
                    {metric.label}
                  </p>
                  <p className="mt-1 text-3xl font-semibold">{metric.value}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-3xl border bg-card p-6 shadow-sm">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h3 className="text-xl font-semibold">Recall by class</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  Higher recall means fewer true examples of that class were
                  missed.
                </p>
              </div>
              <span className="rounded-full bg-muted px-3 py-1 text-xs font-medium">
                Test set
              </span>
            </div>
            <div className="mt-6 space-y-5">
              {recalls.map((item) => (
                <div key={item.label}>
                  <div className="mb-2 flex justify-between text-sm">
                    <span className="font-medium">{item.label}</span>
                    <span className="text-muted-foreground">
                      {item.value.toFixed(2)}%
                    </span>
                  </div>
                  <div className="h-3 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-orange-400 to-emerald-500"
                      style={{ width: `${item.value}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-6 rounded-2xl bg-orange-50 p-4 text-sm leading-6 text-orange-950">
              The weakest classes are Phoma and Leaf rust. This tells us where
              more images, better augmentation, or a stronger architecture would
              help most.
            </div>
          </div>
        </div>
      </section>

      <section className="px-4 py-14 sm:px-8">
        <div className="mx-auto max-w-7xl">
          <SectionHeading
            eyebrow="Explainable AI"
            title="Grad-CAM makes the prediction easier to trust"
            description="The UI should not only show the predicted class. It should also show what part of the leaf influenced the model. This is especially useful during a project defense."
          />
          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            <article className="rounded-3xl border bg-card p-5 shadow-sm">
              <div className="flex h-56 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-100 to-lime-200">
                <div className="h-40 w-24 rotate-6 rounded-[50%] bg-emerald-500 shadow-inner" />
              </div>
              <h3 className="mt-5 text-xl font-semibold">Original leaf</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                The image uploaded by the user is resized and normalized before
                entering the model.
              </p>
            </article>
            <article className="rounded-3xl border bg-card p-5 shadow-sm">
              <div className="grid h-56 grid-cols-10 gap-1 overflow-hidden rounded-2xl bg-blue-950 p-2">
                {Array.from({ length: 100 }).map((_, index) => (
                  <div
                    key={index}
                    className={
                      index % 23 === 0 || index % 31 === 0
                        ? "bg-red-500"
                        : index % 7 === 0
                          ? "bg-yellow-300"
                          : index % 4 === 0
                            ? "bg-cyan-400"
                            : "bg-blue-700"
                    }
                  />
                ))}
              </div>
              <h3 className="mt-5 text-xl font-semibold">Heatmap</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                Warmer regions contributed more strongly to the selected class
                score.
              </p>
            </article>
            <article className="rounded-3xl border bg-card p-5 shadow-sm">
              <div className="relative flex h-56 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-100 to-lime-200">
                <div className="h-40 w-24 rotate-6 rounded-[50%] bg-emerald-500 shadow-inner" />
                <div className="absolute top-1/2 left-1/2 h-20 w-20 -translate-x-2 -translate-y-3 rounded-full bg-red-500/55 blur-md" />
                <div className="absolute top-[56%] left-[47%] h-12 w-12 rounded-full bg-yellow-300/70 blur-sm" />
              </div>
              <h3 className="mt-5 text-xl font-semibold">Overlay</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                The best presentation view combines the heatmap with the
                original image.
              </p>
            </article>
          </div>
        </div>
      </section>

      <section className="px-4 py-14 sm:px-8">
        <div className="mx-auto max-w-7xl rounded-[2rem] border bg-zinc-950 p-8 text-zinc-50 shadow-xl sm:p-10">
          <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
            <div>
              <p className="text-xs font-semibold tracking-[0.3em] text-emerald-300 uppercase">
                Final system
              </p>
              <h2 className="mt-3 text-4xl font-semibold tracking-tight">
                Notebook results become a usable web application.
              </h2>
              <p className="mt-4 text-sm leading-7 text-zinc-300">
                The saved PyTorch model powers the diagnosis UI. The user
                uploads a leaf image, the backend applies the same
                preprocessing, the model predicts class probabilities, and the
                UI displays the result, confidence, explanation, and farmer
                guidance.
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-4">
              {["Upload image", "Preprocess", "Predict", "Explain result"].map(
                (item, index) => (
                  <div
                    key={item}
                    className="rounded-2xl border border-white/10 bg-white/5 p-4"
                  >
                    <p className="text-sm font-semibold text-emerald-300">
                      {(index + 1).toString().padStart(2, "0")}
                    </p>
                    <p className="mt-3 text-lg font-semibold">{item}</p>
                  </div>
                )
              )}
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}
