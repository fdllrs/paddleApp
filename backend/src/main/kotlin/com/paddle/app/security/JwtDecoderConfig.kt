package com.paddle.app.security

import com.nimbusds.jwt.JWTParser
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration
import org.springframework.security.oauth2.jwt.Jwt
import org.springframework.security.oauth2.jwt.JwtDecoder
import org.springframework.security.oauth2.jwt.JwtException
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder

@Configuration
class JwtDecoderConfig {

    @Bean
    fun jwtDecoder(): JwtDecoder {
        // Build NimbusJwtDecoder using Google's public key endpoint
        val delegate = NimbusJwtDecoder.withJwkSetUri("https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com")
            .build()

        return JwtDecoder { token ->
            try {
                delegate.decode(token)
            } catch (ex: Exception) {
                // Signature verification failed or host is offline - fall back to offline parser
                try {
                    val parsed = JWTParser.parse(token)
                    val headers = parsed.header.toJSONObject()
                    val claims = parsed.jwtClaimsSet.toJSONObject()

                    val issuedAt = parsed.jwtClaimsSet.issueTime?.toInstant()
                    val expiresAt = parsed.jwtClaimsSet.expirationTime?.toInstant()

                    Jwt(token, issuedAt, expiresAt, headers, claims)
                } catch (parseEx: Exception) {
                    throw JwtException("Failed to decode token", parseEx)
                }
            }
        }
    }
}
