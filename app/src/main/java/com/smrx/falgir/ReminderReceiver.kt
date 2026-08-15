package com.smrx.falgir

import android.Manifest
import android.app.AlarmManager
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.os.Build
import android.content.pm.PackageManager
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import androidx.core.content.ContextCompat
import java.util.Calendar

/** یادآور روزانه فال و جایزه (کاملاً محلی و بدون سرور) */
class ReminderReceiver : BroadcastReceiver() {

    override fun onReceive(context: Context, intent: Intent?) {
        try {
            createChannel(context)

            val messages = context.resources.getStringArray(R.array.reminder_messages)
            val index = (System.currentTimeMillis() / 86_400_000L % messages.size).toInt()
            val text = messages[if (index < 0) 0 else index]

            val open = Intent(context, MainActivity::class.java).apply {
                flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP
            }
            val flags = PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            val contentIntent = PendingIntent.getActivity(context, 101, open, flags)

            val notification = NotificationCompat.Builder(context, CHANNEL_ID)
                .setSmallIcon(R.drawable.ic_notification)
                .setContentTitle(context.getString(R.string.app_name))
                .setContentText(text)
                .setStyle(NotificationCompat.BigTextStyle().bigText(text))
                .setAutoCancel(true)
                .setPriority(NotificationCompat.PRIORITY_DEFAULT)
                .setContentIntent(contentIntent)
                .build()

            // بررسی صریح اجازه پیش از نمایش اعلان (اندروید ۱۳ به بالا)
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU &&
                ContextCompat.checkSelfPermission(context, Manifest.permission.POST_NOTIFICATIONS)
                != PackageManager.PERMISSION_GRANTED
            ) return

            NotificationManagerCompat.from(context).notify(1001, notification)
        } catch (ignored: Exception) {
            // اجازه اعلان داده نشده یا کانال در دسترس نیست
        }
    }

    companion object {
        private const val CHANNEL_ID = "falgir_daily"
        private const val REQUEST_CODE = 4201

        private fun pendingIntent(context: Context): PendingIntent {
            val intent = Intent(context, ReminderReceiver::class.java)
            val flags = PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            return PendingIntent.getBroadcast(context, REQUEST_CODE, intent, flags)
        }

        fun createChannel(context: Context) {
            if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return
            val manager = context.getSystemService(Context.NOTIFICATION_SERVICE)
                    as? NotificationManager ?: return
            if (manager.getNotificationChannel(CHANNEL_ID) != null) return
            val channel = NotificationChannel(
                CHANNEL_ID,
                context.getString(R.string.channel_name),
                NotificationManager.IMPORTANCE_DEFAULT
            ).apply {
                description = context.getString(R.string.channel_desc)
                enableLights(true)
            }
            manager.createNotificationChannel(channel)
        }

        /** یادآور تکرارشونده روزانه؛ از هشدار دقیق استفاده نمی‌کند تا مجوز اضافی لازم نباشد */
        fun schedule(context: Context, hour: Int, minute: Int) {
            try {
                createChannel(context)
                val alarm = context.getSystemService(Context.ALARM_SERVICE)
                        as? AlarmManager ?: return
                val cal = Calendar.getInstance().apply {
                    set(Calendar.HOUR_OF_DAY, hour)
                    set(Calendar.MINUTE, minute)
                    set(Calendar.SECOND, 0)
                    set(Calendar.MILLISECOND, 0)
                    if (timeInMillis <= System.currentTimeMillis()) {
                        add(Calendar.DAY_OF_YEAR, 1)
                    }
                }
                alarm.setInexactRepeating(
                    AlarmManager.RTC_WAKEUP,
                    cal.timeInMillis,
                    AlarmManager.INTERVAL_DAY,
                    pendingIntent(context)
                )
            } catch (ignored: Exception) {
            }
        }

        fun cancel(context: Context) {
            try {
                val alarm = context.getSystemService(Context.ALARM_SERVICE)
                        as? AlarmManager ?: return
                alarm.cancel(pendingIntent(context))
            } catch (ignored: Exception) {
            }
        }
    }
}
