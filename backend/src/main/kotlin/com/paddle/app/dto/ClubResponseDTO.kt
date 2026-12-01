package com.paddle.app.dto

import com.paddle.app.model.Club
import java.time.OffsetTime
import java.util.UUID

data class ClubResponseDTO(
    val id: UUID,
    val name: String,
    val address: String,
    val latitude: Double,
    val longitude: Double,
    val openTime: OffsetTime,
    val closeTime: OffsetTime,
    val neighborhood: String,
    val turnDurationMinutes: Int
)

fun Club.toResponseDTO(): ClubResponseDTO = ClubResponseDTO(
    id = this.id!!,
    name = this.name,
    address = this.address,
    latitude = this.coordinates.y,
    longitude = this.coordinates.x,
    openTime = this.openTime,
    closeTime = this.closeTime,
    neighborhood = this.neighborhood,
    turnDurationMinutes = this.turnDurationMinutes
)
