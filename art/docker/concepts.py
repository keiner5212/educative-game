"""Generates character concept art with a small diffusion model on the GPU.

The concepts are visual references only: the shipped sprites are authored as
SVG and rasterised from art/tools/build-sprites.mjs.
"""

import os
import torch
from diffusers import AutoPipelineForText2Image

MODEL = "stabilityai/sd-turbo"
OUT_DIR = os.environ.get("CONCEPT_OUT", "/out")

CONCEPTS = {
    "david": (
        "pixel art character concept, young male hero with messy spiky black hair, "
        "open royal blue jacket with white trim, bare chest, dark trousers and boots, "
        "front view full body, clean readable silhouette, dark fantasy adventure game sprite, "
        "limited color palette, crisp outlines"
    ),
    "angela": (
        "pixel art character concept, young woman with long golden blonde hair, "
        "purple violet dress, fair skin, gentle smile, front view full body, "
        "clean readable silhouette, dark fantasy adventure game sprite, "
        "limited color palette, crisp outlines"
    ),
    "conde": (
        "pixel art character concept, sinister count villain with wild black spiky hair, "
        "pale skin, dark green long coat with high collar, menacing stare, "
        "front view full body, clean readable silhouette, dark fantasy adventure game sprite, "
        "limited color palette, crisp outlines"
    ),
    "slime": (
        "pixel art monster concept, cute round teal green slime blob with big white eyes "
        "and a glossy highlight, front view, clean readable silhouette, "
        "dark fantasy adventure game sprite, limited color palette, crisp outlines"
    ),
    "ojo": (
        "pixel art monster concept, floating evil eye creature, white eyeball with a red iris, "
        "dark purple jagged eyelids, small horn-like lashes, front view, "
        "clean readable silhouette, dark fantasy adventure game sprite, "
        "limited color palette, crisp outlines"
    ),
    "alien": (
        "pixel art monster concept, small round lime green alien creature with two large "
        "black eyes and tiny legs, front view, clean readable silhouette, "
        "dark fantasy adventure game sprite, limited color palette, crisp outlines"
    ),
}


def main() -> None:
    os.makedirs(OUT_DIR, exist_ok=True)

    pipe = AutoPipelineForText2Image.from_pretrained(
        MODEL,
        torch_dtype=torch.float16,
        variant="fp16",
        safety_checker=None,
        requires_safety_checker=False,
    ).to("cuda")
    pipe.set_progress_bar_config(disable=True)

    for name, prompt in CONCEPTS.items():
        for variant in range(2):
            generator = torch.Generator("cuda").manual_seed(1000 + variant)
            image = pipe(
                prompt=prompt,
                num_inference_steps=2,
                guidance_scale=0.0,
                height=512,
                width=512,
                generator=generator,
            ).images[0]
            image.save(f"{OUT_DIR}/{name}-{variant}.png")
            print(f"saved {name}-{variant}.png")


if __name__ == "__main__":
    main()
