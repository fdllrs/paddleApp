package com.paddle.app.service

import com.paddle.app.dto.ClubCreateRequestDTO
import com.paddle.app.dto.ClubResponseDTO
import com.paddle.app.model.Club
import com.paddle.app.model.User
import com.paddle.app.model.UserRole
import com.paddle.app.repository.ClubRepository
import com.paddle.app.repository.UserRepository
import io.mockk.*
import io.mockk.impl.annotations.InjectMockKs
import io.mockk.impl.annotations.MockK
import io.mockk.impl.annotations.SpyK
import io.mockk.junit5.MockKExtension
import org.junit.jupiter.api.Assertions.assertEquals
import org.junit.jupiter.api.Test
import org.junit.jupiter.api.assertThrows
import org.junit.jupiter.api.extension.ExtendWith
import org.locationtech.jts.geom.Coordinate
import org.locationtech.jts.geom.GeometryFactory
import java.time.OffsetTime
import java.util.*

@ExtendWith(MockKExtension::class)
class ClubServiceTest {

    @MockK
    private lateinit var clubRepository: ClubRepository

    @MockK
    private lateinit var userRepository: UserRepository

    @SpyK
    private var geometryFactory = GeometryFactory()

    @InjectMockKs
    private lateinit var clubService: ClubService

    @Test
    fun `onboardClub successfully creates club and promotes manager role`() {
        // Arrange
        val managerId = UUID.randomUUID()
        val manager = User(
            id = managerId,
            displayName = "Club Manager",
            division = 4,
            firebaseUid = "firebase-id",
            role = UserRole.PLAYER
        )

        val request = ClubCreateRequestDTO(
            name = "Paddle Arena",
            address = "123 Main St",
            latitude = 40.7128,
            longitude = -74.0060,
            openTime = OffsetTime.parse("08:00:00Z"),
            closeTime = OffsetTime.parse("22:00:00Z"),
            neighborhood = "Downtown",
            turnDurationMinutes = 90
        )

        val dummyPoint = geometryFactory.createPoint(Coordinate(request.longitude, request.latitude))
        val club = Club(
            id = UUID.randomUUID(),
            name = request.name,
            address = request.address,
            coordinates = dummyPoint,
            openTime = request.openTime,
            closeTime = request.closeTime,
            neighborhood = request.neighborhood,
            turnDurationMinutes = request.turnDurationMinutes,
            manager = manager
        )

        every { userRepository.findById(managerId) } returns Optional.of(manager)
        every { userRepository.save(manager) } returns manager
        every { clubRepository.save(any()) } returns club

        // Act
        val response = clubService.onboardClub(request, managerId)

        // Assert
        assertEquals(UserRole.CLUB_ADMIN, manager.role)
        assertEquals(request.name, response.name)
        assertEquals(request.address, response.address)
        assertEquals(request.latitude, response.latitude)
        assertEquals(request.longitude, response.longitude)

        verify(exactly = 1) { userRepository.save(manager) }
        verify(exactly = 1) { clubRepository.save(any()) }
    }

    @Test
    fun `onboardClub throws exception when manager is not found`() {
        // Arrange
        val managerId = UUID.randomUUID()
        val request = ClubCreateRequestDTO(
            name = "Paddle Arena",
            address = "123 Main St",
            latitude = 40.7128,
            longitude = -74.0060,
            openTime = OffsetTime.parse("08:00:00Z"),
            closeTime = OffsetTime.parse("22:00:00Z"),
            neighborhood = "Downtown",
            turnDurationMinutes = 90
        )

        every { userRepository.findById(managerId) } returns Optional.empty()

        // Act & Assert
        val exception = assertThrows<IllegalArgumentException> {
            clubService.onboardClub(request, managerId)
        }

        assertEquals("User not found", exception.message)
        verify(exactly = 0) { clubRepository.save(any()) }
    }
}
