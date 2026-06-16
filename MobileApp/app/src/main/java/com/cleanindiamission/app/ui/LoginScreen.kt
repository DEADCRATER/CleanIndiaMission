package com.cleanindiamission.app.ui

import android.widget.Toast
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.navigation.NavController
import com.cleanindiamission.app.api.LoginRequest
import com.cleanindiamission.app.api.RetrofitClient
import com.cleanindiamission.app.utils.TokenManager
import kotlinx.coroutines.launch

@Composable
fun LoginScreen(navController: NavController) {
    var email by remember { mutableStateOf("user@ecoclean.com") }
    var password by remember { mutableStateOf("password") }
    var selectedRole by remember { mutableStateOf("user") }
    var isLoading by remember { mutableStateOf(false) }

    val coroutineScope = rememberCoroutineScope()
    val context = LocalContext.current
    
    // EcoClean Theme Colors
    val darkBg = Color(0xFF111827)
    val emerald = Color(0xFF10B981)

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(darkBg)
            .padding(24.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Center
    ) {
        Text(
            text = "Welcome Back",
            color = Color.White,
            fontSize = 32.sp,
            fontWeight = FontWeight.Bold,
            modifier = Modifier.padding(bottom = 8.dp)
        )
        Text(text = "Login to continue", color = Color.Gray, modifier = Modifier.padding(bottom = 32.dp))

        // Role Selection
        Row(
            modifier = Modifier.fillMaxWidth().padding(bottom = 24.dp),
            horizontalArrangement = Arrangement.SpaceEvenly
        ) {
            RoleButton("Citizen", selectedRole == "user") { 
                selectedRole = "user"
                email = "user@ecoclean.com"
            }
            RoleButton("Worker", selectedRole == "worker") { 
                selectedRole = "worker"
                email = "worker@ecoclean.com"
            }
        }

        OutlinedTextField(
            value = email,
            onValueChange = { email = it },
            label = { Text("Email", color = Color.Gray) },
            modifier = Modifier.fillMaxWidth().padding(bottom = 16.dp),
            colors = TextFieldDefaults.colors(
                focusedContainerColor = Color(0xFF1F2937),
                unfocusedContainerColor = Color(0xFF1F2937),
                focusedTextColor = Color.White,
                unfocusedTextColor = Color.White,
                cursorColor = emerald,
                focusedLabelColor = emerald
            )
        )

        OutlinedTextField(
            value = password,
            onValueChange = { password = it },
            label = { Text("Password", color = Color.Gray) },
            visualTransformation = PasswordVisualTransformation(),
            modifier = Modifier.fillMaxWidth().padding(bottom = 32.dp),
            colors = TextFieldDefaults.colors(
                focusedContainerColor = Color(0xFF1F2937),
                unfocusedContainerColor = Color(0xFF1F2937),
                focusedTextColor = Color.White,
                unfocusedTextColor = Color.White,
                cursorColor = emerald,
                focusedLabelColor = emerald
            )
        )

        Button(
            onClick = {
                if (email.isBlank() || password.isBlank()) {
                    Toast.makeText(context, "Fields cannot be empty", Toast.LENGTH_SHORT).show()
                    return@Button
                }
                isLoading = true
                coroutineScope.launch {
                    try {
                        val request = LoginRequest(email, password, selectedRole)
                        val response = RetrofitClient.authService.login(request)
                        
                        if (response.success && response.token != null && response.user != null) {
                            TokenManager.saveSession(response.token, response.user.role, response.user.fullName)
                            Toast.makeText(context, "Login Successful!", Toast.LENGTH_SHORT).show()
                            
                            // Using standard navigation route strings
                            val route = if (response.user.role == "worker") "worker_dashboard" else "user_dashboard"
                            navController.navigate(route) {
                                popUpTo("login") { inclusive = true }
                            }
                        } else {
                            Toast.makeText(context, response.message ?: "Login Failed", Toast.LENGTH_SHORT).show()
                        }
                    } catch (e: Exception) {
                        Toast.makeText(context, "Error: ${e.message}", Toast.LENGTH_SHORT).show()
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
                Text("Sign In", fontWeight = FontWeight.Bold, fontSize = 16.sp)
            }
        }
    }
}

@Composable
fun RoleButton(text: String, isSelected: Boolean, onClick: () -> Unit) {
    Button(
        onClick = onClick,
        colors = ButtonDefaults.buttonColors(
            containerColor = if (isSelected) Color(0xFF10B981) else Color(0xFF374151)
        )
    ) {
        Text(text)
    }
}
