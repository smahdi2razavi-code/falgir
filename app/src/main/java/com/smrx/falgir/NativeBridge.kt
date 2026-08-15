package com.smrx.falgir

import android.app.Activity
import android.content.ContentValues
import android.content.Context
import android.content.Intent
import android.content.SharedPreferences
import android.graphics.Color
import android.net.Uri
import android.os.Build
import android.os.Handler
import android.os.Looper
import android.os.VibrationEffect
import android.os.Vibrator
import android.os.VibratorManager
import android.provider.MediaStore
import android.util.Base64
import android.view.View
import android.view.WindowManager
import android.webkit.JavascriptInterface
import android.webkit.WebView
import android.widget.Toast
import androidx.core.content.FileProvider
import java.io.File
import java.io.FileOutputStream

/**
 * پل ارتباطی بین رابط کاربری وب و اندروید.
 * تمام ذخیره‌سازی روی SharedPreferences انجام می‌شود تا داده‌ها پایدار بمانند.
 */
class NativeBridge(private val activity: MainActivity, private val webView: WebView) {

    private val prefs: SharedPreferences =
        activity.getSharedPreferences("falgir_store", Context.MODE_PRIVATE)
    private val main = Handler(Looper.getMainLooper())

    // ---------------------------------------------------------------- storage

    @JavascriptInterface
    fun getItem(key: String?): String? {
        if (key.isNullOrEmpty()) return null
        return prefs.getString(key, null)
    }

    @JavascriptInterface
    fun setItem(key: String?, value: String?) {
        if (key.isNullOrEmpty()) return
        prefs.edit().putString(key, value ?: "").apply()
    }

    @JavascriptInterface
    fun removeItem(key: String?) {
        if (key.isNullOrEmpty()) return
        prefs.edit().remove(key).apply()
    }

    @JavascriptInterface
    fun clearAll() {
        prefs.edit().clear().apply()
    }

    // ------------------------------------------------------------------- ui

    @JavascriptInterface
    fun toast(message: String?) {
        if (message.isNullOrEmpty()) return
        main.post { Toast.makeText(activity, message, Toast.LENGTH_SHORT).show() }
    }

