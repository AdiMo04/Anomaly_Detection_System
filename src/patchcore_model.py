
import torch
from anomalib.models import Patchcore


def load_patchcore_model(device):

    # Recreate the same PatchCore configuration used during training
    model = Patchcore(
        backbone="wide_resnet50_2",
        layers=["layer2", "layer3"],
        pre_trained=False,
        coreset_sampling_ratio=0.1,
        num_neighbors=9,
        precision="float32"
    )

    # Load the trained checkpoint
    checkpoint_path = "models/bottle_patchcore.pth"

    state_dict = torch.load(
        checkpoint_path,
        map_location=device,
        weights_only=True
    )

    # Load weights into the internal PatchCore model
    model.model.load_state_dict(state_dict)

    # Move model to the selected device and enable inference mode
    model.model.to(device)
    model.model.eval()

    return model.model
