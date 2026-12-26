# Local photo engine

Install torch, diffusers, transformers, accelerate, pillow and safetensors in a Python environment. Start the editor with PORTRAIT_PHOTO_MODEL=pix2pix python server.py. Open http://127.0.0.1:8770/generate.html. The first photo request downloads InstructPix2Pix weights from Hugging Face. The model uses Metal on compatible Macs and CPU elsewhere.

This option supports photo editing at up to 512 pixels on the long edge. Quality and face consistency vary. Video continues to require a separate ComfyUI workflow.
