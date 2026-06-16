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
import com.cleanindiamission.app.api.StatusUpdateRequest
import com.cleanindiamission.app.api.WasteReport
import com.cleanindiamission.app.utils.TokenManager
import kotlinx.coroutines.launch
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun WorkerDashboard(navController: NavController) {
    var jobs by remember { mutableStateOf<List<WasteReport>>(emptyList()) }
    var isLoading by remember { mutableStateOf(true) }
    val coroutineScope = rememberCoroutineScope()
    val context = LocalContext.current
    
    val darkBg = Color(0xFF111827)
    val cardBg = Color(0xFF1F2937)

    fun loadJobs() {
        coroutineScope.launch {
            try {
                val response = RetrofitClient.wasteService.getWorkerJobs()
                if (response.success) {
                    jobs = response.jobs
                }
            } catch (e: Exception) {
                Toast.makeText(context, "Failed to load jobs", Toast.LENGTH_SHORT).show()
            } finally {
                isLoading = false
            }
        }
    }

    LaunchedEffect(Unit) {
        loadJobs()
    }

    fun updateStatus(id: String, status: String) {
        coroutineScope.launch {
            try {
                val response = RetrofitClient.wasteService.updateStatus(id, StatusUpdateRequest(status))
                if (response.success) {
                    Toast.makeText(context, "Job marked as $status!", Toast.LENGTH_SHORT).show()
                    loadJobs() // Refresh list
                }
            } catch (e: Exception) {
                Toast.makeText(context, "Failed to update status", Toast.LENGTH_SHORT).show()
            }
        }
    }

    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text("Worker Panel", color = Color.White) },
                colors = TopAppBarDefaults.topAppBarColors(containerColor = darkBg),
                actions = {
                    IconButton(onClick = { loadJobs() }) {
                        Text("🔄", fontSize = 20.sp)
                    }
                    IconButton(onClick = {
                        TokenManager.clearSession()
                        navController.navigate("login") { popUpTo(0) }
                    }) {
                        Text("🚪", fontSize = 20.sp)
                    }
                }
            )
        }
    ) { padding ->
        Column(modifier = Modifier.fillMaxSize().background(darkBg).padding(padding)) {
            Text(
                text = "Welcome, ${TokenManager.getName()}",
                color = Color(0xFF60A5FA),
                fontSize = 24.sp,
                fontWeight = FontWeight.Bold,
                modifier = Modifier.padding(16.dp)
            )

            if (isLoading) {
                Box(modifier = Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
                    CircularProgressIndicator(color = Color(0xFF3B82F6))
                }
            } else {
                LazyColumn(contentPadding = PaddingValues(16.dp)) {
                    item {
                        // Stats Grid
                        val parser = SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss", Locale.getDefault())
                        val todayStr = SimpleDateFormat("yyyy-MM-dd", Locale.getDefault()).format(Date())
                        
                        val resolvedJobs = jobs.filter { it.status == "resolved" }
                        val resolvedToday = resolvedJobs.count { 
                            try {
                                val date = it.updatedAt?.let { d -> parser.parse(d) } ?: parser.parse(it.createdAt)
                                SimpleDateFormat("yyyy-MM-dd", Locale.getDefault()).format(date!!) == todayStr
                            } catch (e: Exception) { false }
                        }
                        
                        Row(modifier = Modifier.fillMaxWidth().padding(bottom = 8.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            StatCard(title = "Assigned", value = jobs.size.toString(), icon = "📋", modifier = Modifier.weight(1f))
                            StatCard(title = "Resolved Today", value = resolvedToday.toString(), icon = "✅", modifier = Modifier.weight(1f))
                        }
                        Row(modifier = Modifier.fillMaxWidth().padding(bottom = 24.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            StatCard(title = "In Progress", value = jobs.count { it.status == "in-progress" }.toString(), icon = "🏗️", modifier = Modifier.weight(1f))
                            StatCard(title = "Earnings", value = "₹${resolvedJobs.size * 200}", icon = "💰", modifier = Modifier.weight(1f))
                        }

                        Row(modifier = Modifier.fillMaxWidth().padding(bottom = 16.dp), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                            Text("Assigned Tasks", color = Color.White, fontWeight = FontWeight.Bold, fontSize = 18.sp)
                            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                Surface(color = Color(0xFF3B82F6).copy(alpha = 0.2f), shape = RoundedCornerShape(4.dp)) {
                                    Text("Near Me", color = Color(0xFF60A5FA), fontSize = 10.sp, modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp))
                                }
                                Surface(color = Color(0xFFF59E0B).copy(alpha = 0.2f), shape = RoundedCornerShape(4.dp)) {
                                    Text("Urgent", color = Color(0xFFFBBF24), fontSize = 10.sp, modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp))
                                }
                            }
                        }
                    }

                    if (jobs.isEmpty()) {
                        item {
                            Box(modifier = Modifier.fillMaxWidth().padding(top = 32.dp), contentAlignment = Alignment.Center) {
                                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                                    Text("🌴", fontSize = 48.sp, modifier = Modifier.padding(bottom = 8.dp))
                                    Text("No tasks assigned to you currently. Take a break!", color = Color.Gray)
                                }
                            }
                        }
                    } else {
                        items(jobs) { job ->
                            JobCard(job, cardBg) { newStatus ->
                                updateStatus(job._id, newStatus)
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun JobCard(job: WasteReport, bgColor: Color, onStatusUpdate: (String) -> Unit) {
    Card(
        modifier = Modifier.fillMaxWidth().padding(vertical = 8.dp),
        colors = CardDefaults.cardColors(containerColor = bgColor),
        shape = RoundedCornerShape(12.dp)
    ) {
        Column(modifier = Modifier.padding(16.dp)) {
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.Top) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    val wasteIcon = when (job.wasteType) {
                        "plastic" -> "🥤"
                        "organic" -> "🍎"
                        else -> "🗑️"
                    }
                    Text(text = wasteIcon, fontSize = 24.sp, modifier = Modifier.padding(end = 12.dp))
                    Column {
                        Text(text = job.wasteType.capitalize(), color = Color.White, fontWeight = FontWeight.Bold)
                        Text(text = "${job.severity} severity".uppercase(), color = Color.Gray, fontSize = 10.sp, fontWeight = FontWeight.Bold)
                    }
                }
                
                val statusColor = when (job.status) {
                    "resolved" -> Color(0xFF10B981)
                    "in-progress" -> Color(0xFF3B82F6)
                    else -> Color(0xFFF59E0B)
                }
                Surface(
                    color = statusColor.copy(alpha = 0.2f),
                    shape = RoundedCornerShape(4.dp)
                ) {
                    Text(
                        text = job.status.uppercase(),
                        color = statusColor,
                        fontWeight = FontWeight.Bold,
                        fontSize = 10.sp,
                        modifier = Modifier.padding(horizontal = 6.dp, vertical = 4.dp)
                    )
                }
            }
            
            Spacer(modifier = Modifier.height(16.dp))
            
            Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.padding(bottom = 6.dp)) {
                Text("📍", fontSize = 14.sp, modifier = Modifier.padding(end = 8.dp))
                Text(job.location.address, color = Color.LightGray, fontSize = 14.sp, maxLines = 2, overflow = TextOverflow.Ellipsis)
            }
            
            Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.padding(bottom = 8.dp)) {
                Text("👤", fontSize = 14.sp, modifier = Modifier.padding(end = 8.dp))
                Text("Reporter: ${job.reporter?.fullName ?: "Anonymous"}", color = Color.Gray, fontSize = 14.sp)
            }
            
            Surface(
                color = Color.White.copy(alpha = 0.05f),
                shape = RoundedCornerShape(8.dp),
                modifier = Modifier.fillMaxWidth().padding(bottom = 16.dp)
            ) {
                Text("\"${job.description}\"", color = Color.Gray, fontSize = 12.sp, modifier = Modifier.padding(8.dp))
            }
            
            // Action Buttons
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                if (job.status == "assigned") {
                    Button(
                        onClick = { onStatusUpdate("in-progress") },
                        colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF3B82F6)),
                        modifier = Modifier.weight(1f),
                        shape = RoundedCornerShape(8.dp)
                    ) {
                        Text("Start Work", fontSize = 12.sp, fontWeight = FontWeight.Bold)
                    }
                }
                
                if (job.status == "assigned" || job.status == "in-progress") {
                    OutlinedButton(
                        onClick = { onStatusUpdate("resolved") },
                        modifier = Modifier.weight(if (job.status == "assigned") 1f else 2f),
                        shape = RoundedCornerShape(8.dp),
                        colors = ButtonDefaults.outlinedButtonColors(contentColor = Color(0xFF10B981)),
                        border = androidx.compose.foundation.BorderStroke(2.dp, Color(0xFF10B981))
                    ) {
                        Text("Resolve", fontSize = 12.sp, fontWeight = FontWeight.Bold)
                    }
                }
                
                if (job.status == "resolved") {
                    Surface(
                        color = Color(0xFF10B981).copy(alpha = 0.1f),
                        border = androidx.compose.foundation.BorderStroke(1.dp, Color(0xFF10B981).copy(alpha = 0.2f)),
                        modifier = Modifier.fillMaxWidth(),
                        shape = RoundedCornerShape(8.dp)
                    ) {
                        Text(
                            "✅ Task Completed", 
                            color = Color(0xFF10B981), 
                            fontWeight = FontWeight.Bold,
                            modifier = Modifier.padding(vertical = 12.dp),
                            textAlign = androidx.compose.ui.text.style.TextAlign.Center
                        )
                    }
                }
            }
        }
    }
}
