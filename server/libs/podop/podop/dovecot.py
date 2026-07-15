
import asyncio
import logging
import json

class DictProtocol(asyncio.Protocol):

    DATA_TYPES = {0: str, 1: int}

    def __init__(self, table_map):
        self.table_map = table_map
        self.major_version = None
        self.minor_version = None
        self.dict = None
        self.transactions = {}
        self.transactions_user = {}
        super(DictProtocol, self).__init__()

    def connection_made(self, transport):
        logging.info('Connect {}'.format(transport.get_extra_info('peername')))
        self.transport = transport
        self.transport_lock = asyncio.Lock()

    def data_received(self, data):
        logging.debug("Received {}".format(data))
        results = []
        for line in data.split(b"\n"):
            if len(line) < 2:
                continue
            command = DictProtocol.COMMANDS.get(line[0])
            if command is None:
                logging.warning('Unknown command {}'.format(line[0]))
                return self.transport.abort()
            args = line[1:].strip().split(b"\t")
            try:
                future = command(self, *args)
                if future:
                    results.append(future)
            except Exception:
                logging.exception("Error when processing request")
                return self.transport.abort()
        return asyncio.gather(*results)

    def process_hello(self, major, minor, value_type, user, dict_name):
        self.major, self.minor = int(major), int(minor)
        self.value_type = DictProtocol.DATA_TYPES[int(value_type)]
        self.user = user.decode("utf8")
        self.dict = self.table_map[dict_name.decode("ascii")]
        logging.debug("Client {}.{} type {}, user {}, dict {}".format(
            self.major, self.minor, self.value_type, self.user, dict_name))

    async def process_lookup(self, key, user=None, is_iter=False):
        logging.debug("Looking up {} for {}".format(key, user))
        orig_key = key
        key_type, key = key.decode("utf8").split("/", 1)
        try:
            result = await self.dict.get(
                key, ns=((user.decode("utf8") if user else self.user) if key_type == "priv" else None)
            )
            if type(result) is str:
                response = result.encode("utf8")
            elif type(result) is bytes:
                response = result
            else:
                response = json.dumps(result).encode("ascii")
            return await (self.reply(b"O", orig_key, response) if is_iter else self.reply(b"O", response))
        except KeyError:
            return await self.reply(b"N")

    async def process_iterate(self, flags, max_rows, path, user=None):
        logging.debug("Iterate flags {} max_rows {} on {} for {}".format(flags, max_rows, path, user))
        key_type, key = path.decode("utf8").split("/", 1)
        max_rows = int(max_rows.decode("utf-8"))
        flags = int(flags.decode("utf-8"))
        if flags != 0:
            return await self.reply(b"F")
        rows = []
        try:
            result = await self.dict.iter(key)
            logging.debug("Found {} entries: {}".format(len(result), result))
            for i,k in enumerate(result):
                if max_rows > 0 and i >= max_rows:
                    break
                rows.append(self.process_lookup((path.decode("utf8")+k).encode("utf8"), user, is_iter=True))
            await asyncio.gather(*rows)
            async with self.transport_lock:
                self.transport.write(b"\n")
            return
        except KeyError:
            return await self.reply(b"F")
        except Exception as e:
            for task in rows:
                task.cancel()
            raise e

    def process_begin(self, transaction_id, user=None):
        self.transactions[transaction_id] = {}
        self.transactions_user[transaction_id] = user.decode("utf8") if user else self.user

    def process_set(self, transaction_id, key, value):
        self.transactions[transaction_id][key] = value

    async def process_commit(self, transaction_id):
        results = []
        for key, value in self.transactions[transaction_id].items():
            logging.debug("Storing {}={}".format(key, value))
            key_type, key = key.decode("utf8").split("/", 1)
            result = await self.dict.set(
                key, json.loads(value),
                ns=(self.transactions_user[transaction_id] if key_type == "priv" else None)
            )
        del self.transactions[transaction_id]
        del self.transactions_user[transaction_id]
        return await self.reply(b"O", transaction_id)

    async def reply(self, command, *args):
        async with self.transport_lock:
            logging.debug("Replying {} with {}".format(command, args))
            self.transport.write(command)
            self.transport.write(b"\t".join(map(tabescape, args)))
            self.transport.write(b"\n")

    @classmethod
    def factory(cls, table_map):
        return lambda: cls(table_map)

    COMMANDS = {
        ord("H"): process_hello,
        ord("L"): process_lookup,
        ord("I"): process_iterate,
        ord("B"): process_begin,
        ord("C"): process_commit,
        ord("S"): process_set
    }

def tabescape(unescaped):
    return unescaped.replace(b"\x01", b"\x011")\
                    .replace(b"\x00", b"\x010")\
                    .replace(b"\t",   b"\x01t")\
                    .replace(b"\n",   b"\x01n")\
                    .replace(b"\r",   b"\x01r")

def tabunescape(escaped):
    return escaped.replace(b"\x01r", b"\r")\
                  .replace(b"\x01n", b"\n")\
                  .replace(b"\x01t", b"\t")\
                  .replace(b"\x010", b"\x00")\
                  .replace(b"\x011", b"\x01")
