import torch
import timm

# Create model
model = timm.create_model('efficientnet_b4', pretrained=False, num_classes=9)

# Load checkpoint
checkpoint = torch.load("best_efficientnet_b4_binary.pth", map_location="cpu")

# Try to load
try:
    missing_keys, unexpected_keys = model.load_state_dict(checkpoint, strict=False)
    
    print("="*70)
    print("MODEL LOADING REPORT")
    print("="*70)
    print(f"\nMissing keys: {len(missing_keys)}")
    if missing_keys:
        print("First 5 missing keys:")
        for key in missing_keys[:5]:
            print(f"  - {key}")
    
    print(f"\nUnexpected keys: {len(unexpected_keys)}")
    if unexpected_keys:
        print("First 5 unexpected keys:")
        for key in unexpected_keys[:5]:
            print(f"  - {key}")
    
    if not missing_keys and not unexpected_keys:
        print("\n✅ PERFECT MATCH - All keys loaded successfully!")
    else:
        print("\n⚠️ MISMATCH DETECTED - This explains the random predictions!")
        
except Exception as e:
    print(f"Error loading: {e}")
