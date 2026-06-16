package com.cleanindiamission.app.service

import android.app.NotificationChannel
import android.app.NotificationManager
import android.content.Context
import android.os.Build
import androidx.core.app.NotificationCompat
import androidx.work.CoroutineWorker
import androidx.work.WorkerParameters
import com.cleanindiamission.app.R
import com.cleanindiamission.app.api.RetrofitClient
import com.cleanindiamission.app.utils.TokenManager

/**
 * A periodic worker that polls the API for new assignments (Worker) or resolved reports (Citizen)
 * and generates system notifications.
 */
class NotificationWorker(
    private val context: Context,
    workerParams: WorkerParameters
) : CoroutineWorker(context, workerParams) {

    private val notificationManager =
        context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager

    companion object {
        const val CHANNEL_ID = "CleanIndiaMission_Notifications"
    }

    override suspend fun doWork(): Result {
        // Initialize token manager if not already done
        TokenManager.init(context)

        if (!TokenManager.isLoggedIn()) {
            return Result.success() // No active session
        }

        try {
            val role = TokenManager.getRole()
            
            if (role == "worker") {
                checkWorkerJobs()
            } else if (role == "user") {
                checkUserReports()
            }

            return Result.success()
        } catch (e: Exception) {
            return Result.retry()
        }
    }

    private suspend fun checkWorkerJobs() {
        val response = RetrofitClient.wasteService.getWorkerJobs()
        if (response.success) {
            val assignedJobs = response.jobs.filter { it.status == "assigned" }
            if (assignedJobs.isNotEmpty()) {
                val latest = assignedJobs.first()
                // Simple logic: if there is an unread assigned job, notify
                // In a prod app, we'd persist the last seen job ID locally to prevent duplicate notifications
                showNotification(
                    "New Task Assigned! 🚨",
                    "You have been assigned to clean ${latest.wasteType} waste in your area."
                )
            }
        }
    }

    private suspend fun checkUserReports() {
        val response = RetrofitClient.wasteService.getMyReports()
        if (response.success) {
            val resolvedReports = response.reports.filter { it.status == "resolved" }
            if (resolvedReports.isNotEmpty()) {
                val latest = resolvedReports.first()
                showNotification(
                    "Report Resolved! 🌿",
                    "Your report at ${latest.location.address} was marked as resolved! Thank you."
                )
            }
        }
    }

    private fun showNotification(title: String, message: String) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val channel = NotificationChannel(
                CHANNEL_ID,
                "Clean India Mission Alerts",
                NotificationManager.IMPORTANCE_HIGH
            ).apply {
                description = "Task and report status updates"
            }
            notificationManager.createNotificationChannel(channel)
        }

        val notification = NotificationCompat.Builder(context, CHANNEL_ID)
            .setSmallIcon(R.mipmap.ic_launcher) // Updated from fallback icon
            .setContentTitle(title)
            .setContentText(message)
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setAutoCancel(true)
            .build()

        // Use current timestamp as unique ID to allow multiple stacked notifications
        notificationManager.notify(System.currentTimeMillis().toInt(), notification)
    }
}
