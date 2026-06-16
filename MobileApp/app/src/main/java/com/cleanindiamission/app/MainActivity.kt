package com.cleanindiamission.app

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.ui.Modifier
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.rememberNavController
import com.cleanindiamission.app.ui.LoginScreen
import com.cleanindiamission.app.ui.ReportWasteScreen
import com.cleanindiamission.app.ui.UserDashboard
import com.cleanindiamission.app.ui.WorkerDashboard
import com.cleanindiamission.app.utils.TokenManager

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        
        // Initialize TokenManager
        TokenManager.init(applicationContext)

        setContent {
            MaterialTheme {
                Surface(
                    modifier = Modifier.fillMaxSize(),
                    color = MaterialTheme.colorScheme.background
                ) {
                    val navController = rememberNavController()
                    
                    // Determine start destination
                    val startDest = if (TokenManager.isLoggedIn()) {
                        if (TokenManager.getRole() == "worker") "worker_dashboard" else "user_dashboard"
                    } else {
                        "login"
                    }

                    NavHost(navController = navController, startDestination = startDest) {
                        composable("login") { LoginScreen(navController) }
                        composable("user_dashboard") { UserDashboard(navController) }
                        composable("worker_dashboard") { WorkerDashboard(navController) }
                        composable("report_waste") { ReportWasteScreen(navController) }
                    }
                }
            }
        }
    }
}
