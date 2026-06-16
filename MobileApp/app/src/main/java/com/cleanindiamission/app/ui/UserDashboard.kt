package com.cleanindiamission.app.ui

import android.widget.Toast
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.navigation.NavController
import com.cleanindiamission.app.api.RetrofitClient
import com.cleanindiamission.app.api.WasteReport
import com.cleanindiamission.app.utils.TokenManager
import kotlinx.coroutines.launch
import java.text.SimpleDateFormat
import java.util.Locale

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun UserDashboard(navController: NavController) {
    var reports by remember { mutableStateOf<List<WasteReport>>(emptyList()) }
    var isLoading by remember { mutableStateOf(true) }
    val coroutineScope = rememberCoroutineScope()
    val context = LocalContext.current
    
    val darkBg = Color(0xFF111827)
    val cardBg = Color(0xFF1F2937)
    val emerald = Color(0xFF10B981)

    LaunchedEffect(Unit) {
        try {
            val response = RetrofitClient.wasteService.getMyReports()
            if (response.success) {
                reports = response.reports
            }
        } catch (e: Exception) {
            Toast.makeText(context, "Failed to load reports", Toast.LENGTH_SHORT).show()
        } finally {
            isLoading = false
        }
    }

    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text("Citizen Dashboard", color = Color.White) },
                colors = TopAppBarDefaults.topAppBarColors(containerColor = darkBg),
                actions = {
                    IconButton(onClick = {
                        TokenManager.clearSession()
                        navController.navigate("login") { popUpTo(0) }
                    }) {
                        Text("🚪", fontSize = 20.sp)
                    }
                }
            )
        },
        floatingActionButton = {
            FloatingActionButton(
                onClick = { navController.navigate("report_waste") },
                containerColor = emerald,
                contentColor = Color.White
            ) {
                Text("+", fontSize = 24.sp, fontWeight = FontWeight.Bold)
            }
        }
    ) { padding ->
        Column(modifier = Modifier.fillMaxSize().background(darkBg).padding(padding)) {
            Text(
                text = "Welcome, ${TokenManager.getName()}",
                color = Color(0xFF34D399),
                fontSize = 24.sp,
                fontWeight = FontWeight.Bold,
                modifier = Modifier.padding(16.dp)
            )

            if (isLoading) {
                Box(modifier = Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
                    CircularProgressIndicator(color = emerald)
                }
            } else {
                LazyColumn(contentPadding = PaddingValues(16.dp)) {
                    item {
                        // Stats Grid
                        val cleanedUp = reports.count { it.status == "resolved" }
                        Row(modifier = Modifier.fillMaxWidth().padding(bottom = 8.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            StatCard(title = "Total Reported", value = reports.size.toString(), icon = "📊", modifier = Modifier.weight(1f))
                            StatCard(title = "Cleaned Up", value = cleanedUp.toString(), icon = "✨", modifier = Modifier.weight(1f))
                        }
                        Row(modifier = Modifier.fillMaxWidth().padding(bottom = 24.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            StatCard(title = "Eco Points", value = (cleanedUp * 50).toString(), icon = "💎", modifier = Modifier.weight(1f))
                            StatCard(title = "CO2 Saved", value = "${cleanedUp * 1.5}kg", icon = "🌿", modifier = Modifier.weight(1f))
                        }

                        Text("My Recent Reports", color = Color.White, fontWeight = FontWeight.Bold, modifier = Modifier.padding(bottom = 8.dp))
                    }
                    
                    if (reports.isEmpty()) {
                        item {
                            Box(modifier = Modifier.fillMaxWidth().padding(top = 32.dp), contentAlignment = Alignment.Center) {
                                Text("No reports found. Start cleaning!", color = Color.Gray)
                            }
                        }
                    } else {
                        items(reports) { report ->
                            ReportCard(report, cardBg)
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun StatCard(title: String, value: String, icon: String, modifier: Modifier = Modifier) {
    Card(
        modifier = modifier,
        colors = CardDefaults.cardColors(containerColor = Color(0xFF1F2937)),
        shape = RoundedCornerShape(12.dp)
    ) {
        Column(modifier = Modifier.padding(16.dp)) {
            Text(text = icon, fontSize = 24.sp, modifier = Modifier.padding(bottom = 8.dp))
            Text(text = title, color = Color.Gray, fontSize = 12.sp)
            Text(text = value, color = Color.White, fontSize = 20.sp, fontWeight = FontWeight.Bold)
        }
    }
}

@Composable
fun ReportCard(report: WasteReport, bgColor: Color) {
    Card(
        modifier = Modifier.fillMaxWidth().padding(vertical = 8.dp),
        colors = CardDefaults.cardColors(containerColor = bgColor),
        shape = RoundedCornerShape(12.dp)
    ) {
        Column(modifier = Modifier.padding(16.dp)) {
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                val wasteIcon = when (report.wasteType) {
                    "plastic" -> "🥤"
                    "organic" -> "🍎"
                    else -> "🗑️"
                }
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Text(text = wasteIcon, fontSize = 20.sp, modifier = Modifier.padding(end = 8.dp))
                    Text(text = report.wasteType.capitalize(), color = Color.White, fontWeight = FontWeight.Bold)
                }
                
                val statusColor = when (report.status) {
                    "resolved" -> Color(0xFF10B981) // emerald
                    "pending" -> Color(0xFFF59E0B) // orange
                    else -> Color(0xFF3B82F6) // blue
                }
                Surface(
                    color = statusColor.copy(alpha = 0.2f),
                    shape = RoundedCornerShape(16.dp),
                    modifier = Modifier.padding(start = 8.dp)
                ) {
                    Text(
                        text = report.status.uppercase(),
                        color = statusColor,
                        fontWeight = FontWeight.Bold,
                        fontSize = 10.sp,
                        modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp)
                    )
                }
            }
            Spacer(modifier = Modifier.height(12.dp))
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text(text = "📍 ", fontSize = 14.sp)
                Text(
                    text = report.location.address,
                    color = Color.LightGray,
                    fontSize = 14.sp,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis
                )
            }
            Spacer(modifier = Modifier.height(8.dp))
            
            val parser = SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss", Locale.getDefault())
            val formatter = SimpleDateFormat("dd MMM yyyy", Locale.getDefault())
            val dateStr = try { formatter.format(parser.parse(report.createdAt)!!) } catch (e: Exception) { report.createdAt.take(10) }
            
            Text(text = "Reported: $dateStr", color = Color.Gray, fontSize = 12.sp)
        }
    }
}