    @JavascriptInterface
    fun vibrate(ms: Int) {
        val duration = ms.coerceIn(1, 400).toLong()
        try {
            val vibrator: Vibrator? = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                val vm = activity.getSystemService(Context.VIBRATOR_MANAGER_SERVICE)
                        as? VibratorManager
                vm?.defaultVibrator
            } else {
                @Suppress("DEPRECATION")
                activity.getSystemService(Context.VIBRATOR_SERVICE) as? Vibrator
            }
            if (vibrator == null || !vibrator.hasVibrator()) return
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                vibrator.vibrate(
                    VibrationEffect.createOneShot(duration, VibrationEffect.DEFAULT_AMPLITUDE)
                )
            } else {
                @Suppress("DEPRECATION")
                vibrator.vibrate(duration)
            }
        } catch (ignored: Exception) {
        }
    }

    /** رنگ نوار وضعیت را با تم برنامه هماهنگ می‌کند */
    @JavascriptInterface
    fun setStatusBarColor(hex: String?, darkIcons: Boolean) {
        val color = try {
            Color.parseColor(hex ?: "#0B0616")
        } catch (e: Exception) {
            Color.parseColor("#0B0616")
        }
        main.post {
            try {
                val window = activity.window
                window.addFlags(WindowManager.LayoutParams.FLAG_DRAWS_SYSTEM_BAR_BACKGROUNDS)
                window.statusBarColor = color
                window.navigationBarColor = color
                val decor = window.decorView
                @Suppress("DEPRECATION")
                decor.systemUiVisibility = if (darkIcons) {
                    decor.systemUiVisibility or View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR
                } else {
                    decor.systemUiVisibility and View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR.inv()
                }
            } catch (ignored: Exception) {
            }
        }
    }

    @JavascriptInterface
    fun keepScreenOn(on: Boolean) {
        main.post {
            try {
                if (on) {
                    activity.window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
                } else {
                    activity.window.clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
                }
            } catch (ignored: Exception) {
            }
        }
    }

    @JavascriptInterface
    fun exitApp() {
        main.post { activity.finish() }
    }

    @JavascriptInterface
    fun appVersion(): String {
        return try {
            @Suppress("DEPRECATION")
            activity.packageManager.getPackageInfo(activity.packageName, 0).versionName ?: "1.0.0"
        } catch (e: Exception) {
            "1.0.0"
        }
    }

    @JavascriptInterface
    fun isNative(): Boolean = true

    // ---------------------------------------------------------------- share

    @JavascriptInterface
    fun shareText(text: String?) {
        val body = text ?: return
        main.post {
            try {
                val intent = Intent(Intent.ACTION_SEND).apply {
                    type = "text/plain"
                    putExtra(Intent.EXTRA_TEXT, body)
                }
                activity.startActivity(
                    Intent.createChooser(intent, activity.getString(R.string.share_with))
                )
            } catch (e: Exception) {
                toast(activity.getString(R.string.share_failed))
            }
        }
    }

    /**
     * تصویر نتیجه فال را از canvas گرفته و برای اشتراک‌گذاری می‌فرستد.
     * @param dataUrl خروجی canvas.toDataURL
     */
    @JavascriptInterface
    fun shareImage(dataUrl: String?, text: String?) {
        val file = writeImageToCache(dataUrl)
        if (file == null) {
            shareText(text)
            return
        }
        main.post {
            try {
                val uri: Uri = FileProvider.getUriForFile(
                    activity, "${activity.packageName}.fileprovider", file
                )
                val intent = Intent(Intent.ACTION_SEND).apply {
                    type = "image/jpeg"
                    putExtra(Intent.EXTRA_STREAM, uri)
                    if (!text.isNullOrEmpty()) putExtra(Intent.EXTRA_TEXT, text)
                    addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
                }
                activity.startActivity(
                    Intent.createChooser(intent, activity.getString(R.string.share_with))
                )
            } catch (e: Exception) {
                toast(activity.getString(R.string.share_failed))
            }
        }
    }

    /** ذخیره تصویر نتیجه در گالری (اندروید ۱۰ به بالا) */
    @JavascriptInterface
    fun saveImage(dataUrl: String?): Boolean {
        val bytes = decodeDataUrl(dataUrl) ?: return false
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q) return false
        return try {
            val values = ContentValues().apply {
                put(MediaStore.Images.Media.DISPLAY_NAME, "falgir_${System.currentTimeMillis()}.jpg")
                put(MediaStore.Images.Media.MIME_TYPE, "image/jpeg")
                put(MediaStore.Images.Media.RELATIVE_PATH, "Pictures/Falgir")
                put(MediaStore.Images.Media.IS_PENDING, 1)
            }
            val resolver = activity.contentResolver
            val uri = resolver.insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, values)
                ?: return false
            resolver.openOutputStream(uri)?.use { it.write(bytes) } ?: return false
            values.clear()
            values.put(MediaStore.Images.Media.IS_PENDING, 0)
            resolver.update(uri, values, null, null)
            toast(activity.getString(R.string.saved_to_gallery))
            true
        } catch (e: Exception) {
            false
        }
    }

    private fun writeImageToCache(dataUrl: String?): File? {
        val bytes = decodeDataUrl(dataUrl) ?: return null
        return try {
            val dir = File(activity.cacheDir, "shared").apply { mkdirs() }
            // فایل‌های قدیمی پاک شوند تا حافظه پر نشود
            dir.listFiles()?.forEach { if (it.isFile) it.delete() }
            val file = File(dir, "falgir_${System.currentTimeMillis()}.jpg")
            FileOutputStream(file).use { it.write(bytes) }
            file
        } catch (e: Exception) {
            null
        }
    }

    private fun decodeDataUrl(dataUrl: String?): ByteArray? {
        if (dataUrl.isNullOrEmpty()) return null
        val idx = dataUrl.indexOf("base64,")
        val raw = if (idx >= 0) dataUrl.substring(idx + 7) else dataUrl
        return try {
            Base64.decode(raw, Base64.DEFAULT)
        } catch (e: Exception) {
            null
        }
    }

    // --------------------------------------------------------- notifications

    @JavascriptInterface
    fun setNotificationsEnabled(enabled: Boolean, hour: Int, minute: Int) {
        if (enabled) {
            main.post { activity.requestNotificationPermission() }
            ReminderReceiver.schedule(activity, hour.coerceIn(0, 23), minute.coerceIn(0, 59))
        } else {
            ReminderReceiver.cancel(activity)
        }
    }

    fun onNotificationPermissionResult(granted: Boolean) {
        if (!granted) {
            main.post {
                Toast.makeText(
                    activity,
                    activity.getString(R.string.notif_denied),
                    Toast.LENGTH_LONG
                ).show()
            }
        }
        callJs("window.onNativeNotificationPermission && window.onNativeNotificationPermission($granted)")
    }

    private fun callJs(script: String) {
        main.post {
            try {
                webView.evaluateJavascript(script, null)
            } catch (ignored: Exception) {
            }
        }
    }

    @Suppress("unused")
    private fun activityRef(): Activity = activity
}
