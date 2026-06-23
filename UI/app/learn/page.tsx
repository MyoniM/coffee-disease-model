import Link from "next/link"

import { buttonVariants } from "@/components/ui/button"

const pathSteps = [
  {
    number: "01",
    title: "Leaf photos are collected",
    body: "The system starts with pictures of coffee leaves. Each picture is placed in a folder named after what it shows, such as Healthy, Leaf rust, Cerscospora, or Phoma. Those folder names become the answers the model learns from.",
  },
  {
    number: "02",
    title: "Images are made consistent",
    body: "Every photo is resized to the same square shape, converted into numbers, and gently adjusted into a common range. This gives the model a fair comparison between images from different phones, lighting, and sizes.",
  },
  {
    number: "03",
    title: "The model learns patterns",
    body: "A small neural network looks for visual clues in the leaf, such as spots, color changes, edges, and rust-like marks. During training it keeps adjusting itself until its guesses better match the known folder labels.",
  },
  {
    number: "04",
    title: "The result is checked",
    body: "After training, the model is tested with separate images it did not practice on. This shows whether it learned useful disease patterns instead of simply memorizing the training pictures.",
  },
  {
    number: "05",
    title: "The model is served to users",
    body: "The trained model is saved into one file. The backend loads that file, accepts an uploaded leaf photo, runs the same preparation steps, and sends the prediction back to the web page.",
  },
]

const classNames = [
  {
    name: "Healthy",
    detail:
      "Leaves that do not show a strong disease pattern. The system still gives a confidence score because it is comparing this option against the disease classes.",
  },
  {
    name: "Cerscospora",
    detail:
      "A fungal leaf spot class. The model learns visual signs such as circular spots, pale centers, and damaged areas.",
  },
  {
    name: "Leaf rust",
    detail:
      "A disease class associated with orange or rusty marks. The model learns to separate this look from other spots and healthy leaves.",
  },
  {
    name: "Phoma",
    detail:
      "A disease class with darker damaged areas, often near leaf edges. The model treats it as a separate visual pattern from rust and Cerscospora.",
  },
]

const preprocessingFeatures = [
  {
    name: "Resize to 128 x 128",
    explanation:
      "All images are made the same size so the model always receives a predictable input. Think of it like using the same form for every answer sheet.",
  },
  {
    name: "Random horizontal flip",
    explanation:
      "During training, some leaves are flipped left to right. This teaches the model that a disease is still the same disease even if the leaf faces the other direction.",
  },
  {
    name: "Random rotation",
    explanation:
      "Training images can be rotated. This helps because farmers may take photos from many angles.",
  },
  {
    name: "Random autocontrast",
    explanation:
      "Training images can have their contrast adjusted. This helps the model handle brighter and darker photos.",
  },
  {
    name: "ToTensor",
    explanation:
      "A photo is turned into a grid of numbers. Computers cannot understand an image as a human sees it, so each pixel becomes numeric information.",
  },
  {
    name: "Normalize",
    explanation:
      "Pixel numbers are shifted into a balanced range. This makes training more stable and keeps very bright or very dark values from dominating.",
  },
]

const modelLayers = [
  {
    name: "Input image",
    detail:
      "The model receives a color image with three channels: red, green, and blue. The prepared size is 128 x 128 pixels, so the input contains 49,152 pixel numbers.",
  },
  {
    name: "First convolution layer",
    detail:
      "This layer creates 32 feature maps. It scans small 3 x 3 areas and learns simple visual clues, such as edges, spots, and color changes.",
  },
  {
    name: "ELU activation",
    detail:
      "This adds flexibility. Without it, the model would be much less able to learn complicated visual differences.",
  },
  {
    name: "Max pooling layers",
    detail:
      "Two pooling layers shrink the image information from 128 x 128 to 64 x 64, then to 32 x 32. This keeps strong signals while reducing extra work.",
  },
  {
    name: "Second convolution layer",
    detail:
      "This layer creates 64 deeper feature maps. It combines earlier clues into stronger disease patterns, such as rust-like texture or spot groups.",
  },
  {
    name: "Linear classifier",
    detail:
      "After flattening, 65,536 learned feature values are connected to 4 output neurons: one for each class. The highest score becomes the main prediction.",
  },
]

