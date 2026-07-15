
from mailu.models.base import db, Base, JSONEncoded

class Config(Base):

    name = db.Column(db.String(255), primary_key=True, nullable=False)
    value = db.Column(JSONEncoded)
