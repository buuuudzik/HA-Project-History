"""Read-only project counters for authenticated dashboard users."""
import asyncio
import json
from pathlib import Path

import aiohttp
import voluptuous as vol
from homeassistant.components import websocket_api

VERSION = json.loads(Path(__file__).with_name("manifest.json").read_text())["version"]


async def async_setup(hass, config):
    @websocket_api.websocket_command({
        "type": "project_history/summary",
        vol.Optional("project", default=""): str,
    })
    @websocket_api.async_response
    async def summary(hass, connection, msg):
        project = msg["project"]
        if len(project) > 120:
            connection.send_error(msg["id"], "invalid_format", "Invalid project")
            return
        try:
            async with aiohttp.ClientSession(
                connector=aiohttp.UnixConnector(
                    path=hass.config.path(".project_history", "summary.sock")
                ),
                timeout=aiohttp.ClientTimeout(total=5),
            ) as session:
                async with session.get("http://localhost/", params={"project": project}) as response:
                    response.raise_for_status()
                    data = await response.json()
        except (aiohttp.ClientError, asyncio.TimeoutError, OSError, ValueError):
            connection.send_error(msg["id"], "unavailable", "Project History")
            return
        if data.get("adminOnly", True) and not connection.user.is_admin:
            connection.send_error(msg["id"], "unauthorized", "Project History")
            return
        connection.send_result(msg["id"], {"version": VERSION, "counts": data["counts"]})

    websocket_api.async_register_command(hass, summary)
    return True
