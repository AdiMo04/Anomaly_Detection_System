
from PIL import Image
from torchvision import transforms


# Image preprocessing pipeline
image_transform = transforms.Compose([
    transforms.Resize((256, 256)),
    transforms.ToTensor()
])


def preprocess_image(image: Image.Image):
    """
    Convert an uploaded image into a model-ready tensor.
    """

    # Ensure image has 3 color channels
    image = image.convert("RGB")

    # Apply transformations
    image_tensor = image_transform(image)

    # Add batch dimension
    image_tensor = image_tensor.unsqueeze(0)

    return image_tensor
