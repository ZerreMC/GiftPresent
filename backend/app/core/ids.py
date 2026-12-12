"""Application identifier generation."""

import secrets
import time
from uuid import UUID

TIMESTAMP_MASK: int = (1 << 48) - 1
RANDOM_62_MASK: int = (1 << 62) - 1


def uuid7() -> UUID:
    """Generate an RFC 9562 UUIDv7 without requiring Python 3.14.

    The timestamp occupies the most significant 48 bits. The remaining
    74 random bits are split around the version and variant fields.
    """
    timestamp_ms = time.time_ns() // 1_000_000
    if timestamp_ms > TIMESTAMP_MASK:
        raise OverflowError('Current timestamp does not fit in UUIDv7')

    random_bits = secrets.randbits(74)
    rand_a = random_bits >> 62
    rand_b = random_bits & RANDOM_62_MASK

    value = (timestamp_ms << 80) | (0x7 << 76) | (rand_a << 64) | (0b10 << 62) | rand_b
    return UUID(int=value)
