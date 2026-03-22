from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
import os
from .database import engine, Base, get_db
from .routers.scan import router as scan_router
from sqlalchemy.orm import Session

# Create storage directories immediately so StaticFiles doesn't completely crash on startup
os.makedirs('../uploads', exist_ok=True)
os.makedirs('../static', exist_ok=True)

@asynccontextmanager
async def lifespan(app_: FastAPI):
    # Create tables on startup
    Base.metadata.create_all(bind=engine)
    yield
    # Cleanup optional

app = FastAPI(title='FairScan API', lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=['http://localhost:5173'],
    allow_credentials=True,
    allow_methods=['*'],
    allow_headers=['*'],
)

app.include_router(scan_router, prefix='/api')

app.mount('/static', StaticFiles(directory='../static'), name='static')

@app.get('/')
def root():
    return {'message': 'FairScan Backend v1.0 - Ready for fairness scans'}

@app.get('/health')
def health():
    return {'status': 'healthy'}

