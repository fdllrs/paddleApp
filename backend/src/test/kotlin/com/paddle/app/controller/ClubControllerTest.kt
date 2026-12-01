package com.paddle.app.controller

import com.ninjasquad.springmockk.MockkBean
import com.paddle.app.dto.ClubCreateRequestDTO
import com.paddle.app.dto.ClubResponseDTO
import com.paddle.app.model.User
import com.paddle.app.model.UserRole
import com.paddle.app.repository.UserRepository
import com.paddle.app.security.SecurityConfig
import com.paddle.app.service.ClubService
import io.mockk.every
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest
import org.springframework.context.annotation.Import
import org.springframework.http.MediaType
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken
import org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.authentication
import org.springframework.test.web.servlet.MockMvc
import org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post
import org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath
import org.springframework.test.web.servlet.result.MockMvcResultMatchers.status
import tools.jackson.databind.ObjectMapper
import java.time.OffsetTime
import java.util.*

@Import(SecurityConfig::class)
@WebMvcTest(ClubController::class)
class ClubControllerTest {

    @Autowired
    private lateinit var mockMvc: MockMvc

    @Autowired
    private lateinit var objectMapper: ObjectMapper

    @MockkBean
    private lateinit var clubService: ClubService

    @MockkBean
    private lateinit var userRepository: UserRepository

    @Test
    fun `POST onboard returns 201 CREATED and DTO`() {
        val userId = UUID.randomUUID()
        val user = User(
            id = userId,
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

        val responseDTO = ClubResponseDTO(
            id = UUID.randomUUID(),
            name = request.name,
            address = request.address,
            latitude = request.latitude,
            longitude = request.longitude,
            openTime = request.openTime,
            closeTime = request.closeTime,
            neighborhood = request.neighborhood,
            turnDurationMinutes = request.turnDurationMinutes
        )

        every { clubService.onboardClub(request, userId) } returns responseDTO

        mockMvc.perform(
            post("/api/clubs/onboard")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request))
                .with(authentication(UsernamePasswordAuthenticationToken(user, user.firebaseUid, emptyList())))
        )
            .andExpect(status().isCreated)
            .andExpect(jsonPath("$.id").isNotEmpty)
            .andExpect(jsonPath("$.name").value(request.name))
            .andExpect(jsonPath("$.address").value(request.address))
    }
}
