"""Vercel Python function entrypoint for the API.

Vercel's @vercel/python builder runs this file as an ASGI app. The workspace
member packages (api, env, db, utils, cli) are not pip-installed; they are put
on sys.path from the uploaded monorepo instead. Third-party dependencies come
from the root requirements.txt.
"""

import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
for pkg in (
    "apps/api/src",
    "packages/py/env/src",
    "packages/py/db/src",
    "packages/py/utils/src",
    "packages/py/cli/src",
):
    sys.path.insert(0, os.path.join(ROOT, pkg))

from api.main import app  # noqa: E402
