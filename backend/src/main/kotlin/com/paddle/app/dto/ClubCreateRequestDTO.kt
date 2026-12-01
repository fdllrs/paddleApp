package com.paddle.app.dto

import java.time.OffsetTime

data class ClubCreateRequestDTO(
    val name: String,
    val address: String,
    val latitude: Double,
    val longitude: Double,
    val openTime: OffsetTime,
    val closeTime: OffsetTime,
    val neighborhood: String,
    val turnDurationMinutes: Int = 90
)
