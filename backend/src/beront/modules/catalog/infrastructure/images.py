import hashlib
import io
import logging
import re
import shutil
import threading
import warnings
from uuid import uuid4

from PIL import Image, ImageOps, UnidentifiedImageError

from beront.shared.domain.errors import DomainError, NotFound

MAX_PIXELS = 12_500_000
# Decoding holds roughly 14-32 MB per megapixel; one image at a time bounds the peak.
PROCESSING = threading.Lock()
BOTTLE_HEIGHT = 1200
PREVIEW_HEIGHT = 800
PREVIEW_NAME = re.compile(rf"([a-f0-9]{{32}})-{PREVIEW_HEIGHT}\.webp")


def prepare_bottle(image):
    """Trim transparent margins and scale to the catalog height; the background is kept as sent."""
    image = ImageOps.exif_transpose(image)
    alpha = "A" in image.getbands() or "transparency" in image.info
    result = image.convert("RGBA" if alpha else "RGB")
    if alpha:
        box = result.getchannel("A").point(lambda value: 255 if value > 8 else 0).getbbox()
        if not box:
            raise DomainError("IMAGE_EMPTY", "La fotografía es completamente transparente.")
        result = result.crop(box)
    if result.height > BOTTLE_HEIGHT:
        result = scale(result, BOTTLE_HEIGHT)
    return result, alpha


def scale(image, height):
    """Resize weighting by alpha so transparent edges keep no halo."""
    size = (max(1, round(image.width * height / image.height)), height)
    if image.mode == "RGBA":
        return image.convert("RGBa").resize(size, Image.LANCZOS).convert("RGBA")
    return image.resize(size, Image.LANCZOS)


class LocalImageStorage:
    def __init__(self, root):
        self.uploads, self.staging = root / "uploads", root / "staging"
        self.previews = root / "previews"
        self.uploads.mkdir(parents=True, exist_ok=True)
        self.staging.mkdir(parents=True, exist_ok=True)

    def save(self, stream, *, bottle=False):
        payload = stream.read(5 * 1024 * 1024 + 1)
        if len(payload) > 5 * 1024 * 1024:
            raise DomainError("IMAGE_TOO_LARGE", "La fotografía excede 5 MiB.")
        filename = uuid4().hex + ".webp"
        temporary = self.staging / filename
        try:
            with warnings.catch_warnings():
                warnings.simplefilter("error", Image.DecompressionBombWarning)
                with Image.open(io.BytesIO(payload)) as image:
                    if image.format not in {"JPEG", "PNG", "WEBP"}:
                        raise DomainError("INVALID_IMAGE_TYPE", "Usa JPEG, PNG o WebP.")
                    if image.width * image.height > MAX_PIXELS or getattr(
                        image, "is_animated", False
                    ):
                        raise DomainError(
                            "INVALID_IMAGE",
                            "La imagen debe ser estática y de hasta 12,5 megapíxeles.",
                        )
                    image.verify()
                with PROCESSING, Image.open(io.BytesIO(payload)) as image:
                    if bottle:
                        normalized, alpha = prepare_bottle(image)
                    else:
                        alpha = "A" in image.getbands() or "transparency" in image.info
                        normalized = ImageOps.exif_transpose(image).convert(
                            "RGBA" if alpha else "RGB"
                        )
                    normalized.info.clear()
                    normalized.save(
                        temporary,
                        "WEBP",
                        quality=88,
                        lossless=alpha,
                        exact=alpha,
                        exif=b"",
                        icc_profile=b"",
                    )
            temporary.replace(self.uploads / filename)
            return filename
        except (
            UnidentifiedImageError,
            OSError,
            SyntaxError,
            Image.DecompressionBombError,
            Image.DecompressionBombWarning,
        ) as exc:
            raise DomainError("INVALID_IMAGE", "No se pudo validar la fotografía.") from exc
        finally:
            temporary.unlink(missing_ok=True)

    def path(self, filename):
        if not re.fullmatch(r"[a-f0-9]{32}\.webp", filename):
            raise NotFound()
        return self.uploads / filename

    def original(self, filename):
        """Map a preview name to its original photo; any other name is returned as is."""
        match = PREVIEW_NAME.fullmatch(filename)
        return match.group(1) + ".webp" if match else filename

    def preview(self, filename):
        """Lossless copy for small displays, created once; the original when it would not help."""
        original = self.path(filename)
        target = self.previews / f"{original.stem}-{PREVIEW_HEIGHT}.webp"
        if target.is_file() or not original.is_file():
            return target if target.is_file() else original
        temporary = self.staging / (uuid4().hex + ".webp")
        try:
            self.previews.mkdir(exist_ok=True)
            with PROCESSING:
                if target.is_file():
                    return target
                with Image.open(original) as image:
                    if image.height <= PREVIEW_HEIGHT:
                        return original
                    scale(image, PREVIEW_HEIGHT).save(
                        temporary, "WEBP", lossless=True, quality=80, method=4
                    )
                if temporary.stat().st_size >= original.stat().st_size:
                    shutil.copyfile(original, temporary)
                temporary.replace(target)
            return target
        except OSError:
            logging.getLogger("beront").error("media.preview_failed")
            return original
        finally:
            temporary.unlink(missing_ok=True)

    def delete(self, filename):
        original = self.path(filename)
        original.unlink(missing_ok=True)
        (self.previews / f"{original.stem}-{PREVIEW_HEIGHT}.webp").unlink(missing_ok=True)

    def describe(self, filename):
        path = self.path(filename)
        with Image.open(path) as image:
            width, height = image.size
        return {
            "filename": filename,
            "width": width,
            "height": height,
            "size_bytes": path.stat().st_size,
            "checksum": hashlib.sha256(path.read_bytes()).hexdigest(),
        }
