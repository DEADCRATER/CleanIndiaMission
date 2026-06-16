package com.cleanindiamission.app.api

import okhttp3.RequestBody
import retrofit2.http.Body
import retrofit2.http.GET
import retrofit2.http.Multipart
import retrofit2.http.POST
import retrofit2.http.PUT
import retrofit2.http.Part
import retrofit2.http.Path

interface WasteService {
    @GET("waste/my-reports")
    suspend fun getMyReports(): ReportsResponse

    @GET("waste/worker/jobs")
    suspend fun getWorkerJobs(): JobsResponse

    @PUT("waste/status/{id}")
    suspend fun updateStatus(@Path("id") id: String, @Body request: StatusUpdateRequest): StatusUpdateResponse

    @Multipart
    @POST("waste/report")
    suspend fun createReport(
        @Part("wasteType") wasteType: RequestBody,
        @Part("description") description: RequestBody,
        @Part("lat") lat: RequestBody,
        @Part("lng") lng: RequestBody,
        @Part("address") address: RequestBody,
        @Part("severity") severity: RequestBody,
        @Part("anonymous") anonymous: RequestBody
    ): ReportWasteResponse
}
