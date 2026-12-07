package com.hirehub.security;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class JwtTokenProviderTest {

    private JwtTokenProvider jwtTokenProvider;

    @BeforeEach
    void setUp() {
        jwtTokenProvider = new JwtTokenProvider(
                "HireHubUnitTestSecretKeyWithMoreThan32Characters2026!",
                3600000L
        );
    }

    @Test
    void generateAndValidateToken_shouldSucceed() {
        String token = jwtTokenProvider.generateToken("candidate@test.local", "ROLE_JOB_SEEKER");

        assertNotNull(token);
        assertTrue(jwtTokenProvider.validateToken(token));
        assertEquals("candidate@test.local", jwtTokenProvider.getEmailFromToken(token));
    }

    @Test
    void validateToken_withTamperedToken_shouldReturnFalse() {
        assertFalse(jwtTokenProvider.validateToken("invalid.jwt.token"));
    }
}