const cnnArchitecture = [
  {
    step: "Input",
    shape: "3 x 128 x 128",
    count: "49,152 values",
    explanation:
      "This is the prepared color photo. The three channels are red, green, and blue.",
  },
  {
    step: "Conv2d",
    shape: "32 x 128 x 128",
    count: "32 filters, 896 learned settings",
    explanation:
      "The first learned layer searches for basic signs like borders, small spots, and color changes.",
  },
  {
    step: "ELU",
    shape: "32 x 128 x 128",
    count: "No learned settings",
    explanation:
      "This keeps useful signals flexible before the model passes them forward.",
  },
  {
    step: "MaxPool2d",
    shape: "32 x 64 x 64",
    count: "131,072 values",
    explanation:
      "The image information is reduced by half in width and height while keeping the strongest signals.",
  },
  {
    step: "Conv2d",
    shape: "64 x 64 x 64",
    count: "64 filters, 18,496 learned settings",
    explanation:
      "The second learned layer builds more meaningful disease clues from the first layer's simple clues.",
  },
  {
    step: "ELU",
    shape: "64 x 64 x 64",
    count: "No learned settings",
    explanation:
      "This adds another flexible decision point so the model can learn more than straight-line rules.",
  },
  {
    step: "MaxPool2d",
    shape: "64 x 32 x 32",
    count: "65,536 values",
    explanation:
      "The feature maps are reduced again, leaving a smaller but richer summary of the leaf.",
  },
  {
    step: "Flatten",
    shape: "65,536",
    count: "65,536 values",
    explanation:
      "The image-like feature maps are unfolded into one long list for the final classifier.",
  },
  {
    step: "Linear",
    shape: "4",
    count: "4 output neurons, 262,148 learned settings",
    explanation:
      "Each output neuron represents one class: Cerscospora, Healthy, Leaf rust, or Phoma.",
  },
]

const cnnDesignChoices = [
  {
    question: "How many layers are used?",
    answer:
      "There are 8 processing steps: two convolution layers, two ELU activation layers, two max-pooling layers, one flatten step, and one final linear classifier. If we count only layers that learn settings, there are 3 learnable layers: 2 convolution layers and 1 linear layer.",
  },
  {
    question: "Why two convolution layers?",
    answer:
      "The first convolution layer learns simple visual clues. The second layer combines those clues into stronger disease patterns. This is a practical size for this project: deeper than a single-layer model, but still small enough to train and explain clearly.",
  },
  {
    question: "How many neurons are there?",
    answer:
      "CNNs mostly use feature maps rather than traditional single neurons. The largest learned summary before the final decision has 65,536 feature values. The final classifier has 4 output neurons, one for each disease class.",
  },
  {
    question: "How many learned settings does the CNN have?",
    answer:
      "The model has about 281,540 trainable settings in total. The first convolution has 896, the second convolution has 18,496, and the final classifier has 262,148.",
  },
  {
    question: "Why use ELU?",
    answer:
      "ELU helps the model learn curved, real-world patterns instead of only simple straight relationships. It also allows small negative signals, which can make learning smoother than cutting all negative values to zero. For leaf disease images, that helps preserve subtle visual differences in color and texture.",
  },
  {
    question: "Why not make the CNN much bigger?",
    answer:
      "A larger model could learn more complex patterns, but it would also need more data, more training time, and more care to avoid memorizing the training photos. This project uses a compact CNN because it is easier to train, serve, and explain.",
  },
]

