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
    region = None
    box = (0, 0, *full_size.size)
    if mask:
        with Image.open(BytesIO(mask)) as brush:
            region = brush.convert('RGBA').getchannel('A').resize(full_size.size, Image.Resampling.BILINEAR)
        bounds = region.getbbox()
        if not bounds:
            raise ValueError('Paint the area you want to edit.')
        x0, y0, x1, y1 = bounds
        padding = max(24, round(max(x1 - x0, y1 - y0) * .18))
        box = (max(0, x0-padding), max(0, y0-padding),
               min(full_size.width, x1+padding), min(full_size.height, y1+padding))
    source = full_size.crop(box)
    source.thumbnail((768, 768) if region is not None else (512, 512), Image.Resampling.LANCZOS)
    edit = prompt.rstrip('. ') + '. Match the original photograph, lighting, perspective, shadows and fabric texture.'
    with lock:
        result = load_pipeline()(edit, image=source, num_inference_steps=32, guidance_scale=7.5,
                                 image_guidance_scale=1.45 if region is not None else 1.6)
    if result.nsfw_content_detected and result.nsfw_content_detected[0]:
        raise ValueError('The model did not return an editable image for that request.')
    edited = result.images[0]
    if region is not None:
        backdrop = full_size.crop(box)
        region = region.crop(box)
        alpha = ImageChops.darker(region, region.filter(ImageFilter.GaussianBlur(4)))
        blend = Image.composite(edited.resize(backdrop.size, Image.Resampling.LANCZOS), backdrop, alpha)
        full_size.paste(blend, box[:2])
        edited = full_size
    output = BytesIO()
    edited.save(output, format='PNG')
    return 'portrait.png', output.getvalue()
