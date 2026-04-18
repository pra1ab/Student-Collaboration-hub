package com.sch.backend.exception;

/**
 * Custom exception for resource already exists scenarios
 */
public class ResourceAlreadyExistsException extends RuntimeException {
    public ResourceAlreadyExistsException(String message) {
        super(message);
    }
}
