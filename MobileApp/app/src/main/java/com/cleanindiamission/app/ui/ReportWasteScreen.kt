package com.cleanindiamission.app.ui

import android.widget.Toast
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.navigation.NavController
import com.cleanindiamission.app.api.RetrofitClient
import kotlinx.coroutines.launch
import okhttp3.MediaType.Companion.toMediaTypeOrNull
import okhttp3.RequestBody.Companion.toRequestBody

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun ReportWasteScreen(navController: NavController) {
    var wasteType by remember { mutableStateOf("plastic") }
    var description by remember { mutableStateOf("") }
    var lat by remember { mutableStateOf("") }
    var lng by remember { mutableStateOf("") }
    var address by remember { mutableStateOf("") }
    var severity by remember { mutableStateOf("medium") }
    var anonymous by remember { mutableStateOf(false) }
    var isLoading by remember { mutableStateOf(false) }
    
    val coroutineScope = rememberCoroutineScope()
    val context = LocalContext.current
    val darkBg = Color(0xFF111827)
    val emerald = Color(0xFF10B981)

    val wasteTypes = listOf("plastic" to "🥤", "organic" to "🍎", "electronic" to "💻", "hazardous" to "⚠️", "other" to "🗑️")
    val severities = listOf("low" to "💚", "medium" to "💛", "high" to "❤️", "critical" to "🚨")

    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text("Report Waste", color = Color.White) },
                colors = TopAppBarDefaults.topAppBarColors(containerColor = darkBg),
                navigationIcon = {
                    IconButton(onClick = { navController.popBackStack() }) {
                        Text("←", color = Color.White, fontSize = 24.sp)
                    }
                }
            )
        }
    ) { padding ->
        Column(
            modifier = Modifier
                .fillMaxSize()
                .background(darkBg)
                .padding(padding)
                .padding(16.dp)
                .verticalScroll(rememberScrollState())
        ) {
            Text("Waste Type", color = Color.Gray, fontWeight = FontWeight.Bold, modifier = Modifier.padding(bottom = 8.dp))
            Row(modifier = Modifier.fillMaxWidth().padding(bottom = 16.dp), horizontalArrangement = Arrangement.SpaceBetween) {
                wasteTypes.take(3).forEach { (type, icon) ->
                    ChoiceChip(text = "$icon ${type.capitalize()}", selected = wasteType == type) { wasteType = type }
                }
            }
            Row(modifier = Modifier.fillMaxWidth().padding(bottom = 24.dp), horizontalArrangement = Arrangement.Start) {
                wasteTypes.drop(3).forEach { (type, icon) ->
                    ChoiceChip(text = "$icon ${type.capitalize()}", selected = wasteType == type, modifier = Modifier.padding(end = 8.dp)) { wasteType = type }
                }
            }

            OutlinedTextField(
                value = description,
                onValueChange = { description = it },
                label = { Text("Description", color = Color.Gray) },
                modifier = Modifier.fillMaxWidth().height(120.dp).padding(bottom = 24.dp),
                colors = TextFieldDefaults.colors(
                    focusedContainerColor = Color(0xFF1F2937),
                    unfocusedContainerColor = Color(0xFF1F2937),
                    focusedTextColor = Color.White,
                    unfocusedTextColor = Color.White,
                    focusedLabelColor = emerald,
                    cursorColor = emerald
                )
            )

            Text("Severity", color = Color.Gray, fontWeight = FontWeight.Bold, modifier = Modifier.padding(bottom = 8.dp))
            Row(modifier = Modifier.fillMaxWidth().padding(bottom = 24.dp), horizontalArrangement = Arrangement.SpaceBetween) {
                severities.forEach { (lev, icon) ->
                    ChoiceChip(text = "$icon ${lev.capitalize()}", selected = severity == lev) { severity = lev }
                }
            }

            Text("Location", color = Color.Gray, fontWeight = FontWeight.Bold, modifier = Modifier.padding(bottom = 8.dp))
            Row(modifier = Modifier.fillMaxWidth().padding(bottom = 8.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                OutlinedTextField(
                    value = lat,
                    onValueChange = { lat = it },
                    label = { Text("Latitude", color = Color.Gray) },
                    modifier = Modifier.weight(1f),
                    colors = TextFieldDefaults.colors(
                        focusedContainerColor = Color(0xFF1F2937),
                        unfocusedContainerColor = Color(0xFF1F2937),
                        focusedTextColor = Color.White,
                        unfocusedTextColor = Color.White
                    )
                )
                OutlinedTextField(
                    value = lng,
                    onValueChange = { lng = it },
                    label = { Text("Longitude", color = Color.Gray) },
                    modifier = Modifier.weight(1f),
                    colors = TextFieldDefaults.colors(
                        focusedContainerColor = Color(0xFF1F2937),
                        unfocusedContainerColor = Color(0xFF1F2937),
                        focusedTextColor = Color.White,
                        unfocusedTextColor = Color.White
                    )
                )
            }
            OutlinedTextField(
                value = address,
                onValueChange = { address = it },
                label = { Text("Full Address", color = Color.Gray) },
                modifier = Modifier.fillMaxWidth().padding(bottom = 24.dp),
                colors = TextFieldDefaults.colors(
                    focusedContainerColor = Color(0xFF1F2937),
                    unfocusedContainerColor = Color(0xFF1F2937),
                    focusedTextColor = Color.White,
                    unfocusedTextColor = Color.White
                )
            )

            Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.padding(bottom = 32.dp)) {
                Checkbox(
                    checked = anonymous,
                    onCheckedChange = { anonymous = it },
                    colors = CheckboxDefaults.colors(checkedColor = emerald)
                )
                Text("Report Anonymously", color = Color.White)
            }

            Button(
                onClick = {
                    if (description.isBlank() || lat.isBlank() || lng.isBlank() || address.isBlank()) {
                        Toast.makeText(context, "Please fill all required fields", Toast.LENGTH_SHORT).show()
                        return@Button
                    }
                    isLoading = true
                    coroutineScope.launch {
                        try {
                            val mediaType = "text/plain".toMediaTypeOrNull()
                            val response = RetrofitClient.wasteService.createReport(
                                wasteType = wasteType.toRequestBody(mediaType),
                                description = description.toRequestBody(mediaType),
                                lat = lat.toRequestBody(mediaType),
                                lng = lng.toRequestBody(mediaType),
                                address = address.toRequestBody(mediaType),
                                severity = severity.toRequestBody(mediaType),
                                anonymous = anonymous.toString().toRequestBody(mediaType)
                            )
                            if (response.success) {
                                Toast.makeText(context, response.message ?: "Reported!", Toast.LENGTH_SHORT).show()
                                navController.popBackStack()
                            } else {
                                Toast.makeText(context, response.message ?: "Failed", Toast.LENGTH_SHORT).show()
                            }
                        } catch (e: Exception) {
                            Toast.makeText(context, "Error submitting report", Toast.LENGTH_SHORT).show()
                        } finally {
                            isLoading = false
                        }
                    }
                },
                modifier = Modifier.fillMaxWidth().height(50.dp),
                colors = ButtonDefaults.buttonColors(containerColor = emerald)
            ) {
                if (isLoading) {
                    CircularProgressIndicator(color = Color.White, modifier = Modifier.size(24.dp))
                } else {
                    Text("Submit Report", fontWeight = FontWeight.Bold, fontSize = 16.sp)
                }
            }
        }
    }
}

@Composable
fun ChoiceChip(text: String, selected: Boolean, modifier: Modifier = Modifier, onClick: () -> Unit) {
    Surface(
        color = if (selected) Color(0xFF10B981) else Color(0xFF374151),
        shape = RoundedCornerShape(16.dp),
        onClick = onClick,
        modifier = modifier
    ) {
        Text(
            text = text,
            color = Color.White,
            modifier = Modifier.padding(horizontal = 12.dp, vertical = 8.dp),
            fontSize = 12.sp,
            fontWeight = FontWeight.Bold
        )
    }
}
