
class AppError(Exception):

    def __init__(self, http_status, code, message, fields=None):
        super().__init__(message)
        self.http_status = http_status
        self.code = code
        self.message = message
        self.fields = fields
