package com.paddle.app.service

import com.paddle.app.dto.ClubCreateRequestDTO
import com.paddle.app.dto.ClubResponseDTO
import com.paddle.app.dto.toResponseDTO
import com.paddle.app.model.Club
import com.paddle.app.model.UserRole
import com.paddle.app.repository.ClubRepository
import com.paddle.app.repository.UserRepository
import org.locationtech.jts.geom.Coordinate
import org.locationtech.jts.geom.GeometryFactory
import org.springframework.data.repository.findByIdOrNull
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import java.util.UUID

@Service
class ClubService(
    private val clubRepository: ClubRepository,
    private val userRepository: UserRepository,
    private val geometryFactory: GeometryFactory
) {

    @Transactional
    fun onboardClub(request: ClubCreateRequestDTO, managerId: UUID): ClubResponseDTO {
        val manager = userRepository.findByIdOrNull(managerId)
            ?: throw IllegalArgumentException("User not found")

        // 1. Promote user role to CLUB_ADMIN
        manager.role = UserRole.CLUB_ADMIN
        userRepository.save(manager)

        // 2. Map coordinates to spatial Point
        val coordinates = geometryFactory.createPoint(
            Coordinate(request.longitude, request.latitude)
        )

        // 3. Create and save Club
        val newClub = Club(
            name = request.name,
            address = request.address,
            coordinates = coordinates,
            openTime = request.openTime,
            closeTime = request.closeTime,
            neighborhood = request.neighborhood,
            turnDurationMinutes = request.turnDurationMinutes,
            manager = manager
        )

        val savedClub = clubRepository.save(newClub)
        return savedClub.toResponseDTO()
    }
}