const trainingFeatures = [
  {
    name: "CrossEntropyLoss",
    explanation:
      "This is the training scorekeeper. It measures how far the model's guess is from the correct class and gives a penalty when the guess is wrong.",
  },
  {
    name: "Adam optimizer",
    explanation:
      "This is the adjustment method. It changes the model's internal settings little by little so future predictions improve.",
  },
  {
    name: "Epochs and batches",
    explanation:
      "The model does not learn from every photo at once. It studies small groups of images called batches, and one full pass through the training set is called an epoch.",
  },
  {
    name: "Softmax probabilities",
    explanation:
      "Raw model scores are converted into percentages. These percentages become the confidence values shown in the web page.",
  },
]

const metrics = [
  {
    name: "Accuracy",
    value: "87.08%",
    explanation:
      "Out of all test images, this is the share the model classified correctly.",
  },
  {
    name: "Macro precision",
    value: "88.40%",
    explanation:
      "When the model predicts a class, this measures how often that prediction is correct, averaged fairly across all classes.",
  },
  {
    name: "Macro recall",
    value: "87.08%",
    explanation:
      "Out of the real examples for each class, this measures how many the model found, averaged fairly across all classes.",
  },
]

const libraries = [
  {
    group: "Training notebook",
    items: [
      {
        name: "PyTorch",
        text: "The main machine learning library. It builds the neural network, stores the learnable settings, runs training, saves the model file, and loads it again later.",
      },
      {
        name: "torch.nn",
        text: "The PyTorch part that provides model building blocks like convolution, pooling, activation, flattening, and linear decision layers.",
      },
      {
        name: "torch.optim",
        text: "The PyTorch part that updates the model during training. This project uses Adam, a common optimizer for neural networks.",
      },
      {
        name: "torchvision.transforms",
        text: "The image preparation toolkit. It resizes images, applies training variety, turns photos into numeric tensors, and normalizes pixel values.",
      },
      {
        name: "ImageFolder",
        text: "A dataset helper that reads one folder per class. If an image is inside the Leaf rust folder, that folder name becomes the correct answer.",
      },
      {
        name: "DataLoader",
        text: "The batching helper. It feeds the model small groups of images instead of loading the full dataset at once.",
      },
      {
        name: "torchmetrics",
        text: "The measurement library used to calculate accuracy, precision, recall, and recall per disease class.",
      },
      {
        name: "Matplotlib",
        text: "The charting library used in the notebook to view sample images and training or evaluation charts.",
      },
    ],
  },
  {
    group: "Prediction backend",
    items: [
      {
        name: "FastAPI",
        text: "The Python web service. It receives an uploaded image, runs the model, and returns the prediction as data the UI can read.",
      },
      {
        name: "UploadFile, File, HTTPException",
        text: "FastAPI helpers for handling image uploads and returning clear errors when something is missing or invalid.",
      },
      {
        name: "CORSMiddleware",
        text: "A browser permission helper that allows the Next.js app to call the Python backend during development.",
      },
      {
        name: "Pillow",
        text: "The image opening library. It reads the uploaded file and converts it into a normal RGB image before preprocessing.",
      },
      {
        name: "NumPy",
        text: "A numeric array library used to build the Grad-CAM heatmap image before it is sent back to the browser.",
      },
      {
        name: "Path, BytesIO, base64",
        text: "Small Python helpers. Path finds the saved model file, BytesIO handles image bytes in memory, and base64 packages the heatmap as a browser-ready image string.",
      },
    ],
  },
  {
    group: "Web interface",
    items: [
      {
        name: "Next.js App Router",
        text: "The web app framework. It creates routes like /, /presentation, /api/predict, and this /learn page.",
      },
      {
        name: "React",
        text: "The interface library. It manages the upload form, preview image, loading state, prediction results, and error messages.",
      },
      {
        name: "Tailwind CSS and shadcn styles",
        text: "The styling system used for layout, spacing, colors, buttons, cards, and responsive behavior.",
      },
      {
        name: "Recharts",
        text: "The chart library used on the diagnosis page to show confidence scores for all classes in a radar chart.",
      },
      {
        name: "Next route handler",
        text: "The /api/predict route in the UI acts as a bridge. The browser calls Next.js, and Next.js forwards the image to FastAPI.",
      },
    ],
  },
]

