"""Exercise the websocket handler without requiring a running HA instance."""
import asyncio
import runpy
from pathlib import Path
from unittest.mock import MagicMock, patch
from types import SimpleNamespace
import sys

async def run():
    registered = []
    mocks = {name: MagicMock() for name in [
        'aiohttp','voluptuous','homeassistant','homeassistant.components','homeassistant.core'
    ]}
    mocks['homeassistant.core'].callback = lambda fn: fn
    mocks['homeassistant.components'].websocket_api = SimpleNamespace(
        websocket_command=lambda schema: lambda fn: fn,
        async_response=lambda fn: fn,
        async_register_command=lambda hass, fn: registered.append(fn),
    )
    session = mocks['aiohttp'].ClientSession.return_value.__aenter__.return_value
    session.get = MagicMock()
    response = session.get.return_value.__aenter__.return_value
    response.raise_for_status = MagicMock()
    with patch.dict(sys.modules, mocks):
        module = runpy.run_path(str(Path(__file__).parents[1]/'project_history/bridge/__init__.py'))
    hass = MagicMock()
    await module['async_setup'](hass,{})
    for project in ('','Kitchen'):
        for private in (True,False):
            for admin in (True,False):
                connection = MagicMock()
                connection.user.is_admin = admin
                async def data():
                    return {'adminOnly':private,'counts':{'todos':2},'private':'secret'}
                response.json = data
                await registered[0](hass,connection,{'id':4,'project':project})
                assert session.get.call_args.kwargs['params']=={'project':project}
                if private and not admin:
                    connection.send_error.assert_called_once()
                    connection.send_result.assert_not_called()
                else:
                    connection.send_result.assert_called_once_with(4,{'version':module['VERSION'],'counts':{'todos':2}})
    print('8 system/project access cases passed')

if __name__ == '__main__':
    asyncio.run(run())
