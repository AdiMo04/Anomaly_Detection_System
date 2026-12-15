
import torch

checkpoint_path = "models/bottle_patchcore.pth"

# Load checkpoint on CPU for inspection
state_dict = torch.load(
    checkpoint_path,
    map_location="cpu",
    weights_only=True
)

print("Checkpoint loaded successfully!")
print("\nTotal parameters/tensors:", len(state_dict))

print("\nCheckpoint keys and shapes:")

for key, value in state_dict.items():
    if isinstance(value, torch.Tensor):
        print(f"{key}: {tuple(value.shape)}")
    else:
        print(f"{key}: {type(value)}")

# Inspect memory bank
if "memory_bank" in state_dict:
    print("\nMemory bank shape:", state_dict["memory_bank"].shape)
else:
    print("\nMemory bank key not found.")
