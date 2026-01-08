import torch

# Load the checkpoint
checkpoint = torch.load("best_efficientnet_b4_binary.pth", map_location="cpu")

print("Checkpoint type:", type(checkpoint))
print("\nCheckpoint keys:")
if isinstance(checkpoint, dict):
    for key in list(checkpoint.keys())[:10]:  # Show first 10 keys
        print(f"  {key}")
        if hasattr(checkpoint[key], 'shape'):
            print(f"    Shape: {checkpoint[key].shape}")
    
    print(f"\nTotal keys: {len(checkpoint.keys())}")
    
    # Check if it's a full checkpoint or just state_dict
    if 'model' in checkpoint:
        print("\n⚠️ Checkpoint contains 'model' key - need to load checkpoint['model']")
    if 'state_dict' in checkpoint:
        print("\n⚠️ Checkpoint contains 'state_dict' key - need to load checkpoint['state_dict']")
else:
    print("\n⚠️ Checkpoint is not a dict, it's the model itself")
