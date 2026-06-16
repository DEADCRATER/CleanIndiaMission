package com.cleanindiamission.app.api

import com.google.gson.annotations.SerializedName

// Auth Models
data class LoginRequest(
    val email: String,
    val password: String,
    val role: String
)

data class LoginResponse(
    val success: Boolean,
    val token: String?,
    val user: User?,
    val message: String?
)

data class User(
    @SerializedName("_id", alternate = ["id"])
    val _id: String,
    @SerializedName("fullName", alternate = ["name"])
    val fullName: String,
    val email: String,
    val role: String
)

// Waste Models
data class Location(
    val lat: Double,
    val lng: Double,
    val address: String
)

data class Reporter(
    val fullName: String?,
    val phone: String?,
    val email: String?
)

data class WasteReport(
    val _id: String,
    val wasteType: String,
    val description: String,
    val severity: String,
    val status: String,
    val location: Location,
    val reporter: Reporter?,
    val createdAt: String,
    val updatedAt: String?
)

data class ReportWasteResponse(
    val success: Boolean,
    val message: String?
)

data class ReportsResponse(
    val success: Boolean,
    val reports: List<WasteReport>
)

data class JobsResponse(
    val success: Boolean,
    val jobs: List<WasteReport>
)

data class StatusUpdateRequest(
    val status: String
)

data class StatusUpdateResponse(
    val success: Boolean,
    val message: String
)
