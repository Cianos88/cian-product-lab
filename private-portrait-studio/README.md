# Private Portrait Studio

Open index.html in a desktop browser. Choose a photo, adjust the preset and framing, and export a PNG or a silent 30-second clip. The video uses camera movement over a still image. Keep the tab visible until recording finishes. File format depends on the browser.

The app runs in the browser and uses no accounts, remote services, or uploads. Source photos and exports stay on your device. Use images you have permission to edit.

This release includes photo grading, framing, and camera motion. AI image editing, mask editing, and generative video are outside its current scope.

## Prompt generation backend

Run python3 server.py and open http://127.0.0.1:8770/generate.html. The browser sends the image and prompt to this machine. The Python server submits the job to local ComfyUI on port 8188 and returns the rendered result. Video duration and motion come from the workflow.

The server needs two ComfyUI workflows in API JSON format, named photo-workflow.json and video-workflow.json. In each workflow, set the source image input to the literal string $IMAGE and the positive prompt input to $PROMPT. Include an output node that saves a PNG or JPEG for photo, or MP4 or WebM for video. Install the models and nodes required by those workflows in ComfyUI. Neither weights nor workflows are bundled. ComfyUI stores its uploaded inputs and rendered outputs locally.
