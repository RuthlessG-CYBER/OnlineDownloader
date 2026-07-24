import axios from 'axios';

export interface FileMetadata {
  fileName: string;
  fileSize: number;
  mimeType: string;
  originalUrl?: string;
  resolvedUrl?: string;
}

// IMPORTANT: If testing on a real device, change this to your computer's local IP (e.g., '192.168.1.x')
const BACKEND_URL = 'http://192.168.0.106:8000';

export const fetchFileMetadata = async (url: string): Promise<FileMetadata> => {
  let finalUrl = url;
  let backendFileName = '';
  
  const lowerUrl = url.toLowerCase();
  const isSocialMedia = lowerUrl.includes('youtube.com') || 
                        lowerUrl.includes('youtu.be') || 
                        lowerUrl.includes('instagram.com') || 
                        lowerUrl.includes('tiktok.com');

  if (isSocialMedia) {
    try {
      console.log('Social media link detected, resolving via local backend...');
      const backendRes = await axios.get(`${BACKEND_URL}/extract`, {
        params: { url: url },
        timeout: 15000
      });
      
      finalUrl = backendRes.data.url;
      backendFileName = backendRes.data.title + '.mp4';
      console.log('Resolved direct URL:', finalUrl);
    } catch (err) {
      console.error('Backend resolution failed:', err);
      throw new Error('Failed to resolve social media link. Make sure the local Python backend is running!');
    }
  }

  let response;
  
  try {
    // Try HEAD request first
    response = await axios.head(finalUrl, { timeout: 10000 });
  } catch (error) {
    console.log('HEAD request failed, trying GET with Range header', error);
    try {
      // Fallback: Some servers block HEAD. Try GET with Range to only fetch 1 byte
      response = await axios.get(finalUrl, { 
        headers: { Range: 'bytes=0-0' },
        timeout: 10000 
      });
    } catch (fallbackError) {
      console.error('Both HEAD and GET requests failed', fallbackError);
      throw new Error('Could not access the file. The URL might be protected, invalid, or expired.');
    }
  }

  // Extract headers (Axios headers are lowercased)
  const contentDisposition = response.headers['content-disposition'];
  const contentType = response.headers['content-type'] || 'application/octet-stream';
  
  let contentLengthStr = response.headers['content-length'];
  
  // If we used a Range request, the true size is in Content-Range: bytes 0-0/123456
  const contentRange = response.headers['content-range'];
  if (contentRange) {
    const match = contentRange.match(/\/(\d+)$/);
    if (match && match[1]) {
      contentLengthStr = match[1];
    }
  }

  const contentLength = parseInt(contentLengthStr || '0', 10);
  
  let fileName = backendFileName || 'downloaded_file';
  
  // 1. Try to parse filename from Content-Disposition if not provided by backend
  if (!backendFileName && contentDisposition) {
    const match = contentDisposition.match(/filename\*?=['"]?(?:UTF-\d['"]*)?([^;\r\n"']*)['"]?;?/i);
    if (match && match[1]) {
      fileName = decodeURIComponent(match[1]);
    }
  } 
  
  // 2. Fallback: extract from URL
  if (fileName === 'downloaded_file') {
    try {
      const urlObj = new URL(finalUrl);
      const pathSegments = urlObj.pathname.split('/');
      const lastSegment = pathSegments[pathSegments.length - 1];
      if (lastSegment) {
        fileName = decodeURIComponent(lastSegment);
      }
    } catch (e) {
      // invalid url, keep default
    }
  }

  // Fallback extension based on mime type if the name has no extension
  if (!fileName.includes('.') && contentType) {
    if (contentType.includes('video/mp4')) fileName += '.mp4';
    else if (contentType.includes('audio/mpeg')) fileName += '.mp3';
    else if (contentType.includes('image/jpeg')) fileName += '.jpg';
    else if (contentType.includes('image/png')) fileName += '.png';
  }

  return {
    fileName,
    fileSize: isNaN(contentLength) ? 0 : contentLength,
    mimeType: contentType,
    originalUrl: url,
    resolvedUrl: finalUrl
  };
};
