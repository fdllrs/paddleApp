package com.paddle.app.controller

import com.paddle.app.dto.ClubCreateRequestDTO
import com.paddle.app.dto.ClubResponseDTO
import com.paddle.app.model.User
import com.paddle.app.service.ClubService
import org.springframework.http.HttpStatus
import org.springframework.http.ResponseEntity
import org.springframework.security.core.annotation.AuthenticationPrincipal
import org.springframework.web.bind.annotation.PostMapping
import org.springframework.web.bind.annotation.RequestBody
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RestController

@RestController
@RequestMapping("/api/clubs")
class ClubController(private val clubService: ClubService) {

    @PostMapping("/onboard")
    fun onboardClub(
        @AuthenticationPrincipal user: User,
        @RequestBody request: ClubCreateRequestDTO
    ): ResponseEntity<ClubResponseDTO> {
        val response = clubService.onboardClub(request, user.id!!)
        return ResponseEntity.status(HttpStatus.CREATED).body(response)
    }
}
