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


def edit_photo(image, prompt, mask=None):
    from PIL import Image, ImageChops, ImageFilter, ImageOps

    with Image.open(BytesIO(image)) as original:
        full_size = ImageOps.exif_transpose(original).convert('RGB')
        source = full_size.copy()
        source.thumbnail((512, 512))
    with lock:
        result = load_pipeline()(prompt, image=source, num_inference_steps=28, guidance_scale=9,
                                 image_guidance_scale=1.25 if mask else 1.6)
    if result.nsfw_content_detected and result.nsfw_content_detected[0]:
        raise ValueError('The model did not return an editable image for that request.')
    edited = result.images[0]
    if mask:
        with Image.open(BytesIO(mask)) as brush:
            region = brush.convert('RGBA').getchannel('A').resize(full_size.size, Image.Resampling.BILINEAR)
        alpha = ImageChops.darker(region, region.filter(ImageFilter.GaussianBlur(4)))
        edited = Image.composite(edited.resize(full_size.size, Image.Resampling.LANCZOS), full_size, alpha)
    output = BytesIO()
    edited.save(output, format='PNG')
    return 'portrait.png', output.getvalue()
