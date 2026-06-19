import base64
from io import BytesIO
from pathlib import Path

import numpy as np
import torch
import torch.nn as nn
import torch.nn.functional as F
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from PIL import Image
from torchvision import transforms


ROOT_DIR = Path(__file__).resolve().parents[1]
MODEL_PATH = ROOT_DIR / "coffee_disease_model.pth"
DEFAULT_CLASSES = ["Cerscospora", "Healthy", "Leaf rust", "Phoma"]


class Net(nn.Module):
    def __init__(self, num_classes: int):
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
        self.classifier = nn.Linear(64 * 32 * 32, num_classes)

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        x = self.feature_extractor(x)
        return self.classifier(x)


preprocess = transforms.Compose(
    [
        transforms.Resize((128, 128)),
        transforms.ToTensor(),
        transforms.Normalize(mean=[0.5, 0.5, 0.5], std=[0.5, 0.5, 0.5]),
    ]
)
app = FastAPI(title="Coffee Disease API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)

model: Net | None = None
classes = DEFAULT_CLASSES


def build_grad_cam(net: Net, tensor: torch.Tensor, class_index: int) -> torch.Tensor:
    activations: torch.Tensor | None = None
    gradients: torch.Tensor | None = None

    def save_activations(
        module: nn.Module, inputs: tuple[torch.Tensor, ...], output: torch.Tensor
    ) -> None:
        nonlocal activations
        activations = output

    def save_gradients(
        module: nn.Module,
        grad_input: tuple[torch.Tensor, ...],
        grad_output: tuple[torch.Tensor, ...],
    ) -> None:
        nonlocal gradients
        gradients = grad_output[0]

    target_layer = net.feature_extractor[3]
    forward_hook = target_layer.register_forward_hook(save_activations)
    backward_hook = target_layer.register_full_backward_hook(save_gradients)

    try:
        net.zero_grad(set_to_none=True)
        logits = net(tensor)
        logits[:, class_index].sum().backward()

        if activations is None or gradients is None:
            raise RuntimeError("Grad-CAM hooks did not capture model tensors.")

        weights = gradients.mean(dim=(2, 3), keepdim=True)
        cam = (weights * activations).sum(dim=1, keepdim=True)
        cam = F.relu(cam)
        cam = F.interpolate(
            cam, size=tensor.shape[-2:], mode="bilinear", align_corners=False
        )
        cam = cam.squeeze().detach().cpu()
        return (cam - cam.min()) / (cam.max() - cam.min() + 1e-8)
    finally:
        forward_hook.remove()
        backward_hook.remove()


def encode_png_data_url(image_array: np.ndarray) -> str:
    buffer = BytesIO()
    Image.fromarray(image_array).save(buffer, format="PNG")
    encoded = base64.b64encode(buffer.getvalue()).decode("ascii")
    return f"data:image/png;base64,{encoded}"


def colorize_cam(cam: torch.Tensor) -> np.ndarray:
    heat = np.clip(cam.numpy(), 0, 1)
    heat = np.power(heat, 0.55)

    red = np.clip(1.5 - np.abs(4 * heat - 3), 0, 1)
    green = np.clip(1.5 - np.abs(4 * heat - 2), 0, 1)
    blue = np.clip(1.5 - np.abs(4 * heat - 1), 0, 1)
    return (np.stack([red, green, blue], axis=-1) * 255).astype(np.uint8)


def resize_like_input(image: Image.Image, max_side: int = 512) -> Image.Image:
    display_image = image.copy()
    display_image.thumbnail((max_side, max_side))
    return display_image.convert("RGB")


def make_heatmap_image(image: Image.Image, cam: torch.Tensor) -> str:
    display_image = resize_like_input(image)
    heatmap = Image.fromarray(colorize_cam(cam))
    heatmap = heatmap.resize(display_image.size, Image.Resampling.BILINEAR)
    return encode_png_data_url(np.array(heatmap))


def load_model() -> None:
    global classes, model

    if not MODEL_PATH.exists():
        return

    checkpoint = torch.load(MODEL_PATH, map_location="cpu")
    classes = checkpoint.get("classes", DEFAULT_CLASSES)

    net = Net(num_classes=len(classes))
    net.load_state_dict(checkpoint["model_state_dict"])
    net.eval()
    model = net


@app.on_event("startup")
def startup() -> None:
    load_model()


@app.get("/health")
def health() -> dict[str, object]:
    return {
        "ok": model is not None,
        "model_path": str(MODEL_PATH),
        "classes": classes,
    }


@app.post("/predict")
async def predict(file: UploadFile = File(...)) -> dict[str, object]:
    if model is None:
        raise HTTPException(
            status_code=503,
            detail=f"Model file not found at {MODEL_PATH}. Run the notebook training cell to save it.",
        )

    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="Please upload an image file.")

    image_bytes = await file.read()
    image = Image.open(BytesIO(image_bytes)).convert("RGB")
    tensor = preprocess(image).unsqueeze(0)

    with torch.no_grad():
        logits = model(tensor)
        probabilities = torch.softmax(logits, dim=1)[0]

    all_predictions = [
        {
            "label": class_name,
            "confidence": probabilities[class_index].item(),
        }
        for class_index, class_name in enumerate(classes)
    ]

    top_count = min(3, len(classes))
    top_probabilities, top_indices = torch.topk(probabilities, top_count)
    top_predictions = [
        {
            "label": classes[class_index.item()],
            "confidence": probability.item(),
        }
        for probability, class_index in zip(top_probabilities, top_indices)
    ]
    predicted_index = top_indices[0].item()
    cam = build_grad_cam(model, tensor, predicted_index)
    heatmap = make_heatmap_image(image, cam)

    return {
        "prediction": top_predictions[0],
        "top3": top_predictions,
        "classes": all_predictions,
        "gradCam": {
            "heatmap": heatmap,
            "class": classes[predicted_index],
        },
    }
