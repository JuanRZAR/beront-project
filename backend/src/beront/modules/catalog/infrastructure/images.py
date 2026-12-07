import hashlib
import io
import re
import threading
import warnings
from uuid import uuid4

from PIL import Image, ImageOps, UnidentifiedImageError

from beront.shared.domain.errors import DomainError, NotFound

MAX_PIXELS = 12_500_000
# Decoding holds roughly 14-32 MB per megapixel; one image at a time bounds the peak.
PROCESSING = threading.Lock()
BOTTLE_HEIGHT = 1200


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
        size = (max(1, round(result.width * BOTTLE_HEIGHT / result.height)), BOTTLE_HEIGHT)
        if alpha:
            result = result.convert("RGBa").resize(size, Image.LANCZOS).convert("RGBA")
        else:
            result = result.resize(size, Image.LANCZOS)
    return result, alpha


class LocalImageStorage:
    def __init__(self, root):
        self.uploads, self.staging = root / "uploads", root / "staging"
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

    def delete(self, filename):
        self.path(filename).unlink(missing_ok=True)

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
