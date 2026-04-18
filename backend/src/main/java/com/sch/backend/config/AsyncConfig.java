package com.sch.backend.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.EnableAsync;

/**
 * Async Configuration - Enables async processing for email sending
 */
@Configuration
@EnableAsync
public class AsyncConfig {
}
