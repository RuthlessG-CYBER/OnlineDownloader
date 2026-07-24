package com.onlinedownloader

import android.app.DownloadManager
import android.content.Context
import android.net.Uri
import android.os.Environment
import com.facebook.react.bridge.*
import java.io.File

import android.content.IntentFilter
import androidx.core.content.ContextCompat

class DownloadModule(private val reactContext: ReactApplicationContext) : ReactContextBaseJavaModule(reactContext), LifecycleEventListener {

    private val downloadManager: DownloadManager = reactContext.getSystemService(Context.DOWNLOAD_SERVICE) as DownloadManager
    private val downloadReceiver = DownloadReceiver(reactContext)

    init {
        reactContext.addLifecycleEventListener(this)
        val filter = IntentFilter(DownloadManager.ACTION_DOWNLOAD_COMPLETE)
        ContextCompat.registerReceiver(reactContext, downloadReceiver, filter, ContextCompat.RECEIVER_EXPORTED)
    }

    override fun onHostResume() {}
    override fun onHostPause() {}
    override fun onHostDestroy() {
        try {
            reactContext.unregisterReceiver(downloadReceiver)
        } catch (e: Exception) {
            // Already unregistered
        }
    }
    
    @ReactMethod
    fun addListener(eventName: String) {
        // Required for RN built-in Event Emitter Calls
    }

    @ReactMethod
    fun removeListeners(count: Int) {
        // Required for RN built-in Event Emitter Calls
    }
    
    override fun getName(): String {
        return "DownloadModule"
    }

    @ReactMethod
    fun startDownload(url: String, fileName: String, promise: Promise) {
        try {
            val uri = Uri.parse(url)
            val request = DownloadManager.Request(uri).apply {
                setTitle(fileName)
                setDescription("Downloading file...")
                setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED)
                setDestinationInExternalPublicDir(Environment.DIRECTORY_DOWNLOADS, fileName)
                setAllowedOverMetered(true)
                setAllowedOverRoaming(true)
            }
            val downloadId = downloadManager.enqueue(request)
            promise.resolve(downloadId.toString())
        } catch (e: Exception) {
            promise.reject("DOWNLOAD_ERROR", e.message)
        }
    }
    
    @ReactMethod
    fun getDownloadStatus(downloadIdStr: String, promise: Promise) {
        try {
            val downloadId = downloadIdStr.toLong()
            val query = DownloadManager.Query().setFilterById(downloadId)
            val cursor = downloadManager.query(query)
            if (cursor.moveToFirst()) {
                val statusIndex = cursor.getColumnIndex(DownloadManager.COLUMN_STATUS)
                val status = cursor.getInt(statusIndex)
                
                val bytesDownloadedIndex = cursor.getColumnIndex(DownloadManager.COLUMN_BYTES_DOWNLOADED_SO_FAR)
                val bytesDownloaded = cursor.getLong(bytesDownloadedIndex)
                
                val totalBytesIndex = cursor.getColumnIndex(DownloadManager.COLUMN_TOTAL_SIZE_BYTES)
                val totalBytes = cursor.getLong(totalBytesIndex)
                
                val map = Arguments.createMap()
                map.putInt("status", status)
                map.putDouble("bytesDownloaded", bytesDownloaded.toDouble())
                map.putDouble("totalBytes", totalBytes.toDouble())
                
                promise.resolve(map)
            } else {
                promise.reject("NOT_FOUND", "Download ID not found")
            }
            cursor.close()
        } catch (e: Exception) {
            promise.reject("ERROR", e.message)
        }
    }
}
