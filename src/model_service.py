
import torch
import torch.nn.functional as F

from PIL import Image

from src.autoencoder import ConvAutoencoder
from src.patchcore_model import load_patchcore_model
from src.preprocessing import preprocess_image


class ModelService:

    def __init__(self):

        # Select device
        self.device = torch.device(
            "mps" if torch.backends.mps.is_available() else "cpu"
        )

        # Load Autoencoder
        self.autoencoder = ConvAutoencoder().to(self.device)

        autoencoder_checkpoint = torch.load(
            "models/bottle_autoencoder.pth",
            map_location=self.device,
            weights_only=True
        )

        self.autoencoder.load_state_dict(autoencoder_checkpoint)
        self.autoencoder.eval()

        # Load PatchCore
        self.patchcore = load_patchcore_model(self.device)
        self.patchcore.eval()

        print("Models loaded successfully!")
        print("Device:", self.device)

    def predict_autoencoder(self, image: Image.Image):

        # Preprocess image
        input_tensor = preprocess_image(image).to(self.device)

        # Reconstruct image
        with torch.no_grad():
            reconstructed = self.autoencoder(input_tensor)

            # Calculate pixel-wise reconstruction error
            anomaly_map = torch.mean(
                (input_tensor - reconstructed) ** 2,
                dim=1,
                keepdim=True
            )

            # Calculate image-level anomaly score
            anomaly_score = anomaly_map.mean()

        return {
            "anomaly_score": anomaly_score.item(),
            "anomaly_map": anomaly_map.squeeze().cpu().numpy()
        }

    def predict_patchcore(self, image: Image.Image):

        # Preprocess image
        input_tensor = preprocess_image(image).to(self.device)

        # Run PatchCore inference
        with torch.no_grad():
            predictions = self.patchcore(input_tensor)

        return {
            "anomaly_score": predictions.pred_score[0].item(),
            "anomaly_map": predictions.anomaly_map[0, 0].cpu().numpy()
        }
