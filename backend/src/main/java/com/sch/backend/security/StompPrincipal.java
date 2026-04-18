package com.sch.backend.security;

import java.security.Principal;

/**
 * Principal for STOMP WebSocket sessions. Carries username and email for whiteboard access checks.
 */
public record StompPrincipal(String name, String email) implements Principal {

    @Override
    public String getName() {
        return name;
    }
}
