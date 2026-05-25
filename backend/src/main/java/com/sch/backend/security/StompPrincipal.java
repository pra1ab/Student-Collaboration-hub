package com.sch.backend.security;

import java.security.Principal;

/**
 * Principal for STOMP WebSocket sessions. Carries username, email and userId.
 */
public record StompPrincipal(String name, String email, Long userId) implements Principal {

    @Override
    public String getName() {
        return name;
    }
}
