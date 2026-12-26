class CustomeExcetion(Exception):
    """
    Custom exception class for handling specific errors.
    """

    def __init__(self, message: str):
        super().__init__(message)
        self.message = message