function SectionHeader({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string
  title: string
  description: string
}) {
  return (
    <div className="max-w-3xl">
      <p className="text-xs font-semibold tracking-[0.28em] text-primary uppercase">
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

function InfoCard({ title, body }: { title: string; body: string }) {
  return (
    <article className="rounded-lg border bg-card p-5 shadow-sm">
      <h3 className="text-lg font-semibold">{title}</h3>
      <p className="mt-3 text-sm leading-6 text-muted-foreground">{body}</p>
    </article>
  )
}

export default function LearnPage() {
  return (
    <main className="min-h-svh bg-[radial-gradient(circle_at_top_left,oklch(0.93_0.055_142),transparent_30%),linear-gradient(135deg,var(--background),var(--muted))] text-foreground">
      <section className="px-4 py-8 sm:px-8 lg:py-12">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
          <div className="rounded-full border bg-background/70 px-3 py-1 text-xs font-medium text-muted-foreground shadow-sm backdrop-blur">
            Learn the model
          </div>
          <div className="flex flex-wrap justify-end gap-2">
            <Link
              href="/"
              className={buttonVariants({ variant: "outline", size: "lg" })}
            >
              Diagnosis UI
            </Link>
            <Link
              href="/presentation"
              className={buttonVariants({ variant: "outline", size: "lg" })}
            >
              Presentation
            </Link>
          </div>
        </div>

        <div className="mx-auto grid max-w-7xl gap-10 py-16 lg:grid-cols-[1fr_0.82fr] lg:items-center">
          <div>
            <p className="text-sm font-semibold tracking-[0.34em] text-primary uppercase">
              Coffee disease classifier
            </p>
            <h1 className="mt-5 max-w-4xl text-5xl font-semibold tracking-tight sm:text-7xl">
              How the coffee leaf model works, in plain language.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-muted-foreground">
              This page follows the project from top to bottom: the leaf images,
              the preparation steps, the neural network, the training process,
              the evaluation numbers, the saved model, the backend, and the web
              interface that farmers can use.
            </p>
          </div>

          <div className="rounded-lg border bg-card p-6 shadow-xl">
            <p className="text-xs font-semibold tracking-[0.28em] text-primary uppercase">
              End result
            </p>
            <div className="mt-5 grid gap-3">
              {[
                "Upload a leaf photo",
                "Prepare the image",
                "Run the model",
                "Show disease confidence",
                "Explain the focus area",
              ].map((item, index) => (
                <div
                  key={item}
                  className="flex items-center gap-4 rounded-lg border bg-muted/35 p-4"
                >
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-primary text-sm font-semibold text-primary-foreground">
                    {(index + 1).toString().padStart(2, "0")}
                  </span>
                  <span className="font-medium">{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="border-y bg-background/55 px-4 py-14 sm:px-8">
        <div className="mx-auto max-w-7xl">
          <SectionHeader
            eyebrow="Flow"
            title="The whole path from photo to answer"
            description="The project is a supervised image classifier. That means it learns from example leaf photos that already have correct labels, then uses that learning to classify a new photo."
          />
          <div className="mt-10 grid gap-4 lg:grid-cols-5">
            {pathSteps.map((step) => (
              <article
                key={step.number}
                className="rounded-lg border bg-card p-5 shadow-sm"
              >
                <div className="flex size-10 items-center justify-center rounded-md bg-primary/10 text-sm font-bold text-primary">
                  {step.number}
                </div>
                <h3 className="mt-5 text-xl font-semibold">{step.title}</h3>
                <p className="mt-3 text-sm leading-6 text-muted-foreground">
                  {step.body}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="px-4 py-14 sm:px-8">
        <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[0.74fr_1fr]">
          <SectionHeader
            eyebrow="Dataset"
            title="The model learns from labeled folders"
            description="The dataset is arranged as train and test folders. Inside each one, every class has its own folder. This simple structure is important because the folder name becomes the correct answer for each image."
          />
          <div className="grid gap-4 sm:grid-cols-2">
            {classNames.map((item) => (
              <InfoCard key={item.name} title={item.name} body={item.detail} />
            ))}
          </div>
        </div>
      </section>

      <section className="border-y bg-background/55 px-4 py-14 sm:px-8">
        <div className="mx-auto max-w-7xl">
          <SectionHeader
            eyebrow="Preparation"
            title="Before learning, every image is cleaned into the same format"
            description="The model cannot work with random image sizes and raw photo files. The preprocessing steps turn each photo into a consistent numeric input."
          />
          <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {preprocessingFeatures.map((item) => (
              <InfoCard
                key={item.name}
                title={item.name}
                body={item.explanation}
              />
            ))}
          </div>
          <div className="mt-6 rounded-lg border border-amber-200 bg-amber-50 p-5 text-sm leading-6 text-amber-950">
            Training uses random changes like flips and rotations to teach
            flexibility. Testing and real prediction do not use random changes,
            because the same image should always produce the same prepared
            input.
          </div>
        </div>
      </section>

      <section className="px-4 py-14 sm:px-8">
        <div className="mx-auto max-w-7xl">
          <SectionHeader
            eyebrow="Neural network"
            title="The CNN turns visual clues into four disease scores"
            description="CNN means convolutional neural network. It is a model type designed for images. It checks small visual areas first, combines those clues into stronger patterns, and finally chooses between the four classes."
          />
          <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {modelLayers.map((layer) => (
              <InfoCard
                key={layer.name}
                title={layer.name}
                body={layer.detail}
              />
            ))}
          </div>

          <div className="mt-10 rounded-lg border bg-card p-5 shadow-sm sm:p-6">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-semibold tracking-[0.24em] text-primary uppercase">
                  CNN detail
                </p>
                <h3 className="mt-2 text-2xl font-semibold">
                  Exact layer-by-layer shape
                </h3>
              </div>
              <p className="max-w-xl text-sm leading-6 text-muted-foreground">
                The model is compact: it has 3 learnable layers and about
                281,540 trainable settings.
              </p>
            </div>

            <div className="mt-6 overflow-hidden rounded-lg border">
              <div className="grid grid-cols-[0.8fr_1fr_1.15fr] bg-muted px-4 py-3 text-xs font-semibold text-muted-foreground sm:grid-cols-[0.8fr_1fr_1.15fr_2fr]">
                <span>Step</span>
                <span>Output shape</span>
                <span>Count</span>
                <span className="hidden sm:block">Plain meaning</span>
              </div>
              {cnnArchitecture.map((item) => (
                <div
                  key={`${item.step}-${item.shape}`}
                  className="grid grid-cols-[0.8fr_1fr_1.15fr] gap-3 border-t px-4 py-4 text-sm sm:grid-cols-[0.8fr_1fr_1.15fr_2fr]"
                >
                  <span className="font-semibold">{item.step}</span>
                  <span className="font-mono text-xs text-muted-foreground">
                    {item.shape}
                  </span>
                  <span className="text-muted-foreground">{item.count}</span>
                  <span className="col-span-3 leading-6 text-muted-foreground sm:col-span-1">
                    {item.explanation}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {cnnDesignChoices.map((item) => (
              <InfoCard
                key={item.question}
                title={item.question}
                body={item.answer}
              />
            ))}
          </div>
        </div>
      </section>

      <section className="border-y bg-background/55 px-4 py-14 sm:px-8">
        <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[0.78fr_1fr]">
          <SectionHeader
            eyebrow="Training"
            title="Learning means making many small corrections"
            description="At first, the model's guesses are not reliable. Training repeatedly compares guesses with correct labels, measures the mistake, and adjusts the model so the next round is better."
          />
          <div className="grid gap-4 sm:grid-cols-2">
            {trainingFeatures.map((feature) => (
              <InfoCard
                key={feature.name}
                title={feature.name}
                body={feature.explanation}
              />
            ))}
          </div>
        </div>
      </section>

      <section className="px-4 py-14 sm:px-8">
        <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
          <SectionHeader
            eyebrow="Evaluation"
            title="The test set shows how dependable the model is"
            description="The project reports more than one score because disease diagnosis needs more detail than simple right-or-wrong counting."
          />
          <div className="grid gap-4 md:grid-cols-3">
            {metrics.map((metric) => (
              <article
                key={metric.name}
                className="rounded-lg border bg-card p-5 shadow-sm"
              >
                <p className="text-sm font-medium text-muted-foreground">
                  {metric.name}
                </p>
                <p className="mt-2 text-4xl font-semibold">{metric.value}</p>
                <p className="mt-4 text-sm leading-6 text-muted-foreground">
                  {metric.explanation}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y bg-background/55 px-4 py-14 sm:px-8">
        <div className="mx-auto max-w-7xl">
          <SectionHeader
            eyebrow="Explainability"
            title="Grad-CAM shows where the model looked"
            description="A prediction alone can feel like a black box. Grad-CAM creates a heatmap that highlights the image regions that had the strongest influence on the selected class."
          />
          <div className="mt-10 grid gap-5 lg:grid-cols-3">
            <InfoCard
              title="Activations"
              body="These are the visual signals created inside the CNN when it sees the leaf. They show what the model noticed before making a decision."
            />
            <InfoCard
              title="Gradients"
              body="These show which internal signals mattered most for the predicted class. They help identify the important parts of the model's reasoning."
            />
            <InfoCard
              title="Heatmap"
              body="The important signals are turned into colors. Warmer areas mean stronger influence, so the user can see whether the model focused on leaf symptoms."
            />
          </div>
        </div>
      </section>

      <section className="px-4 py-14 sm:px-8">
        <div className="mx-auto max-w-7xl">
          <SectionHeader
            eyebrow="Libraries"
            title="Every major module and library used in the system"
            description="These tools work together. Some train the model, some serve it, and some make the result visible in the browser."
          />
          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            {libraries.map((group) => (
              <article
                key={group.group}
                className="rounded-lg border bg-card p-5 shadow-sm"
              >
                <h3 className="text-xl font-semibold">{group.group}</h3>
                <div className="mt-5 space-y-4">
                  {group.items.map((item) => (
                    <div
                      key={item.name}
                      className="border-t pt-4 first:border-t-0 first:pt-0"
                    >
                      <p className="font-semibold">{item.name}</p>
                      <p className="mt-1 text-sm leading-6 text-muted-foreground">
                        {item.text}
                      </p>
                    </div>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="px-4 pb-16 sm:px-8">
        <div className="mx-auto max-w-7xl rounded-lg border bg-zinc-950 p-8 text-zinc-50 shadow-xl sm:p-10">
          <p className="text-xs font-semibold tracking-[0.28em] text-emerald-300 uppercase">
            Final summary
          </p>
          <h2 className="mt-3 max-w-3xl text-3xl font-semibold tracking-tight sm:text-5xl">
            The model is a trained pattern recognizer, not a plant doctor.
          </h2>
          <p className="mt-5 max-w-4xl text-sm leading-7 text-zinc-300">
            It compares a new coffee leaf image with patterns learned from
            labeled examples, then returns the most likely class and confidence
            scores. The guidance cards and Grad-CAM heatmap make the result more
            useful, but field conditions, image quality, and local expert advice
            still matter.
          </p>
        </div>
      </section>
    </main>
  )
}
