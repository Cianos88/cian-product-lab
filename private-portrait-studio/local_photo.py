from functools import lru_cache
from io import BytesIO
from threading import Lock

lock = Lock()


@lru_cache(maxsize=1)
def load_pipeline():
    import torch
    from diffusers import StableDiffusionInstructPix2PixPipeline

    device = 'mps' if torch.backends.mps.is_available() else 'cpu'
    dtype = torch.float16 if device == 'mps' else torch.float32
    model = StableDiffusionInstructPix2PixPipeline.from_pretrained(
        'timbrooks/instruct-pix2pix', torch_dtype=dtype,
        variant='fp16' if device == 'mps' else None, use_safetensors=True,
    )
    model.enable_attention_slicing()
    return model.to(device)


def edit_photo(image, prompt):
    from PIL import Image, ImageOps

    with Image.open(BytesIO(image)) as original:
        source = ImageOps.exif_transpose(original).convert('RGB')
        source.thumbnail((512, 512))
    with lock:
        result = load_pipeline()(prompt, image=source, num_inference_steps=20,
                                 image_guidance_scale=1.6)
    if result.nsfw_content_detected and result.nsfw_content_detected[0]:
        raise ValueError('The model did not return an editable image for that request.')
    output = BytesIO()
    result.images[0].save(output, format='PNG')
    return 'portrait.png', output.getvalue()
