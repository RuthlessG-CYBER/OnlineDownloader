from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
import yt_dlp
import uvicorn

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/extract")
async def extract_url(url: str = Query(..., description="The social media URL to extract")):
    ydl_opts = {
        'format': 'best',
        'quiet': True,
        'no_warnings': True,
        'extract_flat': False,
    }
    try:
        with yt_dlp.YoutubeDL(ydl_opts) as ydl:
            info = ydl.extract_info(url, download=False)
            
            # Find the best video URL
            video_url = info.get('url')
            
            # If no direct 'url', look in formats
            if not video_url and 'formats' in info:
                # Try to get best format with both video and audio
                for f in reversed(info['formats']):
                    if f.get('vcodec') != 'none' and f.get('acodec') != 'none':
                        video_url = f.get('url')
                        break
                
                # Fallback to the highest quality format available if mixed is not found
                if not video_url:
                    video_url = info['formats'][-1].get('url')
                    
            if not video_url:
                raise HTTPException(status_code=400, detail="Could not extract direct URL")
                
            return {
                "title": info.get('title', 'Downloaded_Video'),
                "url": video_url,
                "thumbnail": info.get('thumbnail'),
                "duration": info.get('duration')
            }
    except Exception as e:
        print(f"Extraction error: {e}")
        raise HTTPException(status_code=400, detail=str(e))

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
