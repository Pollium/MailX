
class AppError(Exception):

    def __init__(self, http_status, code, fields=None):
        super().__init__(code)
        self.http_status = http_status
        self.code = code
        self.fields = fields
