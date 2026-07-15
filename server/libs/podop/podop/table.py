
import aiohttp
import logging
from urllib.parse import quote

class UrlTable(object):

    def __init__(self, url_pattern):
        self.url_pattern = url_pattern.replace('§', '{}')

    async def get(self, key, ns=None):
        logging.debug("Table get {}".format(key))
        if ns is not None:
            key += "/" + ns
        async with aiohttp.ClientSession() as session:
            quoted_key = quote(key)
            async with session.get(self.url_pattern.format(quoted_key)) as request:
                if request.status == 200:
                    result = await request.json()
                    logging.debug("Table get {} is {}".format(key, result))
                    return result
                elif request.status == 404:
                    raise KeyError()
                else:
                    raise Exception(request.status)

    async def set(self, key, value, ns=None):
        logging.debug("Table set {} to {}".format(key, value))
        if ns is not None:
            key += "/" + ns
        async with aiohttp.ClientSession() as session:
            quoted_key = quote(key)
            await session.post(self.url_pattern.format(quoted_key), json=value)

    async def iter(self, cat):
        logging.debug("Table iter {}".format(cat))
        async with aiohttp.ClientSession() as session:
            async with session.get(self.url_pattern.format(cat)) as request:
                if request.status == 200:
                    result = await request.json()
                    return result
