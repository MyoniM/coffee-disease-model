# Coffee Disease Classifier

An explainable coffee leaf disease detection project. The notebook trains and evaluates a PyTorch CNN, the FastAPI backend serves the saved model, and the Next.js UI lets users upload a leaf image, view predictions, confidence scores, farmer guidance, and a Grad-CAM heatmap.

## Features

- Classifies coffee leaves into `Cerscospora`, `Healthy`, `Leaf rust`, and `Phoma`.
- Uses deterministic test preprocessing for evaluation.
- Reports accuracy, macro precision, macro recall, and per-class recall.
- Saves the trained PyTorch model to `coffee_disease_model.pth`.
- Serves predictions through a FastAPI backend.
- Provides a polished Next.js diagnosis UI and a `/presentation` page for project defense.
- Adds a `/learn` teaching page that explains the model, libraries, and system flow in non-technical language.
- Includes Grad-CAM heatmaps to show which image regions influenced the prediction.

## Project Structure

```text
coffee-disease/
├── backend/
│   └── api.py                 # FastAPI prediction service
├── UI/
│   ├── app/page.tsx           # Main diagnosis UI
│   ├── app/learn/             # Non-technical teaching page
│   ├── app/presentation/      # Presentation/explanation page
│   └── app/api/predict/       # Next.js proxy to FastAPI backend
├── code.ipynb                 # Training, evaluation, charts, Grad-CAM notebook
├── coffee_disease_model.pth   # Saved model checkpoint
├── dataset/                   # Local train/test image dataset, gitignored
└── README.md
```

## Requirements

- Python 3.12+
- Node.js and npm
- A trained model file at `coffee_disease_model.pth`
- Dataset folders if you want to retrain or rerun evaluation:

```text
dataset/
├── train/
│   ├── Cerscospora/
│   ├── Healthy/
│   ├── Leaf rust/
│   └── Phoma/
└── test/
    ├── Cerscospora/
    ├── Healthy/
    ├── Leaf rust/
    └── Phoma/
```

## Python Setup

From the project root:

```bash
python -m venv .venv
./.venv/bin/python -m pip install --upgrade pip
./.venv/bin/python -m pip install torch torchvision torchmetrics fastapi uvicorn python-multipart pillow numpy matplotlib ipykernel
```

If the virtual environment already exists, activate/use it directly:

```bash
source .venv/bin/activate
```

## Train and Evaluate the Model

Open `code.ipynb` and run the cells in order.

The notebook does the following:

1. Loads images from `dataset/train` with `ImageFolder`.
2. Applies training transforms: resize, random augmentation, tensor conversion, and normalization.
3. Trains a CNN using `CrossEntropyLoss` and Adam.
4. Saves the model checkpoint to `coffee_disease_model.pth`.
5. Loads `dataset/test` with deterministic test transforms.
6. Evaluates accuracy, macro precision, macro recall, and per-class recall.
7. Displays evaluation charts and Grad-CAM explanations.

The save step creates the checkpoint used by the backend:

```python
torch.save({
    "model_state_dict": net.state_dict(),
    "classes": dataset_train.classes,
}, "coffee_disease_model.pth")
```

## Run the Backend

Start FastAPI from the project root:

```bash
./.venv/bin/python -m uvicorn backend.api:app --reload
```

The backend runs at:

```text
http://127.0.0.1:8000
```

Health check:

```text
http://127.0.0.1:8000/health
```

Prediction endpoint:

```text
POST http://127.0.0.1:8000/predict
```

## Run the UI

In a second terminal:

```bash
cd UI
npm install
npm run dev
```

Open:

```text
http://localhost:3000
```

Presentation page:

```text
http://localhost:3000/presentation
```

Teaching page:

```text
http://localhost:3000/learn
```

By default, the UI proxies predictions to:

```text
http://127.0.0.1:8000/predict
```

To use a different backend URL, set `PREDICTION_API_URL` before starting the UI:

```bash
PREDICTION_API_URL=http://127.0.0.1:8000/predict npm run dev
```

## Useful Commands

Backend:

```bash
./.venv/bin/python -m uvicorn backend.api:app --reload
```

UI development server:

```bash
cd UI
npm run dev
```

UI typecheck:

```bash
cd UI
npm run typecheck
```

UI build:

```bash
cd UI
npm run build
```

## Notes

- `dataset/`, `.venv/`, `UI/node_modules/`, and `UI/.next/` are ignored by Git.
- `coffee_disease_model.pth` is required for the backend to serve predictions.
- Test transforms must stay deterministic. Do not use random augmentation during evaluation or production prediction.
- Training and prediction must use the same resize and normalization settings.
