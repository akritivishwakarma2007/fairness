from sqlalchemy import Column, String, Integer, DateTime, Enum as SQLEnum
from sqlalchemy.ext.declarative import declarative_base
from datetime import datetime

Base = declarative_base()

class Scan(Base):
    __tablename__ = 'scans'

    scan_id = Column(String, primary_key=True)
    file_name = Column(String, nullable=False)
    protected_attribute = Column(String)
    target_column = Column(String)
    status = Column(SQLEnum('pending', 'processing', 'completed', 'failed', name='scan_status_enum'), default='pending')
    total_rows = Column(Integer, default=0)
    bias_score = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.utcnow)
    processed_at = Column(DateTime)

